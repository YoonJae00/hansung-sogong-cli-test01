'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/types/kanban';
import { GripVertical, X } from 'lucide-react';
import { useKanbanStore } from '@/store/kanbanStore';

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const deleteTask = useKanbanStore((state) => state.deleteTask);
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="opacity-30 bg-gray-100 p-4 rounded-md border-2 border-dashed border-gray-300 min-h-[100px]"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white p-4 rounded-md shadow-sm border border-gray-200 flex flex-col gap-2 hover:shadow-md transition-shadow group relative"
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab text-gray-400 hover:text-gray-600 outline-none"
          >
            <GripVertical size={16} />
          </div>
          <h3 className="font-medium text-sm text-gray-800">{task.title}</h3>
        </div>
        <button
          onClick={() => deleteTask(task.id)}
          className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X size={16} />
        </button>
      </div>
      {task.tags && task.tags.length > 0 && (
        <div className="flex gap-1 mt-2">
          {task.tags.map((tag) => (
            <span
              key={tag.id}
              className={`text-xs px-2 py-0.5 rounded-full text-white ${tag.color}`}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}