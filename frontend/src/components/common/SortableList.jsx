import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

function SortableItem({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const handle = (
    <button type="button" className="cursor-grab touch-none rounded-md p-1 text-ink-300 hover:bg-ink-100 hover:text-ink-500 active:cursor-grabbing dark:hover:bg-ink-700" aria-label="Drag to reorder" {...attributes} {...listeners}>
      <GripVertical size={16} />
    </button>
  );
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : undefined, position: 'relative' }} className={isDragging ? 'opacity-80 shadow-lift' : ''}>
      {children(handle)}
    </div>
  );
}

/** Drag-and-drop reorderable list (mouse, touch and keyboard). `renderItem(item, handle, index)` */
export default function SortableList({ items, getId = (i) => i.id ?? i, onReorder, renderItem, className = 'space-y-2' }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const ids = items.map(getId);
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    onReorder(arrayMove(items, ids.indexOf(active.id), ids.indexOf(over.id)));
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className={className}>
          {items.map((item, i) => <SortableItem key={getId(item)} id={getId(item)}>{(handle) => renderItem(item, handle, i)}</SortableItem>)}
        </div>
      </SortableContext>
    </DndContext>
  );
}
