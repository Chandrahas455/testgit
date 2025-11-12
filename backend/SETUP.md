# Quick Setup Guide

## Prerequisites
- Python 3.12 or higher
- OpenAI API key

## Installation Steps

1. **Navigate to the project directory**:
   ```bash
   cd testuiformcp
   ```

2. **Install dependencies**:
   ```bash
   uv pip install fastapi uvicorn openai python-dotenv jinja2
   ```

   Or if you prefer pip:
   ```bash
   pip install fastapi uvicorn openai python-dotenv jinja2
   ```

3. **Set up environment variables**:
   ```bash
   # Copy the example file
   cp .env.example .env

   # Edit .env and add your OpenAI API key
   # OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

4. **Run the application**:
   ```bash
   python run.py
   ```

   Or manually:
   ```bash
   python main.py
   ```

5. **Open your browser**:
   Navigate to `http://localhost:8000`

## How to Use

### Manual Form Filling
- Fill in the form fields directly and click Submit

### AI-Assisted Form Filling
1. Click the chatbot icon (💬) in the bottom-right corner
2. Start chatting with the AI assistant
3. Provide your information naturally
4. Watch as the form fields are automatically filled
5. Fields that are filled will briefly highlight in green

## Troubleshooting

### Port Already in Use
If port 8000 is already in use, edit `main.py` or `run.py` and change the port:
```python
uvicorn.run(app, host="0.0.0.0", port=8001)  # Use port 8001 instead
```

### Missing API Key
Make sure you have:
1. Created the `.env` file
2. Added your OpenAI API key
3. The key is valid and has credits

### Static Files Not Found
Make sure the `static` and `templates` directories exist in the project root.

## Project Structure
```
testuiformcp/
├── main.py              # Main FastAPI application
├── mcp_server.py        # MCP server (for reference)
├── run.py               # Startup script with checks
├── templates/
│   └── index.html       # Frontend HTML
├── static/
│   └── chatbot.js       # Chatbot JavaScript
├── .env                 # Your environment variables (create this)
├── .env.example         # Template for .env
├── README.md            # Full documentation
├── SETUP.md             # This file
└── pyproject.toml       # Project metadata
```

## Testing the Chatbot

Example conversation to test:
```
You: Hi, help me fill this form
Bot: [Greeting and asks for name]
You: My name is Rajesh Kumar
Bot: [Confirms and asks for father's name]
You: Suresh Kumar
Bot: [Asks for Aadhaar]
You: 123456789012
Bot: [Asks for phone]
You: 9876543210
Bot: [Asks for religion]
You: Hindu
Bot: [Asks for gender]
You: Male
Bot: [Asks for qualification]
You: Bachelor's
Bot: [Asks for marital status]
You: Single
Bot: [Confirms all fields filled]
```

## Next Steps
- Review the filled form
- Click Submit to complete the process
- Check the console for any errors
