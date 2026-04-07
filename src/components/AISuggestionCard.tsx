'use client';

import { AISuggestion } from '@/types/kanban';
import { useKanbanStore } from '@/store/kanbanStore';
import { Plus, Check } from 'lucide-react';

interface AISuggestionCardProps {
  suggestion: AISuggestion;
  messageId: string;
  index: number;
}

export function AISuggestionCard({ suggestion, messageId, index }: AISuggestionCardProps) {
  const addTask = useKanbanStore((state) => state.addTask);
  const markSuggestionAsAdded = useKanbanStore((state) => state.markSuggestionAsAdded);
  const { boards, activeBoardId } = useKanbanStore();
  const columns = boards[activeBoardId]?.columns || [];

  const isAdded = suggestion.isAdded;
  const columnName = columns.find((c) => c.id === suggestion.recommendedColumnId)?.title || 'To Do';

  const handleAdd = () => {
    if (isAdded) return;
    
    addTask(
      suggestion.recommendedColumnId,
      suggestion.title,
      suggestion.description,
      suggestion.tags
    );
    markSuggestionAsAdded(messageId, index);
  };

  return (
    <div className={`p-3 rounded-lg border transition-all ${isAdded ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
      <div className="flex justify-between items-start gap-2">
        <h4 className="font-bold text-sm text-gray-800">{suggestion.title}</h4>
        <button
          disabled={isAdded}
          onClick={handleAdd}
          className={`p-1 rounded-full transition-colors ${isAdded ? 'text-green-600' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
        >
          {isAdded ? <Check size={14} /> : <Plus size={14} />}
        </button>
      </div>
      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{suggestion.description}</p>
      <div className="flex flex-wrap gap-1 mt-2">
        {suggestion.tags.map((tag, i) => (
          <span key={i} className="text-[10px] bg-white border border-blue-100 text-blue-600 px-1.5 py-0.5 rounded">
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-2 pt-2 border-t border-blue-100 flex items-center justify-between">
        <span className="text-[10px] font-bold text-blue-400 uppercase">Recommend: {columnName}</span>
      </div>
    </div>
  );
}