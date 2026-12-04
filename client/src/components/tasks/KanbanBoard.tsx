import { useState } from 'react'
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import TaskCard, { type TaskHandlers } from '@/components/tasks/TaskCard'
import { Badge } from '@/components/ui/badge'
import { useApp } from '@/context/app-context'
import { statusLabels, statuses } from '@/lib/task-options'
import type { Task, TaskStatus } from '@/types/task'

interface KanbanBoardProps extends TaskHandlers {
  tasks: Task[] // already filtered to the visible project / search
}

function KanbanBoard({ tasks, ...handlers }: KanbanBoardProps) {
  const { startMove, moveTask, finishMove, cancelMove } = useApp()
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  // A small drag distance lets a plain click still open the task.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTask(tasks.find((task) => task.id === event.active.id) ?? null)
    startMove(String(event.active.id))
  }

  // Move across columns while dragging so the card follows the pointer.
  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return
    const activeItem = tasks.find((task) => task.id === active.id)
    const overStatus = statuses.find((status) => status === over.id) ?? tasks.find((task) => task.id === over.id)?.status
    if (activeItem && overStatus && activeItem.status !== overStatus) {
      moveTask(String(active.id), String(over.id))
    }
  }

  // Reorder inside a column once the card is dropped, then save the new position.
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveTask(null)
    finishMove(String(active.id), over ? String(over.id) : null)
  }

  const handleDragCancel = () => {
    setActiveTask(null)
    cancelMove()
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="grid max-w-full grid-flow-col auto-cols-[minmax(17rem,85vw)] gap-3 overflow-x-auto overscroll-x-contain pb-3 snap-x snap-mandatory md:grid-flow-row md:auto-cols-auto md:grid-cols-3 md:gap-4">
        {statuses.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter((task) => task.status === status)}
            {...handlers}
          />
        ))}
      </div>

      <DragOverlay>{activeTask && <TaskCard task={activeTask} {...handlers} />}</DragOverlay>
    </DndContext>
  )
}

interface KanbanColumnProps extends TaskHandlers {
  status: TaskStatus
  tasks: Task[]
}

function KanbanColumn({ status, tasks, ...handlers }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section className="flex min-w-0 snap-start flex-col gap-3 rounded-sm border border-border/70 bg-[#F2E2B6]/55 p-3">
      <header className="flex items-center justify-between">
        <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.12em]">{statusLabels[status]}</h3>
        <Badge variant="secondary">{tasks.length}</Badge>
      </header>

      <div
        ref={setNodeRef}
        className={`flex min-h-24 flex-1 flex-col gap-2 rounded-md ${isOver ? 'bg-muted' : ''}`}
      >
        <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableTaskCard key={task.id} task={task} {...handlers} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
            No tasks. Drop one here.
          </p>
        )}
      </div>
    </section>
  )
}

function SortableTaskCard({ task, ...handlers }: { task: Task } & TaskHandlers) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  return (
    <div
      ref={setNodeRef}
      // dnd-kit supplies the transform at runtime; there is no Tailwind equivalent.
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? 'opacity-40' : ''}
      {...attributes}
      {...listeners}
    >
      <TaskCard task={task} {...handlers} />
    </div>
  )
}

export default KanbanBoard
