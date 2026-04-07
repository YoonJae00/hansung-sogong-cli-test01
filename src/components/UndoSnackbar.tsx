'use client';

import { useEffect, useState } from 'react';
import { useKanbanStore } from '@/store/kanbanStore';
import { Undo2, X } from 'lucide-react';

export function UndoSnackbar() {
  const { history, undoDeleteColumn } = useKanbanStore();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (history.lastDeletedColumn) {
      const showTimer = setTimeout(() => setShow(true), 0);
      const hideTimer = setTimeout(() => {
        setShow(false);
      }, 5000);
      return () => {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [history.lastDeletedColumn]);

  if (!show || !history.lastDeletedColumn) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-gray-800 text-white px-6 py-3 rounded-full shadow-2xl animate-bounce-in">
      <div className="flex items-center gap-2 text-sm font-medium">
        <span className="opacity-80">Column &apos;{history.lastDeletedColumn.column.title}&apos; deleted</span>
      </div>
      <div className="h-4 w-[1px] bg-gray-600" />
      <button
        onClick={() => {
          undoDeleteColumn();
          setShow(false);
        }}
        className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-bold text-sm transition-colors"
      >
        <Undo2 size={16} />
        UNDO
      </button>
      <button onClick={() => setShow(false)} className="text-gray-500 hover:text-white transition-colors">
        <X size={16} />
      </button>
    </div>
  );
}