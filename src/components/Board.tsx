'use client';

import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { useKanbanStore } from '@/store/kanbanStore';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { Column as ColumnType, Task } from '@/types/kanban';
import { Plus } from 'lucide-react';
import { ChatSidebar } from './ChatSidebar';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { UndoSnackbar } from './UndoSnackbar';

export function Board() {
  const { boards, activeBoardId, addColumn, moveColumn, moveTask } = useKanbanStore();
  
  const activeBoard = boards[activeBoardId];
  const columns = activeBoard?.columns || [];
  const tasks = activeBoard?.tasks || [];

  const [mounted, setMounted] = useState(false);
  const [activeColumn, setActiveColumn] = useState<ColumnType | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [isAddingColumn, setIsAddingColumn] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  if (!mounted) {
    return <div className="p-8 text-gray-500 flex items-center justify-center h-screen w-full">Loading workspaces...</div>;
  }

  const sortedColumns = [...columns].sort((a, b) => a.order - b.order);

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (newColumnTitle.trim()) {
      addColumn(newColumnTitle.trim());
      setNewColumnTitle('');
      setIsAddingColumn(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      <WorkspaceSidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
          <h1 className="text-xl font-bold text-gray-800">{activeBoard?.title || 'No Workspace'}</h1>
        </header>
        
        <main className="flex-1 overflow-x-auto overflow-y-hidden p-6 relative">
          {!activeBoard ? (
            <div className="h-full flex items-center justify-center text-gray-400 italic">
              Please select or create a workspace to begin.
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            >
              <div className="flex gap-6 h-full items-start">
                <SortableContext items={sortedColumns.map(c => c.id)} strategy={horizontalListSortingStrategy}>
                  {sortedColumns.map((col) => (
                    <Column
                      key={col.id}
                      column={col}
                      tasks={tasks.filter((t) => t.columnId === col.id)}
                    />
                  ))}
                </SortableContext>
                
                {/* Add Column Button */}
                <div className="w-80 flex-shrink-0">
                  {isAddingColumn ? (
                    <form onSubmit={handleAddColumn} className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-2">
                      <input
                        autoFocus
                        type="text"
                        placeholder="Column title..."
                        value={newColumnTitle}
                        onChange={(e) => setNewColumnTitle(e.target.value)}
                        className="border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500"
                      />
                      <div className="flex gap-2">
                        <button type="submit" className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition-colors">Add</button>
                        <button type="button" onClick={() => setIsAddingColumn(false)} className="text-gray-500 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-colors">Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <button
                      onClick={() => setIsAddingColumn(true)}
                      className="flex items-center gap-2 bg-gray-200/50 hover:bg-gray-200 text-gray-600 w-full p-4 rounded-xl transition-colors font-medium"
                    >
                      <Plus size={20} />
                      Add Column
                    </button>
                  )}
                </div>
              </div>

              <DragOverlay>
                {activeColumn && (
                  <Column
                    column={activeColumn}
                    tasks={tasks.filter((t) => t.columnId === activeColumn.id)}
                  />
                )}
                {activeTask && <TaskCard task={activeTask} />}
              </DragOverlay>
            </DndContext>
          )}
        </main>
      </div>

      <ChatSidebar />
      <UndoSnackbar />
    </div>
  );

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const { type } = active.data.current ?? {};

    if (type === 'Column') {
      setActiveColumn(active.data.current?.column);
      return;
    }
    if (type === 'Task') {
      setActiveTask(active.data.current?.task);
      return;
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveTask) return;

    if (isActiveTask && isOverTask) {
      const activeTaskData = active.data.current?.task as Task;
      const overTaskData = over.data.current?.task as Task;
      
      const overIndex = tasks.filter(t => t.columnId === overTaskData.columnId).findIndex(t => t.id === overTaskData.id);
      
      if (activeTaskData.columnId !== overTaskData.columnId) {
        moveTask(activeTaskData.id, overTaskData.columnId, overIndex);
      } else {
        moveTask(activeTaskData.id, activeTaskData.columnId, overIndex);
      }
    }

    if (isActiveTask && isOverColumn) {
      const activeTaskData = active.data.current?.task as Task;
      const overColumnData = over.data.current?.column as ColumnType;
      
      if (activeTaskData.columnId !== overColumnData.id) {
        const columnTasksCount = tasks.filter(t => t.columnId === overColumnData.id).length;
        moveTask(activeTaskData.id, overColumnData.id, columnTasksCount);
      }
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveColumn(null);
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isActiveColumn = active.data.current?.type === 'Column';
    if (isActiveColumn) {
      const overColIndex = sortedColumns.findIndex(c => c.id === overId);
      moveColumn(activeId as string, overColIndex);
    }
  }
}