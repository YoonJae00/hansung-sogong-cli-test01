'use client';

import { Column as ColumnType, Task } from '@/types/kanban';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TaskCard } from './TaskCard';
import { useKanbanStore } from '@/store/kanbanStore';
import { Plus, X, GripVertical } from 'lucide-react';
import { useState } from 'react';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
}

export function Column({ column, tasks }: ColumnProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  const addTask = useKanbanStore((state) => state.addTask);
  const deleteColumn = useKanbanStore((state) => state.deleteColumn);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      addTask(column.id, newTaskTitle.trim());
      setNewTaskTitle('');
      setIsAdding(false);
    }
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-gray-100 opacity-40 rounded-xl border-2 border-dashed border-gray-400 w-80 h-[500px] flex-shrink-0"
      ></div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-gray-50 rounded-xl flex flex-col w-80 flex-shrink-0 max-h-full"
    >
      {/* Column Header */}
      <div className="p-4 flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab text-gray-400 hover:text-gray-600 outline-none"
          >
            <GripVertical size={20} />
          </div>
          <h2 className="font-bold text-gray-700">{column.title}</h2>
          <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => deleteColumn(column.id)}
          className="text-gray-400 hover:text-red-500"
        >
          <X size={20} />
        </button>
      </div>

      {/* Task List */}
      <div className="flex-1 p-3 flex flex-col gap-3 overflow-y-auto min-h-[100px]">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>
      </div>

      {/* Add Task Footer */}
      <div className="p-3 border-t border-gray-200">
        {isAdding ? (
          <form onSubmit={handleAddTask} className="flex flex-col gap-2">
            <input
              autoFocus
              type="text"
              placeholder="Task title..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition-colors"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-gray-500 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 w-full p-2 rounded transition-colors"
          >
            <Plus size={20} />
            <span className="text-sm font-medium">Add Task</span>
          </button>
        )}
      </div>
    </div>
  );
}