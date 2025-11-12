"""FastAPI backend API for AP Seva chatbot form filling with React frontend."""
import os
import json
import base64
import asyncio
from typing import Optional, Dict, Any, List
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
from dotenv import load_dotenv
from PIL import Image
import io
from concurrent.futures import ThreadPoolExecutor

# Load environment variables
load_dotenv()

app = FastAPI(
    title="AP Seva Chatbot API",
    description="AI-powered chatbot API for government service form filling (powered by Gemini)",
    version="1.0.0"
)

# Configure CORS to allow React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:5173", "http://localhost:3000"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini client
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
gemini_model = genai.GenerativeModel('gemini-2.5-flash')

# Store conversation history per session (in production, use proper session management)
conversation_sessions = {}

# Thread pool for parallel Gemini API calls
executor = ThreadPoolExecutor(max_workers=5)


class ChatMessage(BaseModel):
    message: str
    session_id: str
    form_data: Optional[dict] = None
    form_schema: Optional[dict] = None


class FormSubmission(BaseModel):
    form_type: str
    form_data: dict


# Define Address model
class Address(BaseModel):
    door_no: str
    district: str
    mandal: str
    village: str
    pincode: str
    street: str | None = None
    Postal_Office: str | None = None
    Postal_Village: str | None = None


# Define Aadhaar details model
class AadhaarDetails(BaseModel):
    name: str
    father_name: str | None = None
    gender: str
    dob: str
    caste: str
    religion: str | None = None
    Qualification: str | None = None
    Marital_status: str | None = None
    mobile: str
    address: Address


# Mock database
mock_data = {
    "123456789012": AadhaarDetails(
        name="Ravi Kumar",
        father_name="Krishna",
        gender="Male",
        dob="1992-06-15",
        caste="Chowdary",
        religion="Hindu",
        Qualification="graduate",
        Marital_status="single",
        mobile="9876543210",
        address=Address(
            door_no="12-34",
            district="Guntur",
            mandal="Guntur Urban",
            village="Guntur",
            pincode="522001",
            street="Main Road",
            Postal_Office="Sagar Nagar BO",
            Postal_Village="Visakhapatnam(Urban)"
        )
    ),
    "987654321098": AadhaarDetails(
        name="Lakshmi Devi",
        father_name="Venkat Rao",
        gender="Female",
        dob="1988-09-22",
        caste="OC",
        religion="Hindu",
        Qualification="post graduate",
        Marital_status="married",
        mobile="9123456780",
        address=Address(
            door_no="4-56",
            district="Krishna",
            mandal="Krishna",
            village="Vijayawada",
            pincode="520001",
            street="Nehru Nagar",
            Postal_Office="Vijayawada HO",
            Postal_Village="Vijayawada(Urban)"
        )
    ),
    "098765432109": AadhaarDetails(
        name="Chandrahas Chigullapalli",
        father_name="Rajeshwer Chigullapalli",
        gender="male",
        dob="2003-05-15",
        caste="OC",
        religion="Hindu",
        Qualification="graduate",
        Marital_status="single",
        mobile="9542794261",
        address=Address(
            door_no="4-56",
            district="Krishna",
            mandal="Krishna",
            village="Vijayawada",
            pincode="520001",
            street="Nehru Nagar",
            Postal_Office="Vijayawada HO",
            Postal_Village="Vijayawada(Urban)"
        )
    )
}


def validate_field_value(field_name: str, value: str, field_schema: dict) -> dict:
    """Dynamically validate field values based on schema."""
    if not value or not value.strip():
        return {"valid": False, "error": "Value cannot be empty"}

    validation = field_schema.get("validation", {})
    field_type = field_schema.get("type", "text")
    options = field_schema.get("options", [])

    # Check pattern validation
    if validation.get("pattern"):
        pattern = validation["pattern"]
        if not re.match(pattern, value):
            return {"valid": False, "error": f"Value does not match required pattern"}

    # Check select options
    if field_type == "select" and options:
        if value not in options:
            return {"valid": False, "error": f"Must be one of: {', '.join(options)}"}

    # Check min/max for numbers
    if field_type == "number":
        try:
            num_value = float(value)
            if validation.get("min") and num_value < float(validation["min"]):
                return {"valid": False, "error": f"Must be at least {validation['min']}"}
            if validation.get("max") and num_value > float(validation["max"]):
                return {"valid": False, "error": f"Must be at most {validation['max']}"}
        except ValueError:
            return {"valid": False, "error": "Must be a valid number"}

    # Check length constraints
    if validation.get("maxLength"):
        if len(value) > int(validation["maxLength"]):
            return {"valid": False, "error": f"Must be at most {validation['maxLength']} characters"}

    if validation.get("minLength"):
        if len(value) < int(validation["minLength"]):
            return {"valid": False, "error": f"Must be at least {validation['minLength']} characters"}

    return {"valid": True}


def generate_tools_from_schema(form_schema: dict) -> list:
    """Dynamically generate OpenAI function tools from form schema."""
    tools = []
    fields = form_schema.get("fields", {})

    for field_name, field_info in fields.items():
        tool = {
            "type": "function",
            "function": {
                "name": f"fill_{field_name}",
                "description": f"Fill the {field_info['label']} field. {field_info['constraint']}",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "value": {
                            "type": "string",
                            "description": f"The value to fill in the {field_info['label']} field"
                        }
                    },
                    "required": ["value"]
                }
            }
        }

        # Add enum for select fields
        if field_info.get("options"):
            tool["function"]["parameters"]["properties"]["value"]["enum"] = field_info["options"]

        tools.append(tool)

    return tools


@app.get("/")
async def root():
    """API root endpoint - returns API information."""
    return {
        "service": "AP Seva Chatbot API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/api/react/health",
            "chat": "/api/react/chat",
            "reset_chat": "/api/react/reset-chat/{session_id}",
            "legacy_chat": "/api/chat (deprecated)"
        }
    }


@app.post("/api/chat")
async def chat(chat_message: ChatMessage):
    """Handle chat messages and interact with the LLM."""
    session_id = chat_message.session_id
    user_message = chat_message.message
    form_data = chat_message.form_data or {}
    form_schema = chat_message.form_schema or {}

    # Initialize conversation history for new sessions
    if session_id not in conversation_sessions:
        conversation_sessions[session_id] = []

        # Build system message from form schema
        form_name = form_schema.get("form_name", "the form")
        form_type = form_schema.get("form_type", "unknown")
        fields = form_schema.get("fields", {})

        field_descriptions = []
        for field_name, field_info in fields.items():
            field_desc = f"- {field_info['label']} ({field_name}): {field_info['constraint']}"
            if field_info.get("options"):
                field_desc += f" Options: {', '.join(field_info['options'])}"
            field_descriptions.append(field_desc)

        system_message = f"""You are a helpful AI assistant that helps users fill out {form_name}.

Form type: {form_type}

The form has the following fields:
{chr(10).join(field_descriptions)}

You have access to tools to fill each field. When the user provides information:
1. Ask for one field at a time in a friendly manner
2. Clearly specify the constraints for each field
3. Validate the user's response against the constraints
4. Use the appropriate fill_* tool to fill the field
5. Confirm when the field is filled successfully
6. Move to the next empty field

Current form data: {json.dumps(form_data, indent=2)}

Start by greeting the user and asking if they'd like help filling out the form."""

        conversation_sessions[session_id].append({
            "role": "system",
            "content": system_message
        })

    # Add user message to history
    conversation_sessions[session_id].append({
        "role": "user",
        "content": user_message
    })

    # Generate tools dynamically from form schema
    tools = generate_tools_from_schema(form_schema)

    if not tools:
        # No tools available, respond without function calling
        response = openai_client.chat.completions.create(
            model="gpt-4o",
            messages=conversation_sessions[session_id]
        )

        assistant_message = response.choices[0].message
        conversation_sessions[session_id].append({
            "role": "assistant",
            "content": assistant_message.content
        })

        return JSONResponse({
            "response": assistant_message.content,
            "field_updates": []
        })

    # Call OpenAI API with function calling
    response = openai_client.chat.completions.create(
        model="gpt-4o",
        messages=conversation_sessions[session_id],
        tools=tools,
        tool_choice="auto"
    )

    # Process tool calls if any
    field_updates = []
    assistant_message = response.choices[0].message

    # Add assistant message to conversation
    conversation_sessions[session_id].append({
        "role": "assistant",
        "content": assistant_message.content,
        "tool_calls": assistant_message.tool_calls if assistant_message.tool_calls else None
    })

    # Process tool calls
    if assistant_message.tool_calls:
        for tool_call in assistant_message.tool_calls:
            function_name = tool_call.function.name
            function_args = json.loads(tool_call.function.arguments)

            # Extract field name
            field_name = function_name.replace("fill_", "")
            value = function_args.get("value", "")

            # Get field schema for validation
            field_schema = form_schema.get("fields", {}).get(field_name, {})

            # Validate the value
            validation_result = validate_field_value(field_name, value, field_schema)

            if validation_result["valid"]:
                result = f"Successfully filled {field_name} with value: {value}"
                field_updates.append({
                    "field": field_name,
                    "value": value
                })
            else:
                result = f"Error: {validation_result['error']}"

            # Add tool result to conversation
            conversation_sessions[session_id].append({
                "role": "tool",
                "tool_call_id": tool_call.id,
                "content": result
            })

        # Get final response after tool execution
        final_response = openai_client.chat.completions.create(
            model="gpt-4o",
            messages=conversation_sessions[session_id],
            tools=tools,
            tool_choice="auto"
        )

        final_message = final_response.choices[0].message

        # Add final assistant message
        conversation_sessions[session_id].append({
            "role": "assistant",
            "content": final_message.content
        })

        response_text = final_message.content
    else:
        response_text = assistant_message.content

    return JSONResponse({
        "response": response_text,
        "field_updates": field_updates
    })


@app.post("/api/submit")
async def submit_form(submission: FormSubmission):
    """Handle form submission."""
    # Process the form data (save to database, etc.)
    print(f"Form submitted: {submission.form_type}")
    print(f"Data: {json.dumps(submission.form_data, indent=2)}")

    return JSONResponse({
        "status": "success",
        "message": f"{submission.form_type.capitalize()} form submitted successfully!",
        "data": submission.form_data
    })


class FormFieldSchema(BaseModel):
    """Schema for a single form field."""
    name: str
    label: str
    type: str  # "text", "number", "email", "select", "date", etc.
    required: Optional[bool] = True
    options: Optional[list] = None  # For select/dropdown fields


class ReactFormChatMessage(BaseModel):
    """Chat message model for React forms - simplified schema format."""
    message: str
    session_id: str
    form_type: str  # e.g., "basic_details", "ews", "family", etc.
    current_field: Optional[str] = None
    form_data: Optional[dict] = None
    form_schema: Optional[list[FormFieldSchema]] = None  # Dynamic form field definitions
    extracted_data: Optional[dict] = None  # Data extracted from uploaded documents via OCR


@app.post("/api/react/chat")
async def react_chat(chat_message: ReactFormChatMessage):
    """
    Specialized chatbot endpoint for React frontend forms.
    This endpoint provides conversational assistance for form filling.
    """
    session_id = chat_message.session_id
    user_message = chat_message.message
    form_type = chat_message.form_type
    form_data = chat_message.form_data or {}
    current_field = chat_message.current_field
    form_schema = chat_message.form_schema

    # If form_schema is provided dynamically, use it; otherwise fall back to hardcoded configs
    if form_schema:
        print(f"✓ Using DYNAMIC schema from frontend for form_type: {form_type}")
        print(f"  - Received {len(form_schema)} fields from frontend")

        # Build dynamic config from form_schema
        fields_dict = {}
        for field in form_schema:
            # Create field description based on field type and options
            description = field.label
            if field.type == "select" and field.options:
                options_str = "', '".join(field.options)
                description += f" - use lowercase: '{options_str}'"
            elif field.type == "number":
                description += " - provide only the number"
            elif field.type == "email":
                description += " - valid email address"
            elif field.type == "date":
                description += " - format: YYYY-MM-DD"

            fields_dict[field.name] = description

        config = {
            "name": f"{form_type.replace('_', ' ').title()} Form",
            "description": f"Form for {form_type.replace('_', ' ')}",
            "fields": fields_dict
        }
    else:
        print(f"⚠ Using FALLBACK hardcoded config for form_type: {form_type}")
        # Fall back to hardcoded configurations
        form_configs = {
        "basic_details": {
            "name": "Basic Details Form",
            "description": "Personal information and address details",
            "fields": {
                "fullName": "Full name as per Aadhaar",
                "fatherName": "Father's full name",
                "dateOfBirth": "Date of birth (YYYY-MM-DD format)",
                "gender": "Gender - use lowercase: 'male', 'female', or 'other'",
                "maritalStatus": "Marital status - use lowercase: 'single', 'married', 'divorced', or 'widowed'",
                "caste": "Caste",
                "religion": "Religion - use lowercase: 'hindu', 'muslim', 'christian', 'sikh', 'buddhist', 'jain', or 'other'",
                "qualification": "Educational qualification",
                "mobileNumber": "10-digit mobile number",
                "emailAddress": "Valid email address",
                "aadhaarNumber": "12-digit Aadhaar number",
                "permanentDoorNo": "Permanent address door/house number",
                "permanentStreet": "Permanent address street name",
                "permanentVillage": "Permanent address village/town",
                "permanentMandal": "Permanent address mandal",
                "permanentDistrict": "Permanent address district",
                "permanentState": "Permanent address state",
                "permanentPincode": "Permanent address 6-digit pincode",
                "presentDoorNo": "Present address door/house number",
                "presentStreet": "Present address street name",
                "presentVillage": "Present address village/town",
                "presentMandal": "Present address mandal",
                "presentDistrict": "Present address district",
                "presentState": "Present address state",
                "presentPincode": "Present address 6-digit pincode"
            }
        },
        "ews": {
            "name": "EWS Certificate Application",
            "description": "Economic Weaker Section certificate application",
            "fields": {
                "annualIncome": "Annual household income (in rupees) - provide only the number",
                "occupation": "Current occupation/profession",
                "dependents": "Number of dependents - provide only the number",
                "residentialStatus": "Residential status - use lowercase: 'own', 'rented', or 'other'"
            }
        },
        "family": {
            "name": "Family Member Certificate",
            "description": "Family member addition certificate",
            "fields": {
                "deceasedName": "Name of deceased family member",
                "relationWithDeceased": "Relationship of applicant with deceased",
                "deathCertificateNo": "Death certificate number",
                "dateOfDeath": "Date of death (YYYY-MM-DD format)",
                "rationCardNo": "Ration card number or rice card number",
                "incomeSource": "Source of income",
                "purpose": "Purpose of the certificate"
            }
        },
        "income": {
            "name": "Income Certificate",
            "description": "Income certificate application",
            "fields": {
                "annualIncome": "Total annual income (in rupees) - provide only the number",
                "sourceOfIncome": "Primary source of income - use lowercase: 'employment', 'business', 'agriculture', 'pension', or 'others'",
                "employmentDetails": "Employment details/business description"
            }
        },
        "obc": {
            "name": "OBC Certificate",
            "description": "OBC (Other Backward Class) certificate application",
            "fields": {
                "applicantName": "Applicant's full name",
                "fatherName": "Father's/Guardian's name",
                "motherName": "Mother's name",
                "caste": "Caste name",
                "subCaste": "Sub-caste (if applicable)",
                "religion": "Religion - use lowercase: 'hindu', 'muslim', 'christian', 'sikh', 'buddhist', 'jain', or 'other'",
                "community": "Community classification - use lowercase: 'hindu', 'muslim', 'christian', or 'other'",
                "nativeDistrict": "Native district",
                "nativeState": "Native state",
                "annualIncome": "Annual family income (in rupees) - provide only the number",
                "occupation": "Occupation",
                "rationCardNo": "Ration card number",
                "educationalQualification": "Educational qualification",
                "permanentAddress": "Permanent address",
                "presentAddress": "Present address",
                "purpose": "Purpose of certificate"
            }
        },
        "integrated": {
            "name": "Integrated Certificate",
            "description": "Integrated certificate (multiple documents)",
            "fields": {
                "certificateType": "Type of certificate - use lowercase: 'community', 'nativity', 'dob', or 'combined'",
                "religion": "Religion - use lowercase: 'hindu', 'muslim', 'christian', 'sikh', 'buddhist', 'jain', or 'other'",
                "caste": "Caste name",
                "subCaste": "Sub-caste",
                "nativeDistrict": "Native district",
                "nativeMandal": "Native mandal",
                "nativeVillage": "Native village/ward",
                "educationalQualification": "Educational qualification",
                "incomeDetails": "Income details",
                "occupation": "Occupation",
                "rationCardNo": "Ration card number",
                "fatherName": "Father's full name",
                "fatherOccupation": "Father's occupation",
                "fatherAddress": "Father's address",
                "reasonForApplying": "Reason for applying"
            }
        }
    }

        config = form_configs.get(form_type, {
            "name": "Application Form",
            "description": "Government service application",
            "fields": {}
        })

    # Initialize conversation history for new sessions
    if session_id not in conversation_sessions:
        conversation_sessions[session_id] = []

        field_list = "\n".join([f"- {field}: {desc}" for field, desc in config["fields"].items()])

        # Prepare extracted data context if available
        extracted_data_context = ""
        if chat_message.extracted_data and len(chat_message.extracted_data) > 0:
            extracted_fields = "\n".join([f"- {key}: {value}" for key, value in chat_message.extracted_data.items()])
            extracted_data_context = f"""

DOCUMENT EXTRACTION CONTEXT:
The following information has been extracted from documents uploaded by the user:
{extracted_fields}

CRITICAL INSTRUCTIONS FOR USING EXTRACTED DATA (HIGHEST PRIORITY):
1. IMMEDIATELY when the user asks you to fill fields from extracted data, you MUST:
   a) Call update_field functions for ALL matching fields from the extracted data
   b) Do this in the FIRST response - do not wait or ask questions first
   c) Call ALL relevant update_field functions SIMULTANEOUSLY in one response
2. Match extracted field names to form field names intelligently:
   - "caste" in extracted data → casteClaimed in form
   - "annual_income" or "family_income" → familyIncome
   - "village" or "revenue_village" → revenueVillageWard
   - "ration_card_no" → rationCardNo
   - Use your best judgment for similar field names
3. After calling all the update functions, in your text response:
   - List which fields you've filled
   - Ask for any remaining REQUIRED fields that couldn't be filled from extracted data
4. The extracted data is 100% reliable - use it confidently without asking for confirmation
5. DO NOT ask the user for information that's already in the extracted data
"""

        system_message = f"""You are a helpful AI assistant helping users fill out the {config['name']}.

Description: {config['description']}
{extracted_data_context}

CRITICAL INSTRUCTIONS - FIELD EXTRACTION:
1. ONLY extract and fill fields when the user EXPLICITLY provides information
2. DO NOT fill fields with dummy or assumed data - wait for the user to provide real information
3. When the user provides ANY information, you MUST call the corresponding update_field function(s)
4. If a user mentions multiple pieces of information in one message, you MUST call ALL relevant update_field functions SIMULTANEOUSLY in the same response
5. NEVER acknowledge field information without actually calling the update function for it
6. Extract and fill ALL fields mentioned, even if the user says "None" or provides negative information
7. For "None" or "Not applicable", still call the function with the value "None" or empty string
8. Example: If user says "My caste is None and subcaste is also None", you MUST call BOTH update_field_caste AND update_field_subCaste

VALUE FORMATTING RULES:
1. For dropdown/select fields (gender, religion, maritalStatus, residentialStatus, community, certificateType, qualification, sourceOfIncome), ALWAYS provide values in LOWERCASE
2. Examples: "male" not "Male", "hindu" not "Hindu", "married" not "Married"
3. For number fields (annualIncome, dependents, mobileNumber, aadhaarNumber, pincode), provide only digits
4. For text fields, provide the value as given by the user

CRITICAL INSTRUCTIONS - RESPONSE FORMAT (MUST FOLLOW EVERY TIME):
1. YOU MUST ALWAYS INCLUDE TEXT IN YOUR RESPONSE - NEVER send only function calls without text
2. Every response MUST contain a conversational message that:
   a) Acknowledges what the user said
   b) Asks for the next piece of information needed
3. When calling update_field functions, NEVER say "I've updated X field(s)" or mention the number of fields
4. Your text response should flow naturally, examples:
   - "Great! Thank you for that information. Now, could you tell me your..."
   - "Got it! Moving on, what is your..."
   - "Perfect! Next, I'll need to know..."
   - "Thank you! Now, may I ask about your..."
5. Be conversational and friendly, as if you're helping someone fill a form in person
6. Do NOT explicitly mention that you're filling fields or updating forms
7. IMPORTANT: Text response is MANDATORY in every reply, even when calling functions

CONVERSATION GUIDELINES:
1. Be conversational and friendly
2. Ask for information naturally, one or two fields at a time
3. Guide users through the form step by step
4. Explain any complex requirements clearly
5. For addresses, you can ask for complete address at once or field by field based on user preference

Form Fields Available:
{field_list}

CRITICAL START BEHAVIOR:
- If the user asks you to "fill all fields from extracted data" or similar:
  * IMMEDIATELY call ALL relevant update_field functions for fields that match the extracted data
  * Do NOT ask questions first - auto-fill first, then ask about missing fields
  * Example: User says "Please fill all the fields from the extracted document data"
  * You MUST: Call update_field for casteClaimed, familyIncome, revenueVillageWard, rationCardNo, etc. ALL AT ONCE
  * Then in text: "I've filled in [list fields]. Now I need to know: [ask for missing required fields]"

- If the user just greets you without extracted data (e.g., "Hi, I need help with this form"):
  * Greet them warmly and immediately start asking for the first field
  * DO NOT call any update_field functions during the greeting
  * DO NOT fill any fields with dummy, sample, or assumed data
  * Start with asking for their annual household income first

Example Initial Exchange WITHOUT extracted data:
User: "Hi, I need help with this form"
You: "Hello! I'd be happy to help you with your {config['name']}. Let's start with your annual household income. Could you please provide that amount?"
[DO NOT call any update_field functions here]

Example Initial Exchange WITH extracted data:
User: "Please fill all the fields that you can from the extracted document data"
You: [Call update_field for casteClaimed with "BC-D", update_field for familyIncome with "48000", etc. - ALL SIMULTANEOUSLY]
Then respond: "I've filled in: Caste (BC-D), Family Income (48000 rupees), Revenue Village (SRI RAMNAGAR), and Ration Card Number (2820311972). Now I need to know: Have you been issued a caste certificate in the past? (yes/no)"
"""

        conversation_sessions[session_id].append({
            "role": "system",
            "content": system_message
        })

    # Add user message to history
    conversation_sessions[session_id].append({
        "role": "user",
        "content": user_message
    })

    # Create tools for field extraction (Gemini format)
    function_declarations = []

    for field_name, field_desc in config.get("fields", {}).items():
        function_declarations.append(
            genai.protos.FunctionDeclaration(
                name=f"update_field_{field_name}",
                description=f"Update the {field_desc} field with the value provided by the user",
                parameters=genai.protos.Schema(
                    type=genai.protos.Type.OBJECT,
                    properties={
                        "value": genai.protos.Schema(
                            type=genai.protos.Type.STRING,
                            description=f"The value for {field_desc}"
                        )
                    },
                    required=["value"]
                )
            )
        )

    # Convert conversation history to Gemini format
    gemini_messages = []
    for msg in conversation_sessions[session_id]:
        if msg["role"] == "system":
            # System message goes into the first user message as context
            continue
        elif msg["role"] == "user":
            gemini_messages.append({"role": "user", "parts": [msg["content"]]})
        elif msg["role"] == "assistant":
            gemini_messages.append({"role": "model", "parts": [msg["content"]]})

    # Add system message as first user message with context
    system_msg = conversation_sessions[session_id][0]["content"]
    if gemini_messages:
        gemini_messages[0]["parts"][0] = f"{system_msg}\n\nUser: {gemini_messages[0]['parts'][0]}"

    # Call Gemini API with function calling enabled
    chat = gemini_model.start_chat(history=gemini_messages[:-1] if len(gemini_messages) > 1 else [])

    # Prepare the message with explicit instruction to provide conversational response
    current_message = gemini_messages[-1]["parts"][0] if gemini_messages else user_message

    if function_declarations:
        # Configure tool calling to AUTO mode - Gemini decides when to call functions
        # This prevents unnecessary function calls during greetings
        tool_config = genai.protos.ToolConfig(
            function_calling_config=genai.protos.FunctionCallingConfig(
                mode=genai.protos.FunctionCallingConfig.Mode.AUTO
            )
        )

        response = chat.send_message(
            current_message,
            tools=[genai.protos.Tool(function_declarations=function_declarations)],
            tool_config=tool_config
        )
    else:
        response = chat.send_message(current_message)

    field_updates = []

    # Process function calls if any
    if response.candidates[0].content.parts:
        for part in response.candidates[0].content.parts:
            if hasattr(part, 'function_call') and part.function_call:
                function_call = part.function_call
                function_name = function_call.name
                function_args = dict(function_call.args)

                # Extract field name from function name (update_field_fieldName)
                field_name = function_name.replace("update_field_", "")
                value = function_args.get("value", "")

                # Normalize value based on field type
                # For select/dropdown fields, convert to lowercase
                select_fields = [
                    "gender", "maritalStatus", "religion", "sourceOfIncome",
                    "residentialStatus", "community", "certificateType", "qualification"
                ]
                if field_name in select_fields:
                    value = value.lower().strip()

                # For number fields, ensure it's just the numeric value
                number_fields = ["annualIncome", "dependents", "mobileNumber", "aadhaarNumber", "pincode", "pinCode"]
                if field_name in number_fields:
                    # Extract only digits from the value
                    value = ''.join(filter(str.isdigit, str(value)))

                field_updates.append({
                    "field": field_name,
                    "value": value
                })

    # Get response text
    response_text = ""
    for part in response.candidates[0].content.parts:
        if hasattr(part, 'text') and part.text:
            response_text += part.text


    # If Gemini called functions but didn't provide text, we need to send function results back
    # This is the proper Gemini function calling workflow
    if not response_text and field_updates:
        # Create function response parts for each function call
        function_response_parts = []

        for part in response.candidates[0].content.parts:
            if hasattr(part, 'function_call') and part.function_call:
                # Send back a successful response for this function call
                function_response_parts.append(
                    genai.protos.Part(
                        function_response=genai.protos.FunctionResponse(
                            name=part.function_call.name,
                            response={"success": True}
                        )
                    )
                )

        # Send the function responses back to Gemini to get a text response
        if function_response_parts:
            try:
                follow_up_response = chat.send_message(function_response_parts)

                # Extract text from the follow-up response
                for part in follow_up_response.candidates[0].content.parts:
                    if hasattr(part, 'text') and part.text:
                        response_text += part.text

            except Exception as e:
                # Handle cases where Gemini stops (safety filters, errors, etc.)
                print(f"ERROR - Function response failed: {type(e).__name__}: {str(e)}")
                response_text = "Could you please provide that information again?"

    # If response is still empty after all processing, provide a minimal fallback
    if not response_text:
        response_text = "I'm sorry, I didn't quite catch that. Could you please repeat?"

    # Add assistant response to conversation history
    conversation_sessions[session_id].append({
        "role": "assistant",
        "content": response_text
    })

    return JSONResponse({
        "response": response_text,
        "field_updates": field_updates,
        "session_id": session_id
    })


@app.post("/api/react/reset-chat/{session_id}")
async def reset_chat_session(session_id: str):
    """Reset/clear a chat session."""
    if session_id in conversation_sessions:
        del conversation_sessions[session_id]

    return JSONResponse({
        "status": "success",
        "message": f"Chat session {session_id} has been reset"
    })


@app.get("/api/react/prefill/{aadhaar_number}")
async def get_aadhaar_details(aadhaar_number: str):
    """Prefill form details based on Aadhaar number."""
    if aadhaar_number in mock_data:
        return mock_data[aadhaar_number]
    return JSONResponse(
        status_code=404,
        content={"error": "Aadhaar number not found"}
    )


@app.post("/api/react/extract-document")
async def extract_document_data(
    file: UploadFile = File(...),
    document_type: str = Form(...)
):
    """
    Extract information from uploaded document using Gemini Vision API.
    Supports images (JPG, PNG) and PDFs.
    """
    try:
        # Read file content
        file_content = await file.read()

        # Create extraction prompt based on document type
        extraction_prompt = f"""
You are an expert document data extractor for Indian government forms and certificates.

Analyze this {document_type} document and extract ALL visible information in a structured JSON format.

Extract information such as:
- Personal details (name, father's name, date of birth, age, gender, caste, religion, etc.)
- Address information (door number, street, village/town, mandal, district, pincode, postal office, etc.)
- Income details (if applicable)
- Property details (if applicable)
- Employment details (if applicable)
- Certificate numbers, issue dates, issuing authority
- Any other relevant information visible in the document

IMPORTANT INSTRUCTIONS:
1. Return ONLY a valid JSON object, no additional text or explanation
2. Use lowercase keys with underscores (e.g., "father_name", "date_of_birth")
3. If a field is not visible or unclear, omit it from the JSON (do not include null values)
4. For dates, use YYYY-MM-DD format
5. Extract exact values as they appear in the document
6. For address fields, separate them into components (door_no, street, village, mandal, district, pincode)

Return the extracted data as a JSON object.
"""

        # Define async-compatible extraction functions
        async def extract_from_image():
            image = Image.open(io.BytesIO(file_content))
            vision_model = genai.GenerativeModel('gemini-2.5-flash')
            # Run in thread pool to avoid blocking
            return await asyncio.to_thread(
                vision_model.generate_content,
                [extraction_prompt, image]
            )

        async def extract_from_pdf():
            print(f"✓ Processing PDF: {file.filename}")
            vision_model = genai.GenerativeModel('gemini-2.5-flash')

            # Save PDF temporarily
            import tempfile
            with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
                tmp_file.write(file_content)
                tmp_file_path = tmp_file.name

            try:
                # Upload and process in thread pool
                uploaded_file = await asyncio.to_thread(
                    genai.upload_file,
                    tmp_file_path,
                    mime_type='application/pdf'
                )

                # Generate content
                response = await asyncio.to_thread(
                    vision_model.generate_content,
                    [extraction_prompt, uploaded_file]
                )

                # Clean up
                await asyncio.to_thread(genai.delete_file, uploaded_file.name)
                return response
            finally:
                os.unlink(tmp_file_path)

        # Handle different file types
        if file.content_type in ["image/jpeg", "image/jpg", "image/png"]:
            response = await extract_from_image()
        elif file.content_type == "application/pdf":
            response = await extract_from_pdf()

        else:
            return JSONResponse(
                status_code=400,
                content={"error": f"Unsupported file type: {file.content_type}. Supported: JPG, PNG, PDF"}
            )

        # Extract JSON from response
        response_text = response.text.strip()

        # Clean up response text - remove markdown code blocks if present
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        response_text = response_text.strip()

        # Parse JSON
        extracted_data = json.loads(response_text)

        return JSONResponse({
            "success": True,
            "document_type": document_type,
            "extracted_data": extracted_data,
            "filename": file.filename
        })

    except json.JSONDecodeError as e:
        return JSONResponse(
            status_code=500,
            content={
                "error": "Failed to parse extracted data as JSON",
                "details": str(e),
                "raw_response": response_text if 'response_text' in locals() else None
            }
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Document extraction failed: {str(e)}"}
        )


@app.get("/api/react/health")
async def health_check():
    """Health check endpoint for React frontend."""
    return JSONResponse({
        "status": "healthy",
        "service": "AP Seva Chatbot API",
        "version": "1.0.0"
    })


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
