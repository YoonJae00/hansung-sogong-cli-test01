import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task, Column, Board, BoardData, Tag, AISettings, ChatMessage } from '../types/kanban';
import { v4 as uuidv4 } from 'uuid';

interface KanbanState extends BoardData {
  // Global AI Settings
  aiSettings: AISettings;
  setAISettings: (settings: Partial<AISettings>) => void;

  // Board Actions
  addBoard: (title: string) => void;
  deleteBoard: (id: string) => void;
  setActiveBoard: (id: string) => void;

  // Column Actions
  addColumn: (title: string) => void;
  deleteColumn: (id: string) => void;
  undoDeleteColumn: () => void;
  updateColumn: (id: string, title: string) => void;
  moveColumn: (id: string, newOrder: number) => void;

  // Task Actions
  addTask: (columnId: string, title: string, description?: string, tagNames?: string[]) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  moveTask: (taskId: string, newColumnId: string, newIndex: number) => void;

  // Chat Actions
  addChatMessage: (message: Omit<ChatMessage, 'id'>) => void;
  clearChat: () => void;
  markSuggestionAsAdded: (messageId: string, suggestionIndex: number) => void;

  // History for Undo
  history: {
    lastDeletedColumn?: {
      boardId: string;
      column: Column;
      tasks: Task[];
      index: number;
    };
  };
}

const defaultBoardId = 'default-board';
const initialBoards: Record<string, Board> = {
  [defaultBoardId]: {
    id: defaultBoardId,
    title: 'Main Board',
    columns: [
      { id: 'todo', title: 'To Do', order: 0 },
      { id: 'in-progress', title: 'In Progress', order: 1 },
      { id: 'done', title: 'Done', order: 2 },
    ],
    tasks: [],
    chatMessages: [],
  }
};

const tagColors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-cyan-500'];

export const useKanbanStore = create<KanbanState>()(
  persist(
    (set) => ({
      boards: initialBoards,
      activeBoardId: defaultBoardId,
      history: {},
      aiSettings: {
        engine: 'gemini',
        ollamaUrl: 'http://localhost:11434',
        ollamaModel: 'llama3',
      },

      setAISettings: (updates) => set((state) => ({
        aiSettings: { ...state.aiSettings, ...updates }
      })),

      // Board Actions
      addBoard: (title) => set((state) => {
        const id = uuidv4();
        return {
          boards: {
            ...state.boards,
            [id]: {
              id,
              title,
              columns: [
                { id: 'todo', title: 'To Do', order: 0 },
                { id: 'done', title: 'Done', order: 1 },
              ],
              tasks: [],
              chatMessages: [],
            }
          },
          activeBoardId: id
        };
      }),

      deleteBoard: (id) => set((state) => {
        const { [id]: deleted, ...remainingBoards } = state.boards;
        // deleted 변수는 구조 분해 할당을 위해 사용됨
        void deleted; 
        
        const newActiveId = state.activeBoardId === id 
          ? Object.keys(remainingBoards)[0] || defaultBoardId 
          : state.activeBoardId;
        
        return {
          boards: Object.keys(remainingBoards).length > 0 ? remainingBoards : initialBoards,
          activeBoardId: newActiveId
        };
      }),

      setActiveBoard: (id) => set({ activeBoardId: id }),

      // Column Actions
      addColumn: (title) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        const newColumn = { id: uuidv4(), title, order: board.columns.length };
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              columns: [...board.columns, newColumn]
            }
          }
        };
      }),

      deleteColumn: (id) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        
        const colIndex = board.columns.findIndex(c => c.id === id);
        const colToDelete = board.columns[colIndex];
        const tasksToDelete = board.tasks.filter(t => t.columnId === id);

        return {
          history: {
            lastDeletedColumn: {
              boardId: state.activeBoardId,
              column: colToDelete,
              tasks: tasksToDelete,
              index: colIndex
            }
          },
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              columns: board.columns.filter(c => c.id !== id),
              tasks: board.tasks.filter(t => t.columnId !== id)
            }
          }
        };
      }),

      undoDeleteColumn: () => set((state) => {
        const { lastDeletedColumn } = state.history;
        if (!lastDeletedColumn) return state;

        const board = state.boards[lastDeletedColumn.boardId];
        if (!board) return { history: {} };

        const newColumns = [...board.columns];
        newColumns.splice(lastDeletedColumn.index, 0, lastDeletedColumn.column);

        return {
          history: {},
          boards: {
            ...state.boards,
            [lastDeletedColumn.boardId]: {
              ...board,
              columns: newColumns,
              tasks: [...board.tasks, ...lastDeletedColumn.tasks]
            }
          }
        };
      }),

      updateColumn: (id, title) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              columns: board.columns.map(c => c.id === id ? { ...c, title } : c)
            }
          }
        };
      }),

      moveColumn: (id, newOrder) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        const newCols = [...board.columns];
        const oldIndex = newCols.findIndex(c => c.id === id);
        if (oldIndex === -1) return state;
        const [movedCol] = newCols.splice(oldIndex, 1);
        newCols.splice(newOrder, 0, movedCol);
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              columns: newCols.map((c, i) => ({...c, order: i}))
            }
          }
        };
      }),

      // Task Actions
      addTask: (columnId, title, description, tagNames) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        const tags: Tag[] = (tagNames || []).map(name => ({
          id: uuidv4(),
          name,
          color: tagColors[Math.floor(Math.random() * tagColors.length)]
        }));

        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              tasks: [...board.tasks, { 
                id: uuidv4(), 
                columnId, 
                title, 
                description, 
                tags, 
                createdAt: Date.now() 
              }]
            }
          }
        };
      }),

      deleteTask: (id) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              tasks: board.tasks.filter(t => t.id !== id)
            }
          }
        };
      }),

      updateTask: (id, updates) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              tasks: board.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
            }
          }
        };
      }),

      moveTask: (taskId, newColumnId, newIndex) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        const newTasks = [...board.tasks];
        const taskIndex = newTasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) return state;

        const [task] = newTasks.splice(taskIndex, 1);
        task.columnId = newColumnId;

        const columnTasks = newTasks.filter(t => t.columnId === newColumnId);
        if (newIndex >= columnTasks.length) {
          newTasks.push(task);
        } else {
          const targetTask = columnTasks[newIndex];
          const insertIndex = newTasks.findIndex(t => t.id === targetTask.id);
          newTasks.splice(insertIndex, 0, task);
        }
        
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: { ...board, tasks: newTasks }
          }
        };
      }),

      // Chat Actions
      addChatMessage: (msg) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              chatMessages: [...board.chatMessages, { ...msg, id: uuidv4() }]
            }
          }
        };
      }),

      clearChat: () => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: { ...board, chatMessages: [] }
          }
        };
      }),

      markSuggestionAsAdded: (messageId, index) => set((state) => {
        const board = state.boards[state.activeBoardId];
        if (!board) return state;
        
        return {
          boards: {
            ...state.boards,
            [state.activeBoardId]: {
              ...board,
              chatMessages: board.chatMessages.map(msg => 
                msg.id === messageId && msg.suggestions 
                  ? { 
                      ...msg, 
                      suggestions: msg.suggestions.map((s, i) => 
                        i === index ? { ...s, isAdded: true } : s
                      ) 
                    }
                  : msg
              )
            }
          }
        };
      })
    }),
    {
      name: 'kanban-storage-v1.2',
    }
  )
);