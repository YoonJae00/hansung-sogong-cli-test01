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