import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task, Column, BoardData, Tag } from '../types/kanban';
import { v4 as uuidv4 } from 'uuid';

interface KanbanState extends BoardData {
  addColumn: (title: string) => void;
  deleteColumn: (id: string) => void;
  updateColumn: (id: string, title: string) => void;
  moveColumn: (id: string, newOrder: number) => void;

  addTask: (columnId: string, title: string) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  moveTask: (taskId: string, newColumnId: string, newIndex: number) => void;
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
    {
      id: 'task-2',
      columnId: 'todo',
      title: '상태 관리 구현',
      tags: [{ id: 'tag-1', name: 'Feature', color: 'bg-blue-500' }],
      createdAt: Date.now(),
    },
  ],
};

export const useKanbanStore = create<KanbanState>()(
  persist(
    (set, get) => ({
      columns: initialData.columns,
      tasks: initialData.tasks,

      addColumn: (title) => set((state) => ({
        columns: [...state.columns, { id: uuidv4(), title, order: state.columns.length }]
      })),

      deleteColumn: (id) => set((state) => ({
        columns: state.columns.filter(c => c.id !== id),
        tasks: state.tasks.filter(t => t.columnId !== id) // Remove tasks inside the column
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

      addTask: (columnId, title) => set((state) => ({
        tasks: [...state.tasks, { id: uuidv4(), columnId, title, tags: [], createdAt: Date.now() }]
      })),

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

        // Insert at new index within the specific column
        const columnTasks = newTasks.filter(t => t.columnId === newColumnId);
        if (newIndex >= columnTasks.length) {
          newTasks.push(task); // Append to the end of the column
        } else {
          // Find the actual index in the global tasks array
          const insertIndex = newTasks.findIndex(t => t.id === columnTasks[newIndex].id);
          newTasks.splice(insertIndex, 0, task);
        }
        
        return { tasks: newTasks };
      })
    }),
    {
      name: 'kanban-storage',
    }
  )
);