import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task, BoardData, Tag, AISettings, ChatMessage } from '../types/kanban';
import { v4 as uuidv4 } from 'uuid';

interface KanbanState extends BoardData {
  // Column Actions
  addColumn: (title: string) => void;
  deleteColumn: (id: string) => void;
  updateColumn: (id: string, title: string) => void;
  moveColumn: (id: string, newOrder: number) => void;

  // Task Actions
  addTask: (columnId: string, title: string, description?: string, tagNames?: string[]) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  moveTask: (taskId: string, newColumnId: string, newIndex: number) => void;

  // AI Actions
  aiSettings: AISettings;
  setAISettings: (settings: Partial<AISettings>) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (message: Omit<ChatMessage, 'id'>) => void;
  clearChat: () => void;
}

const initialData: BoardData = {
  columns: [
    { id: 'todo', title: 'To Do', order: 0 },
    { id: 'in-progress', title: 'In Progress', order: 1 },
    { id: 'done', title: 'Done', order: 2 },
  ],
  tasks: [
    {
      id: 'task-1',
      columnId: 'todo',
      title: '프로젝트 초기화',
      tags: [],
      createdAt: Date.now(),
    },
  ],
};

const tagColors = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500',
];

export const useKanbanStore = create<KanbanState>()(
  persist(
    (set) => ({
      columns: initialData.columns,
      tasks: initialData.tasks,

      // AI Settings
      aiSettings: {
        engine: 'gemini',
        ollamaUrl: 'http://localhost:11434',
        ollamaModel: 'llama3',
      },
      setAISettings: (updates) => set((state) => ({
        aiSettings: { ...state.aiSettings, ...updates }
      })),

      // Chat Messages
      chatMessages: [],
      addChatMessage: (msg) => set((state) => ({
        chatMessages: [...state.chatMessages, { ...msg, id: uuidv4() }]
      })),
      clearChat: () => set({ chatMessages: [] }),

      // Column Actions
      addColumn: (title) => set((state) => ({
        columns: [...state.columns, { id: uuidv4(), title, order: state.columns.length }]
      })),

      deleteColumn: (id) => set((state) => ({
        columns: state.columns.filter(c => c.id !== id),
        tasks: state.tasks.filter(t => t.columnId !== id)
      })),

      updateColumn: (id, title) => set((state) => ({
        columns: state.columns.map(c => c.id === id ? { ...c, title } : c)
      })),

      moveColumn: (id, newOrder) => set((state) => {
         const newCols = [...state.columns];
         const oldIndex = newCols.findIndex(c => c.id === id);
         if (oldIndex === -1) return state;
         const [movedCol] = newCols.splice(oldIndex, 1);
         newCols.splice(newOrder, 0, movedCol);
         return { columns: newCols.map((c, i) => ({...c, order: i})) };
      }),

      // Task Actions
      addTask: (columnId, title, description, tagNames) => set((state) => {
        const tags: Tag[] = (tagNames || []).map(name => ({
          id: uuidv4(),
          name,
          color: tagColors[Math.floor(Math.random() * tagColors.length)]
        }));

        return {
          tasks: [...state.tasks, { 
            id: uuidv4(), 
            columnId, 
            title, 
            description, 
            tags, 
            createdAt: Date.now() 
          }]
        };
      }),

      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      })),

      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
      })),

      moveTask: (taskId, newColumnId, newIndex) => set((state) => {
        const newTasks = [...state.tasks];
        const taskIndex = newTasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) return state;

        const [task] = newTasks.splice(taskIndex, 1);
        task.columnId = newColumnId;

        const columnTasks = newTasks.filter(t => t.columnId === newColumnId);
        if (newIndex >= columnTasks.length) {
          newTasks.push(task);
        } else {
          const insertIndex = newTasks.findIndex(t => t.id === columnTasks[newIndex].id);
          newTasks.splice(insertIndex, 0, task);
        }
        
        return { tasks: newTasks };
      })
    }),
    {
      name: 'kanban-storage-v1.1',
    }
  )
);