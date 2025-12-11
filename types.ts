export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  createdAt: number;
  status: 'pending' | 'success' | 'error';
  error?: string;
}

export interface ApiError {
  message: string;
  code?: string;
}

export interface GenerationConfig {
  apiKey: string;
  model: string;
  width?: number;
  height?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}