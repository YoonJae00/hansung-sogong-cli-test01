'use client';

import { useKanbanStore } from '@/store/kanbanStore';
import { AISettings } from '@/types/kanban';
import { Settings2, X } from 'lucide-react';
import { useState } from 'react';

export function AIConfigPanel() {
  const { aiSettings, setAISettings } = useKanbanStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200 bg-white">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex items-center justify-between text-gray-600 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2 text-sm font-medium">
          <Settings2 size={16} />
          AI Engine: <span className="text-blue-600 uppercase">{aiSettings.engine}</span>
        </div>
        {isOpen ? <X size={16} /> : <Settings2 size={16} className="opacity-0" />}
      </button>

      {isOpen && (
        <div className="p-4 flex flex-col gap-4 bg-gray-50 border-t border-gray-200">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Engine</label>
            <select
              value={aiSettings.engine}
              onChange={(e) => setAISettings({ engine: e.target.value as AISettings['engine'] })}
              className="border border-gray-300 rounded p-2 text-sm bg-white outline-none focus:border-blue-500"
            >
              <option value="openai">OpenAI (GPT-4o)</option>
              <option value="gemini">Google Gemini</option>
              <option value="ollama">Local Ollama</option>
            </select>
          </div>

          {aiSettings.engine === 'openai' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-gray-500 uppercase">OpenAI API Key</label>
              <input
                type="password"
                placeholder="sk-..."
                value={aiSettings.openaiKey || ''}
                onChange={(e) => setAISettings({ openaiKey: e.target.value })}
                className="border border-gray-300 rounded p-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          )}

          {aiSettings.engine === 'gemini' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Gemini API Key</label>
              <input
                type="password"
                placeholder="AIza..."
                value={aiSettings.geminiKey || ''}
                onChange={(e) => setAISettings({ geminiKey: e.target.value })}
                className="border border-gray-300 rounded p-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          )}

          {aiSettings.engine === 'ollama' && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Ollama URL</label>
                <input
                  type="text"
                  placeholder="http://localhost:11434"
                  value={aiSettings.ollamaUrl || ''}
                  onChange={(e) => setAISettings({ ollamaUrl: e.target.value })}
                  className="border border-gray-300 rounded p-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Model Name</label>
                <input
                  type="text"
                  placeholder="llama3"
                  value={aiSettings.ollamaModel || ''}
                  onChange={(e) => setAISettings({ ollamaModel: e.target.value })}
                  className="border border-gray-300 rounded p-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </>
          )}
          
          <button 
            onClick={() => setIsOpen(false)}
            className="bg-blue-500 text-white p-2 rounded text-sm font-medium hover:bg-blue-600 transition-colors"
          >
            Save & Close
          </button>
        </div>
      )}
    </div>
  );
}