import { useEffect, useState } from 'react';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useUi } from '../ui';
import { MONTHS, isoDate, tasksForDay, useStore, type Task } from '../store';

export default function TodayScreen() {
  const [day, setDay] = useState(() => new Date());
  const date = isoDate(day);
  const allTasks = useStore((s) => s.tasks);
  const goals = useStore((s) => s.goals);
  const { addTask, reorderTasks, togglePart, syncDay } = useStore.getState();
  const [text, setText] = useState('');

  // Bring in repeating goal steps due on this day (re-run when goals or steps change).
  useEffect(() => syncDay(date), [date, goals, syncDay]);

  const tasks = tasksForDay(allTasks, date);
  const open = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);

  const monthParts = goals
    .filter((g) => g.year === day.getFullYear())
    .flatMap((g) =>
      g.parts
        .filter((p) => p.repeat.kind === 'once' && p.month <= day.getMonth() && p.endMonth >= day.getMonth())
        .map((p) => ({ goal: g, part: p }))
    );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const ids = open.map((t) => t.id);
    const next = arrayMove(ids, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id)));
    reorderTasks(date, [...next, ...done.map((t) => t.id)]);
  };

  const shift = (n: number) => setDay((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
  const isToday = date === isoDate(new Date());

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addTask(date, text.trim());
    setText('');
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1>{isToday ? 'To-Day' : day.toLocaleDateString(undefined, { weekday: 'long' })}</h1>
        <div className="day-nav">
          <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous day">‹</button>
          <input type="date" value={date} onChange={(e) => e.target.value && setDay(new Date(e.target.value + 'T00:00'))} />
          <button className="icon-btn" onClick={() => shift(1)} aria-label="Next day">›</button>
          {!isToday && (
            <button className="link-btn" onClick={() => setDay(new Date())}>Today</button>
          )}
        </div>
      </header>

      <form className="add-row" onSubmit={submit}>
        <input placeholder="Add a task…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="add-btn" type="submit" aria-label="Add task">+</button>
      </form>


      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={open.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <ul className="task-list">
            {open.map((t) => <SortableTask key={t.id} task={t} />)}
          </ul>
        </SortableContext>
      </DndContext>

      {done.length > 0 && (
        <ul className="task-list done-list">
          {done.map((t) => <TaskRow key={t.id} task={t} />)}
        </ul>
      )}

      {monthParts.length > 0 && (
        <section className="month-parts">
          <h2>{MONTHS[day.getMonth()]} goal steps</h2>
          <ul>
            {monthParts.map(({ goal, part }) => (
              <li key={part.id} className={part.done ? 'is-done' : ''}>
                <label>
                  <input type="checkbox" checked={part.done} onChange={() => { if (!part.done) useUi.getState().celebrate(); togglePart(goal.id, part.id); }} />
                  <span className="dot" style={{ background: goal.color }} />
                  <span className="part-title">{part.title}</span>
                  <span className="muted">{goal.title}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SortableTask({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  return (
    <TaskRow
      task={task}
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 5 : undefined }}
      dragging={isDragging}
      handleProps={{ ...attributes, ...listeners }}
    />
  );
}

function TaskRow({
  task,
  ref,
  style,
  dragging,
  handleProps,
}: {
  task: Task;
  ref?: (el: HTMLLIElement | null) => void;
  style?: React.CSSProperties;
  dragging?: boolean;
  handleProps?: Record<string, unknown>;
}) {
  const { toggleTask, deleteTask } = useStore.getState();
  const goal = useStore((s) => (task.goalId ? s.goals.find((g) => g.id === task.goalId) : undefined));
  return (
    <li
      ref={ref}
      style={{ ...style, borderColor: task.color, ['--c' as string]: task.color }}
      className={`task ${task.done ? 'is-done' : ''} ${dragging ? 'dragging' : ''}`}
    >
      <button
        className="check"
        role="checkbox"
        aria-checked={task.done}
        onClick={() => { if (!task.done) useUi.getState().celebrate(); toggleTask(task.id); }}
        aria-label={task.done ? 'Mark not done' : 'Mark done'}
      >
        {task.done ? '✓' : ''}
      </button>
      <span className="task-title">
        {task.title}
        {goal && <small className="task-goal">↻ {goal.title}</small>}
      </span>
      <button className="del" onClick={() => deleteTask(task.id)} aria-label={goal ? 'Skip for today' : 'Delete task'} title={goal ? 'Skip for today' : 'Delete'}>×</button>
      {handleProps && (
        <span className="grip" {...handleProps} aria-label="Drag to reorder">⋮⋮</span>
      )}
    </li>
  );
}
