/**
 * API Service Layer for AP Seva Sim
 * Handles all communication with the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface ChatMessage {
  message: string;
  session_id: string;
  form_type: string;
  current_field?: string;
  form_data?: Record<string, any>;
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
