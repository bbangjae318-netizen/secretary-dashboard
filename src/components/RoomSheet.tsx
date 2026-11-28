import { useEffect, useMemo, useState } from 'react';
import type { TodosApi } from '../hooks/useTodos';
import { roomGreeting } from '../lib/greeting';
import { ROOMS, type RoomConfig } from '../lib/rooms';
import type { RoomId, RoomStat, Todo } from '../lib/types';
import { AddTodoForm } from './AddTodoForm';
import { Checklist } from './Checklist';
import { TodoItem } from './TodoItem';
import { ArrowUpRightIcon, CloseIcon, PlusIcon, TrashIcon } from './icons';

interface Props {
  room: RoomConfig;
  allTodos: Todo[];
  stats: Map<RoomId, RoomStat>;
  api: TodosApi;
  onClose: () => void;
  onSelectRoom: (id: RoomId) => void;
  notify: (text: string, action?: { label: string; run: () => void }) => void;
}

const zeros: RoomStat = { open: 0, done: 0, total: 0 };

export function RoomSheet({ room, allTodos, stats, api, onClose, onSelectRoom, notify }: Props) {
  const [memoText, setMemoText] = useState('');
  const [showAll, setShowAll] = useState(false);

  const roomTodos = useMemo(
    () => allTodos.filter((todo) => todo.room === room.id),
    [allTodos, room.id],
  );
  const tasks = roomTodos.filter((todo) => todo.kind === 'todo');
  const memos = roomTodos.filter((todo) => todo.kind === 'memo');
  const stat = stats.get(room.id) ?? zeros;
  const pct = stat.total > 0 ? Math.round((stat.done / stat.total) * 100) : 0;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const removeWithUndo = (todo: Todo) => {
    void api.remove(todo);
    notify(`'${todo.title.slice(0, 14)}${todo.title.length > 14 ? '…' : ''}' 삭제했어요`, {
      label: '되돌리기',
      run: () => {
        void api.restore(todo);
      },
    });
  };

  const openTodos = allTodos.filter((todo) => todo.kind === 'todo' && !todo.done);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="방 닫기"
        onClick={onClose}
        className="anim-fade absolute inset-0 cursor-default bg-[#3c2a18]/45 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`room-title-${room.id}`}
        className="anim-sheet relative flex max-h-[90svh] w-full flex-col overflow-hidden rounded-t-[30px] bg-[#fffbf3] shadow-[0_-12px_50px_-12px_rgba(60,40,15,0.55)] sm:max-h-[86svh] sm:max-w-[540px] sm:rounded-[30px]"
      >
        {/* 헤더 */}
        <div
          className="relative shrink-0 px-5 pb-3.5 pt-3"
          style={{ background: `linear-gradient(165deg, ${room.tint} 0%, #fffbf3 92%)` }}
        >
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#4a3826]/10 sm:hidden" />
          <div className="flex items-start gap-3">
            <img
              src={room.avatar}
              alt=""
              className="h-14 w-14 shrink-0 rounded-2xl bg-white/70 object-contain p-0.5 shadow-[0_6px_14px_-10px_rgba(90,60,20,0.8)] ring-1 ring-white"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-semibold" style={{ color: room.accent }}>
                {room.emoji} {room.role}
              </p>
              <h2
                id={`room-title-${room.id}`}
                className="font-display text-[21px] leading-tight text-[#4a3826]"
              >
                {room.name}
              </h2>
              <p className="mt-0.5 text-[11px] text-[#8b745c]">
                {room.assistant} ·{' '}
                {stat.total === 0
                  ? '오늘은 여유로워요'
                  : stat.open > 0
                    ? `남은 일 ${stat.open}개 / 전체 ${stat.total}개`
                    : '오늘 몫은 다 끝냈어요 🎉'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/70 text-[#8b745c] ring-1 ring-white transition hover:bg-white"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-white/90 px-3 py-2.5 shadow-[0_4px_12px_-10px_rgba(90,60,20,0.7)] ring-1 ring-white">
            <span className="mt-[1px] text-[13px]" aria-hidden="true">
              💬
            </span>
            <p className="text-[11.5px] leading-relaxed text-[#5f4a35]">
              <b className="font-semibold text-[#8a6a44]">{room.assistant}</b>{' '}
              <span className="text-[#c0ab93]">|</span>{' '}
              {roomGreeting(room.id, stat, stats)}
            </p>
          </div>
        </div>

        {/* 본문 */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-7 pt-2.5">
          {stat.total > 0 && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-[10.5px] text-[#9a8672]">
                <span>오늘 진행률</span>
                <span className="font-semibold text-[#7b6551]">
                  {stat.done}/{stat.total} · {pct}%
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#f1e4cf]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${room.accent}99, ${room.accent})`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex items-baseline justify-between">
            <h3 className="text-[12.5px] font-semibold text-[#5b4632]">
              📌 할 일
              <span className="ml-1 text-[10.5px] font-normal text-[#a48f7a]">
                {tasks.filter((todo) => !todo.done).length}개 남음
              </span>
            </h3>
            {room.id === 'hq' && allTodos.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-[10.5px] text-[#a46a10] underline decoration-dotted"
              >
                {showAll ? '지휘실 일만' : '전체 할 일 보기'}
              </button>
            )}
          </div>

          <ul className="mt-1.5 space-y-1.5">
            {tasks.length === 0 && (
              <li className="rounded-2xl bg-white/60 px-3 py-3 text-center text-[11.5px] text-[#a48f7a] ring-1 ring-dashed ring-[#ecdcc1]">
                아직 할 일이 없어요. 아래에 하나 적어 볼까요?
              </li>
            )}
            {tasks.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                accent={room.accent}
                onToggle={() => void api.toggle(todo)}
                onSave={(patch) => void api.update(todo.id, patch)}
                onRemove={() => removeWithUndo(todo)}
              />
            ))}
          </ul>

          <AddTodoForm
            roomId={room.id}
            accent={room.accent}
            placeholder={`${room.name}에 할 일 추가`}
            onAdd={(input) => {
              void api.add({ room: room.id, ...input });
              notify('할 일을 추가했어요');
            }}
          />

          {room.id === 'hq' && showAll && (
            <section className="mt-4">
              <h3 className="text-[12.5px] font-semibold text-[#5b4632]">
                🗂 전체 남은 일 <span className="text-[10.5px] font-normal text-[#a48f7a]">{openTodos.length}개</span>
              </h3>
              <ul className="mt-1.5 space-y-1.5">
                {openTodos.length === 0 && (
                  <li className="rounded-2xl bg-white/60 px-3 py-3 text-center text-[11.5px] text-[#a48f7a] ring-1 ring-dashed ring-[#ecdcc1]">
                    남은 일이 하나도 없어요. 오늘은 다 끝났어요!
                  </li>
                )}
                {openTodos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    accent={ROOMS.find((item) => item.id === todo.room)?.accent ?? room.accent}
                    roomLabel={ROOMS.find((item) => item.id === todo.room)?.name}
                    onToggle={() => void api.toggle(todo)}
                    onSave={(patch) => void api.update(todo.id, patch)}
                    onRemove={() => removeWithUndo(todo)}
                  />
                ))}
              </ul>
            </section>
          )}

          {room.id === 'hq' && (
            <>
              <section className="mt-4">
                <h3 className="text-[12.5px] font-semibold text-[#5b4632]">🏠 방별 오늘 상황</h3>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {ROOMS.filter((item) => item.id !== 'hq').map((item) => {
                    const s = stats.get(item.id) ?? zeros;
                    const p = s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectRoom(item.id)}
                        className="rounded-2xl bg-white/85 p-2.5 text-left ring-1 ring-[#f0e2cc] transition hover:ring-[#eed7ae]"
                      >
                        <div className="flex items-center gap-1.5">
                          <img src={item.avatar} alt="" className="h-6 w-6 rounded-full object-contain" />
                          <span className="truncate text-[11.5px] font-semibold text-[#5b4632]">
                            {item.name}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#9a8672]">
                          <span>남은 일 {s.open}개</span>
                          <span>
                            {s.done}/{s.total}
                          </span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#f2e6d3]">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${p}%`, background: item.accent }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="mt-4">
                <h3 className="text-[12.5px] font-semibold text-[#5b4632]">
                  📝 붙여둔 메모 <span className="text-[10.5px] font-normal text-[#a48f7a]">{memos.length}장</span>
                </h3>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {memos.map((memo) => (
                    <div
                      key={memo.id}
                      className="group relative rounded-xl bg-[#fff8cd] px-2.5 py-2.5 text-[11px] leading-relaxed text-[#6b5a34] shadow-[0_6px_12px_-10px_rgba(120,90,20,0.7)] ring-1 ring-[#f6ecb4]"
                    >
                      <span className="absolute -top-1 left-3 h-2 w-6 rotate-[-4deg] rounded-[2px] bg-[#ffe9a8]/80" />
                      <p className="break-words pr-4">{memo.title}</p>
                      <button
                        type="button"
                        aria-label="메모 삭제"
                        onClick={() => removeWithUndo(memo)}
                        className="absolute right-1 top-1 rounded-full p-1 text-[#b9a980] opacity-0 transition group-hover:opacity-100 hover:text-[#c2553a]"
                      >
                        <TrashIcon className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {memos.length === 0 && (
                    <p className="col-span-2 rounded-xl bg-white/60 px-3 py-3 text-center text-[11px] text-[#a48f7a] ring-1 ring-dashed ring-[#ecdcc1]">
                      아직 붙여둔 메모가 없어요.
                    </p>
                  )}
                </div>
                <form
                  className="mt-2 flex items-center gap-1.5 rounded-2xl bg-[#fdf4e6]/80 p-2 ring-1 ring-[#f0e2cc]"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const text = memoText.trim();
                    if (!text) return;
                    void api.add({ room: 'hq', title: text, kind: 'memo' });
                    setMemoText('');
                    notify('메모를 붙여뒀어요');
                  }}
                >
                  <input
                    value={memoText}
                    onChange={(event) => setMemoText(event.target.value)}
                    maxLength={120}
                    placeholder="빠른 메모 — 지시·아이디어 한 줄"
                    className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-[12px] text-[#4a3826] outline-none placeholder:text-[#b8a48d]"
                  />
                  <button
                    type="submit"
                    disabled={!memoText.trim()}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f3d489] px-3 py-1.5 text-[11.5px] font-semibold text-[#7a5410] disabled:opacity-50"
                  >
                    <PlusIcon className="h-3 w-3" /> 붙이기
                  </button>
                </form>
              </section>
            </>
          )}

          <Checklist room={room} />

          <section className="mt-4">
            <h3 className="text-[12.5px] font-semibold text-[#5b4632]">🔗 바로 가기</h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {room.shortcuts.map((shortcut) => (
                <a
                  key={shortcut.href + shortcut.label}
                  href={shortcut.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ecdfc9] bg-white/85 px-3 py-1.5 text-[11.5px] text-[#6d5945] transition hover:border-[#e6cfa8] hover:bg-[#fff7ea]"
                >
                  <span aria-hidden="true">{shortcut.emoji}</span>
                  {shortcut.label}
                  <ArrowUpRightIcon className="h-2.5 w-2.5 text-[#a48f7a]" />
                </a>
              ))}
            </div>
          </section>

          <p className="mt-5 text-center text-[10px] text-[#b7a48e]">
            {api.mode === 'supabase'
              ? '고친 내용이 Supabase에 바로 저장돼요.'
              : '고친 내용은 이 기기에 바로 저장돼요.'}
          </p>
        </div>
      </div>
    </div>
  );
}
