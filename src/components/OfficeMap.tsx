import { ROOMS } from '../lib/rooms';
import type { RoomId, RoomStat, StyleKey } from '../lib/types';
import { asset } from '../lib/assets';

interface Props {
  style: StyleKey;
  motion: boolean;
  stats: Map<RoomId, RoomStat>;
  onSelect: (room: RoomId) => void;
}

const images: Record<StyleKey, { src: string; alt: string }> = {
  basic: {
    src: asset('/images/office-basic.png'),
    alt: '따뜻한 나무 바닥의 아이소메트릭 비서실 — 지휘실·제작실·센터실·생활실·라운지',
  },
  clay: {
    src: asset('/images/office-clay.png'),
    alt: '클레이 질감으로 표현한 아이소메트릭 비서실 — 지휘실·제작실·센터실·생활실·라운지',
  },
};

export function OfficeMap({ style, motion, stats, onSelect }: Props) {
  return (
    <section className="card mt-3.5 overflow-hidden p-2 sm:p-2.5">
      <div className="relative overflow-hidden rounded-[20px] bg-[#fbf0dd]">
        <div className="relative aspect-[3/2] w-full">
          {(Object.keys(images) as StyleKey[]).map((key) => (
            <img
              key={key}
              src={images[key].src}
              alt={key === style ? images[key].alt : ''}
              aria-hidden={key !== style}
              draggable={false}
              className={[
                'absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-500',
                key === style ? 'opacity-100' : 'opacity-0',
              ].join(' ')}
            />
          ))}

          <div className="absolute inset-0">
            {ROOMS.map((room, index) => {
              const stat = stats.get(room.id) ?? { open: 0, done: 0, total: 0 };
              const point = style === 'clay' ? room.pinClay : room.pin;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onSelect(room.id)}
                  aria-label={`${room.name} — ${room.assistant}, 남은 일 ${stat.open}개`}
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#eda63a] focus-visible:ring-offset-2"
                  style={{ left: `${point.x}%`, top: `${point.y}%` }}
                >
                  <span className="flex flex-col items-center">
                    <span
                      className={[
                        'relative block rounded-full bg-white/95 p-[3px] shadow-[0_8px_16px_-8px_rgba(88,60,24,0.6)] ring-1 ring-white/90 transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95',
                        motion ? 'anim-bob' : '',
                      ].join(' ')}
                      style={motion ? { animationDelay: `${index * 0.42}s` } : undefined}
                    >
                      <img
                        src={room.avatar}
                        alt=""
                        draggable={false}
                        className="h-9 w-9 select-none rounded-full object-contain sm:h-12 sm:w-12"
                      />
                      {stat.open > 0 && (
                        <span className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#eda63a] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white sm:h-[19px] sm:min-w-[19px] sm:text-[11px]">
                          {stat.open}
                        </span>
                      )}
                    </span>
                    <span className="mt-1 whitespace-nowrap rounded-full bg-white/92 px-1.5 py-[2.5px] text-[9.5px] font-semibold text-[#5d4530] shadow-[0_2px_5px_-2px_rgba(90,63,30,0.45)] ring-1 ring-white/80 backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-[11px]">
                      {room.short}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mx-auto mt-2 max-w-[330px] px-2 pb-0.5 text-center text-[11px] leading-relaxed text-[#9c8671]">
        💡 방 안의 비서를 눌러 보세요.
        <br />
        그 방의 한마디와 바로 가기가 열려요.
      </p>
    </section>
  );
}
