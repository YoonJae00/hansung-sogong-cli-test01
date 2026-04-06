'use client';

import { useKanbanStore } from '@/store/kanbanStore';
import { Layout, Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export function WorkspaceSidebar() {
  const { boards, activeBoardId, setActiveBoard, addBoard, deleteBoard } = useKanbanStore();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');

  const handleAddBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBoardTitle.trim()) {
      addBoard(newBoardTitle.trim());
      setNewBoardTitle('');
    }
  };

  if (isCollapsed) {
    return (
      <div className="w-12 bg-gray-900 flex flex-col items-center py-4 gap-4 transition-all overflow-hidden">
        <button onClick={() => setIsCollapsed(false)} className="text-gray-400 hover:text-white">
          <ChevronRight size={20} />
        </button>
        <Layout className="text-blue-400" size={24} />
      </div>
    );
  }

  return (
    <div className="w-64 bg-gray-900 flex flex-col h-full text-gray-300 transition-all shadow-2xl">
      <div className="p-4 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-2 font-bold text-white">
          <Layout className="text-blue-400" size={20} />
          Workspaces
        </div>
        <button onClick={() => setIsCollapsed(true)} className="text-gray-500 hover:text-white">
          <ChevronLeft size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
        {Object.values(boards).map((board) => (
          <div
            key={board.id}
            className={`group flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
              activeBoardId === board.id ? 'bg-blue-600 text-white font-medium' : 'hover:bg-gray-800'
            }`}
            onClick={() => setActiveBoard(board.id)}
          >
            <span className="truncate flex-1">{board.title}</span>
            {Object.keys(boards).length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Delete this workspace?')) deleteBoard(board.id);
                }}
                className={`opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-700 rounded transition-opacity ${
                  activeBoardId === board.id ? 'text-blue-200' : 'text-gray-500'
                }`}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleAddBoard} className="p-4 border-t border-gray-800 flex flex-col gap-2">
        <input
          type="text"
          placeholder="New workspace..."
          value={newBoardTitle}
          onChange={(e) => setNewBoardTitle(e.target.value)}
          className="bg-gray-800 border-none rounded p-2 text-sm text-white placeholder-gray-500 focus:ring-1 focus:ring-blue-500 outline-none"
        />
        <button
          type="submit"
          className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 p-2 rounded text-xs font-bold transition-colors"
        >
          <Plus size={14} /> Add New
        </button>
      </form>
    </div>
  );
}