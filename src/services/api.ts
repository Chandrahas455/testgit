/**
 * API Service Layer for AP Seva Sim
 * Handles all communication with the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface FormFieldSchema {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
}

export interface ChatMessage {
  message: string;
  session_id: string;
  form_type: string;
  current_field?: string;
  form_data?: Record<string, any>;
  form_schema?: FormFieldSchema[];
  extracted_data?: Record<string, any>;
}

export interface ChatResponse {
  response: string;
  field_updates: Array<{ field: string; value: string }>;
  session_id: string;
}

export interface HealthCheckResponse {
  status: string;
  service: string;
  version: string;
}

/**
 * Send a chat message to the backend
 */
export async function sendChatMessage(chatMessage: ChatMessage): Promise<ChatResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/react/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(chatMessage),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
}

/**
 * Reset a chat session
 */
export async function resetChatSession(sessionId: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/react/reset-chat/${sessionId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    console.error('Error resetting chat session:', error);
    throw error;
  }
}

/**
 * Health check for the API
 */
export async function healthCheck(): Promise<HealthCheckResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/react/health`);

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error checking API health:', error);
    throw error;
  }
}

/**
 * Generate a unique session ID
 */
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Address interface for Aadhaar details
 */
export interface Address {
  door_no: string;
  district: string;
  mandal: string;
  village: string;
  pincode: string;
  street?: string;
  Postal_Office?: string;
  Postal_Village?: string;
}

/**
 * Aadhaar details interface
 */
export interface AadhaarDetails {
  name: string;
  father_name?: string;
  gender: string;
  dob: string;
  caste: string;
  religion?: string;
  Qualification?: string;
  Marital_status?: string;
  mobile: string;
  address: Address;
}

/**
 * Prefill form details based on Aadhaar number
 */
export async function prefillFromAadhaar(aadhaarNumber: string): Promise<AadhaarDetails> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/react/prefill/${aadhaarNumber}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Aadhaar number not found');
      }
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching Aadhaar details:', error);
    throw error;
  }
}

/**
 * Document extraction response interface
 */
export interface DocumentExtractionResponse {
  success: boolean;
  document_type: string;
  extracted_data: Record<string, any>;
  filename: string;
}

/**
 * Extract data from uploaded document using OCR
 */
export async function extractDocumentData(
  file: File,
  documentType: string
): Promise<DocumentExtractionResponse> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);

    const response = await fetch(`${API_BASE_URL}/api/react/extract-document`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error extracting document data:', error);
    throw error;
  }
}
