import { useState } from 'react';
import { dueLabel } from '../lib/date';
import type { Todo } from '../lib/types';
import { ArrowUpRightIcon, CheckIcon, PencilIcon, TrashIcon } from './icons';

interface Props {
  todo: Todo;
  accent: string;
  onToggle: () => void;
  onSave: (patch: Partial<Omit<Todo, 'id'>>) => void;
  onRemove: () => void;
  roomLabel?: string;
}

const toneClass: Record<string, string> = {
  today: 'bg-[#fff0d6] text-[#b0740f]',
  soon: 'bg-[#fdeee6] text-[#c2603f]',
  over: 'bg-[#fde8e4] text-[#c2492f]',
  normal: 'bg-[#f6efe3] text-[#9a8672]',
};

export function TodoItem({ todo, accent, onToggle, onSave, onRemove, roomLabel }: Props) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [due, setDue] = useState(todo.due ?? '');
  const [link, setLink] = useState(todo.link ?? '');

  const dueInfo = dueLabel(todo.due);

  const startEdit = () => {
    setTitle(todo.title);
    setDue(todo.due ?? '');
    setLink(todo.link ?? '');
    setEditing(true);
  };

  const save = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      title: trimmed,
      due: due || null,
      link: link.trim() || null,
    });
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="rounded-2xl bg-white px-3 py-3 ring-1 ring-[#ecd9b8]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <input
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            className="w-full rounded-xl bg-[#fdf7ec] px-2.5 py-2 text-[13px] text-[#4a3826] outline-none ring-1 ring-[#eddcc0] focus:ring-[#eda63a]"
            placeholder="할 일 내용"
          />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="flex items-center gap-1 rounded-xl bg-[#fdf7ec] px-2 py-1.5 text-[10.5px] text-[#9a8672] ring-1 ring-[#eddcc0]">
              날짜
              <input
                type="date"
                value={due}
                onChange={(event) => setDue(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-[11px] text-[#5b4632] outline-none"
              />
            </label>
            <input
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder="https:// 링크"
              className="rounded-xl bg-[#fdf7ec] px-2 py-1.5 text-[11px] text-[#5b4632] outline-none ring-1 ring-[#eddcc0] focus:ring-[#eda63a]"
            />
          </div>
          <div className="mt-2 flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full px-3 py-1.5 text-[11.5px] text-[#9a8672] hover:bg-[#f6ece0]"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
              style={{ background: accent }}
            >
              저장
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={[
        'group flex items-start gap-2.5 rounded-2xl px-3 py-2.5 ring-1 transition',
        todo.done
          ? 'bg-[#fbf6ec]/80 ring-[#f0e6d4]'
          : 'bg-white/90 ring-[#f0e2cc] hover:ring-[#eed7ae]',
      ].join(' ')}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={todo.done}
        aria-label={todo.done ? '완료 취소' : '완료 표시'}
        onClick={onToggle}
        className="mt-[3px] grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border-2 transition active:scale-90"
        style={{
          borderColor: todo.done ? accent : '#e4d2b4',
          background: todo.done ? accent : 'transparent',
        }}
      >
        {todo.done && <CheckIcon className="h-3 w-3 text-white anim-pop" />}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={[
            'text-[13px] leading-snug break-words',
            todo.done ? 'text-[#a89684] line-through' : 'text-[#4a3826]',
          ].join(' ')}
        >
          {todo.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {roomLabel && (
            <span className="rounded-full bg-[#f5ece0] px-1.5 py-[1px] text-[9.5px] text-[#9a8672]">
              {roomLabel}
            </span>
          )}
          {dueInfo && (
            <span
              className={`rounded-full px-1.5 py-[1px] text-[9.5px] font-semibold ${toneClass[dueInfo.tone]}`}
            >
              {dueInfo.text}
            </span>
          )}
          {todo.link && (
            <a
              href={todo.link}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-0.5 rounded-full bg-[#eef5fb] px-1.5 py-[1px] text-[9.5px] text-[#4f7ba6] hover:bg-[#e2eefb]"
            >
              링크 <ArrowUpRightIcon className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 opacity-60 transition group-hover:opacity-100">
        <button
          type="button"
          onClick={startEdit}
          aria-label="수정"
          className="rounded-full p-1.5 text-[#a48f7a] hover:bg-[#f6ece0] hover:text-[#8a6a44]"
        >
          <PencilIcon className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="삭제"
          className="rounded-full p-1.5 text-[#b7a08a] hover:bg-[#fbeae3] hover:text-[#c2553a]"
        >
          <TrashIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}
