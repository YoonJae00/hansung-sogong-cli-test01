'use client';

import { useState, useRef, useEffect } from 'react';
import { useKanbanStore } from '@/store/kanbanStore';
import { Send, Bot, User, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { AIConfigPanel } from './AIConfigPanel';
import { getAISuggestions } from '@/lib/ai-provider';
import { AISuggestionCard } from './AISuggestionCard';

export function ChatSidebar() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { chatMessages, addChatMessage, clearChat, aiSettings, columns } = useKanbanStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    addChatMessage({ role: 'user', content: userMsg });
    setIsLoading(true);

    try {
      const suggestions = await getAISuggestions(userMsg, aiSettings, columns);
      
      addChatMessage({
        role: 'assistant',
        content: suggestions.length > 0 
          ? `계획을 분석하여 ${suggestions.length}개의 작업을 추출했습니다. 보드에 추가하시겠습니까?`
          : "말씀하신 내용에서 명확한 작업을 찾지 못했습니다. 조금 더 구체적으로 말씀해 주시겠어요?",
        suggestions: suggestions
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 에러';
      addChatMessage({
        role: 'assistant',
        content: `오류가 발생했습니다: ${errorMessage}`,
        isError: true
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-96 bg-white border-l border-gray-200 flex flex-col h-full shadow-xl">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2 font-bold text-gray-800">
          <Sparkles className="text-blue-500" size={20} />
          AI Planner
        </div>
        <button 
          onClick={clearChat}
          className="text-gray-400 hover:text-red-500 transition-colors"
          title="Clear chat"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <AIConfigPanel />

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {chatMessages.length === 0 && (
          <div className="text-center py-10">
            <Bot size={48} className="mx-auto text-gray-300 mb-2" />
            <p className="text-gray-500 text-sm">계획을 말씀해 주세요.<br/>AI가 작업을 나누어 드립니다.</p>
          </div>
        )}

        {chatMessages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`flex gap-2 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-3 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-500 text-white rounded-tr-none' 
                  : msg.isError 
                    ? 'bg-red-50 text-red-600 border border-red-100 rounded-tl-none'
                    : 'bg-gray-100 text-gray-800 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
            
            {msg.suggestions && msg.suggestions.length > 0 && (
              <div className="w-full mt-3 flex flex-col gap-2 pl-10">
                {msg.suggestions.map((s, i) => (
                  <AISuggestionCard key={i} suggestion={s} />
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2 items-start">
            <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center animate-pulse">
              <Bot size={16} />
            </div>
            <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-blue-500" />
              <span className="text-sm text-gray-500">분석 중...</span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="relative">
          <input
            type="text"
            placeholder="어떤 계획이 있으신가요?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="w-full bg-white border border-gray-300 rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-500 hover:text-blue-600 disabled:text-gray-300 transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}