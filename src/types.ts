export interface Document {
  id: string;
  name: string;
  content: string;
  uploadDate: string;
  size: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
