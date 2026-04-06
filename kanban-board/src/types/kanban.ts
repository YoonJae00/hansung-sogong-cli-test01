export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  columnId: string;
  title: string;
  description?: string;
  tags: Tag[];
  createdAt: number;
}

export interface Column {
  id: string;
  title: string;
  order: number;
}

export interface BoardData {
  columns: Column[];
  tasks: Task[];
}

export interface AISettings {
  engine: 'openai' | 'gemini' | 'ollama';
  openaiKey?: string;
  geminiKey?: string;
  ollamaUrl?: string;
  ollamaModel?: string;
}

export interface AISuggestion {
  title: string;
  description: string;
  tags: string[];
  recommendedColumnId: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: AISuggestion[];
  isError?: boolean;
}