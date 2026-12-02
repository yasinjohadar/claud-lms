import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Generic drag-and-drop reorder list built on @dnd-kit — replaces the
// SortableJS instances from admin-course-curriculum.js. `items`/`getId` drive
// the sortable order; `onReorder(newItems)` fires with the reordered array so
// the caller can update local state and POST the new order.
export function SortableList({ items, getId, onReorder, as: Component = 'div', className, children }) {
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

    function handleDragEnd(event) {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const oldIndex = items.findIndex((item) => getId(item) === active.id);
        const newIndex = items.findIndex((item) => getId(item) === over.id);
        if (oldIndex === -1 || newIndex === -1) return;
        onReorder(arrayMove(items, oldIndex, newIndex));
    }

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map(getId)} strategy={verticalListSortingStrategy}>
                <Component className={className}>{children}</Component>
            </SortableContext>
        </DndContext>
    );
}

// One row/item within a SortableList — exposes drag handle props via a
// render-prop so only the drag-handle icon (not the whole row) starts a drag.
export function SortableRow({ id, as: Component = 'div', className, children }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <Component ref={setNodeRef} style={style} className={className}>
            {children({ handleProps: { ...attributes, ...listeners } })}
        </Component>
    );
}
