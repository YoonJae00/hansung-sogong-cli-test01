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
  isAdded?: boolean;
}

export interface AIAction {
  action: 'ADD_TASK';
  suggestionIndex: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: AISuggestion[];
  actions?: AIAction[];
  isError?: boolean;
}

export interface Board {
  id: string;
  title: string;
  columns: Column[];
  tasks: Task[];
  chatMessages: ChatMessage[];
}

export interface BoardData {
  boards: Record<string, Board>;
  activeBoardId: string;
}