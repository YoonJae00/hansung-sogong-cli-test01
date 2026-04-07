# Kanban Board v1.1 - AI Integration Design

## 1. Understanding Summary
- **Objective**: Integrate an AI chat sidebar into the Kanban board to help users automatically break down their plans into actionable tasks.
- **Target**: Personal web page users who want an efficient task management workflow.
- **Core Functionality**: 
  - Chat interface on the right side.
  - Multi-engine support: OpenAI, Gemini, and Local Ollama.
  - AI extracts [Title, Description, Tags, Recommended Column] from chat.
  - Interactive approval UI: Users review AI suggestions and click to add them to the board.
- **Constraints**: API keys and settings stored only in LocalStorage. Client-side execution.

## 2. Assumptions
- Users will provide their own API keys for OpenAI and Gemini.
- Ollama is assumed to be running on the user's local machine at a configurable URL (default `http://localhost:11434`).
- The existing `kanbanStore` (Zustand) can be extended to handle AI suggestions and settings.

## 3. Decision Log
| Decision | Alternative | Rationale |
| :--- | :--- | :--- |
| **Inline Approval UI** | Separate Modal | Better flow; users can continue chatting while adding suggested tasks one by one. |
| **System Prompt JSON** | Regex Parsing | Modern LLMs are highly reliable at outputting structured JSON, which is easier to maintain. |
| **LocalStorage Only** | Backend Proxy | Maximizes privacy and simplifies the "personal web page" deployment model (serverless). |

## 4. Final Design

### 4.1 Architecture
- **Layout**: `Flex` container with `flex-grow` for the Board and fixed width (350px-400px) for the Sidebar.
- **New Components**:
  - `ChatSidebar`: Main container for chat UI.
  - `AIConfigPanel`: Settings for engine selection and API keys.
  - `MessageList`: Renders user/AI messages and suggestion cards.
  - `AISuggestionCard`: Special UI for AI-generated tasks with an "Add to Board" button.

### 4.2 Data Models (Extended)
```typescript
interface AISettings {
  engine: 'openai' | 'gemini' | 'ollama';
  openaiKey?: string;
  geminiKey?: string;
  ollamaUrl?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: {
    title: string;
    description: string;
    tags: string[];
    recommendedColumnId: string;
  }[];
}
```

### 4.3 AI Integration (Prompting)
- **System Message**: Instructs the AI to act as a task assistant and strictly respond with a JSON array when tasks are identified.
- **Context**: The AI will be aware of the existing columns IDs to make accurate recommendations.

### 4.4 Implementation Plan
1. **Phase 1**: UI Setup. Create the sidebar layout and the settings panel.
2. **Phase 2**: Engine Integration. Implement `ai-provider.ts` to handle different APIs.
3. **Phase 3**: Store Extension. Add chat state and AI settings to `kanbanStore`.
4. **Phase 4**: Interactive suggestions. Implement the "Add to Board" logic and card UI.
5. **Phase 5**: Polishing. Loading states, error handling, and visual consistency with v1.0.
