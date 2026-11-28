import { useState } from 'react';
import type { RoomId } from '../lib/types';
import { PlusIcon } from './icons';

interface Props {
  roomId: RoomId;
  onAdd: (input: { title: string; due: string | null; link: string | null }) => void;
  placeholder?: string;
  accent: string;
}

export function AddTodoForm({ roomId, onAdd, placeholder, accent }: Props) {
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [link, setLink] = useState('');
  const [more, setMore] = useState(false);

  const submit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({ title: trimmed, due: due || null, link: link.trim() || null });
    setTitle('');
    setDue('');
    setLink('');
  };

  return (
    <form
      className="mt-2 rounded-2xl bg-[#fdf4e6]/80 p-2 ring-1 ring-[#f0e2cc]"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="flex items-center gap-1.5">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          enterKeyHint="done"
          aria-label={`${roomId} 방에 할 일 추가`}
          placeholder={placeholder ?? '이 방에 할 일 적기'}
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-[12.5px] text-[#4a3826] outline-none placeholder:text-[#b8a48d]"
        />
        <button
          type="button"
          onClick={() => setMore((prev) => !prev)}
          aria-label="날짜·링크 입력 열기"
          aria-expanded={more}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/80 text-[#a48f7a] ring-1 ring-[#ecdfc9] hover:text-[#8a6a44]"
        >
          <span className={`block transition-transform ${more ? 'rotate-45' : ''}`}>
            <PlusIcon className="h-3.5 w-3.5" />
          </span>
        </button>
        <button
          type="submit"
          className="shrink-0 rounded-full px-3.5 py-2 text-[12px] font-semibold text-white shadow-[0_8px_14px_-10px_rgba(80,50,10,0.9)] active:scale-95 disabled:opacity-50"
          style={{ background: accent }}
          disabled={!title.trim()}
        >
          추가
        </button>
      </div>

      {more && (
        <div className="mt-1.5 grid grid-cols-2 gap-1.5 px-0.5 pb-0.5">
          <label className="flex items-center gap-1 rounded-xl bg-white/80 px-2 py-1.5 text-[10.5px] text-[#9a8672] ring-1 ring-[#ecdfc9]">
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
            placeholder="링크 (선택)"
            inputMode="url"
            className="rounded-xl bg-white/80 px-2 py-1.5 text-[11px] text-[#5b4632] outline-none ring-1 ring-[#ecdfc9] placeholder:text-[#b8a48d] focus:ring-[#eda63a]"
          />
        </div>
      )}
    </form>
  );
}
