# Kanban Board v1.2 - Multi-Workspace & Intelligent Automation Design

## 1. Understanding Summary
- **Objective**: Scale the Kanban board to support multiple independent workspaces, fix data loss on deletion with Undo, and enable intelligent AI-driven task registration.
- **Key Features**:
  - **Undo Deletion**: A 5-second window to restore deleted columns and their tasks.
  - **Multi-Board System**: A left sidebar to switch between different boards (e.g., Study, Work, Project).
  - **Partitioned Chat**: Each board has its own independent AI chat history.
  - **Natural Language Actions**: Commands like "Add all" or "Register 1 and 3" are executed by AI.
  - **Dynamic Column Awareness**: AI is strictly informed of the current board's columns.

## 2. Assumptions
- `localStorage` remains the primary storage; data migration from v1.1 to v1.2 is required.
- "Undo" history is transient and may not persist across page reloads.
- The AI engine (OpenAI/Gemini/Ollama) is shared globally, but settings can be accessed from any board.

## 3. Decision Log
| Decision | Alternative | Rationale |
| :--- | :--- | :--- |
| **Record-based Board Store** | Separate Storage Keys | Unified management allows easier cross-board logic and simpler global undo. |
| **Transient Undo History** | Persistent History | Keeps the storage size small and implementation simple for a v1.2 scope. |
| **AI Action Response** | Client-side Regex | Passing actions in JSON is more robust for complex natural language parsing. |

## 4. Final Design

### 4.1 Data Model (Extended)
```typescript
interface Board {
  id: string;
  title: string;
  columns: Column[];
  tasks: Task[];
  chatMessages: ChatMessage[];
}

interface KanbanState {
  boards: Record<string, Board>;
  activeBoardId: string;
  history: {
    lastDeletedColumn?: {
      boardId: string;
      column: Column;
      tasks: Task[];
      index: number;
    };
  };
}
```

### 4.2 UI Components
- **`WorkspaceSidebar`**: Left-most bar for board selection and creation.
- **`UndoSnackbar`**: Global toast-style notification with a "Cancel Deletion" button.
- **`ChatSidebar`**: Updated to show board-specific messages and handle "Action" responses.

### 4.3 AI Integration
- **Prompt Injection**: The AI will receive the `columns` list of the *active* board in every request.
- **Action Schema**: AI responses can now include an `execute` array:
  ```json
  {
    "message": "Adding tasks 1 and 3...",
    "execute": [{ "action": "ADD_TASK", "suggestionIndex": 0 }, { "action": "ADD_TASK", "suggestionIndex": 2 }]
  }
  ```

### 4.4 Implementation Strategy
1. **Migration**: Transform existing v1.1 flat store into the nested `boards` structure.
2. **Layout**: Update CSS to support a three-pane layout (Workspaces - Board - Chat).
3. **Undo logic**: Implement `deleteColumn` with backup and `undoDeleteColumn` action.
4. **Intelligent Chat**: Update `ai-provider.ts` to support the new JSON schema and action execution loop.
