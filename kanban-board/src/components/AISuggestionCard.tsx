'use client';

import { AISuggestion } from '@/types/kanban';
import { useKanbanStore } from '@/store/kanbanStore';
import { Plus, Check } from 'lucide-react';
import { useState } from 'react';

interface AISuggestionCardProps {
  suggestion: AISuggestion;
}

export function AISuggestionCard({ suggestion }: AISuggestionCardProps) {
  const [isAdded, setIsAdded] = useState(false);
  const addTask = useKanbanStore((state) => state.addTask);
  const columns = useKanbanStore((state) => state.columns);

  const columnName = columns.find(c => c.id === suggestion.recommendedColumnId)?.title || 'To Do';

  const handleAdd = () => {
    addTask(
      suggestion.recommendedColumnId,
      suggestion.title,
      suggestion.description,
      suggestion.tags
    );
    setIsAdded(true);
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