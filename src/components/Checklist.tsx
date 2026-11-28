import { useChecklist } from '../hooks/useChecklist';
import type { RoomConfig } from '../lib/rooms';
import { CheckIcon } from './icons';

export function Checklist({ room }: { room: RoomConfig }) {
  const config = room.checklist;
  const items = config?.items ?? [];
  const { checked, toggle, reset } = useChecklist(room.id, items);

  if (!config) return null;
  const done = checked.filter(Boolean).length;

  return (
    <section className="mt-4">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[12.5px] font-semibold text-[#5b4632]">✅ {config.title}</h3>
        <span className="text-[10.5px] text-[#a48f7a]">
          {done}/{items.length}
        </span>
      </div>
      <ul className="mt-1.5 space-y-1 rounded-2xl bg-white/70 p-2 ring-1 ring-[#f0e2cc]">
        {items.map((item, index) => {
          const isDone = checked[index];
          return (
            <li key={item}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                onClick={() => toggle(index)}
                className="flex w-full items-center gap-2 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-[#fbf3e6]"
              >
                <span
                  className="grid h-[17px] w-[17px] shrink-0 place-items-center rounded-[6px] border-2"
                  style={{
                    borderColor: isDone ? room.accent : '#e2d0b2',
                    background: isDone ? room.accent : 'transparent',
                  }}
                >
                  {isDone && <CheckIcon className="h-2.5 w-2.5 text-white anim-pop" />}
                </span>
                <span
                  className={`text-[11.5px] leading-snug ${
                    isDone ? 'text-[#a89684] line-through' : 'text-[#5b4632]'
                  }`}
                >
                  {item}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-1 flex items-center justify-between px-1">
        <p className="text-[9.5px] text-[#b09b85]">{config.note}</p>
        {done > 0 && (
          <button
            type="button"
            onClick={reset}
            className="text-[9.5px] text-[#a48f7a] underline decoration-dotted"
          >
            초기화
          </button>
        )}
      </div>
    </section>
  );
}
