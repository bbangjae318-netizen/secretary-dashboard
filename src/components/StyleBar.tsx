import type { StyleKey } from '../lib/types';

interface Props {
  style: StyleKey;
  onStyle: (style: StyleKey) => void;
  motion: boolean;
  onMotion: (on: boolean) => void;
}

const styles: Array<{ key: StyleKey; label: string; emoji: string }> = [
  { key: 'basic', label: '기본', emoji: '🎨' },
  { key: 'clay', label: '클레이', emoji: '🧸' },
];

export function StyleBar({ style, onStyle, motion, onMotion }: Props) {
  return (
    <div className="mt-3 flex items-center justify-between gap-2">
      <div
        role="group"
        aria-label="방 스타일 선택"
        className="flex flex-1 rounded-full bg-[#f2e3cb] p-1 shadow-[inset_0_1px_3px_rgba(120,86,40,0.14)]"
      >
        {styles.map((item) => {
          const active = style === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => onStyle(item.key)}
              className={[
                'flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] transition-all duration-200',
                active
                  ? 'bg-[#fffdf7] font-semibold text-[#8a5a12] shadow-[0_3px_8px_-3px_rgba(120,86,40,0.45)]'
                  : 'text-[#8b745c] hover:text-[#6d5945]',
              ].join(' ')}
            >
              <span aria-hidden="true">{item.emoji}</span>
              {item.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        aria-pressed={motion}
        onClick={() => onMotion(!motion)}
        className={[
          'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[12px] transition-all',
          motion
            ? 'border-[#f3dfba] bg-[#fffaf0] text-[#a46a10] shadow-sm'
            : 'border-[#e9dcc8] bg-[#f7efe2] text-[#a48f7a]',
        ].join(' ')}
      >
        <span aria-hidden="true" className={motion ? 'anim-pulse' : ''}>
          ✨
        </span>
        움직임 {motion ? 'ON' : 'OFF'}
      </button>
    </div>
  );
}
