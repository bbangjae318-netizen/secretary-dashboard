import { koreanToday } from '../lib/date';

export function HeaderCard({ openCount }: { openCount: number }) {
  return (
    <section className="card relative overflow-hidden px-5 py-5 sm:px-6">
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full opacity-60 blur-2xl"
        style={{ background: 'radial-gradient(circle, #ffdca4 0%, rgba(255,220,164,0) 70%)' }}
      />
      <div className="relative flex items-center justify-between gap-3">
        <span className="chip bg-[#fbe5bd] font-semibold text-[#8a5a12]">
          <span aria-hidden="true">👑</span> 영재님 비서실 본부
        </span>
        <span className="shrink-0 text-[11px] tracking-tight text-[#a48f7a]">{koreanToday()}</span>
      </div>

      <h1 className="relative mt-3 text-balance font-display text-[23px] leading-[1.42] tracking-[-0.01em] text-[#4a3826] sm:text-[29px]">
        원장님, 비서 5명이 대기 중이에요
      </h1>
      <p className="relative mt-1.5 text-[13px] leading-relaxed text-[#7b6551] sm:text-[13.5px]">
        방을 눌러 들어가 보세요. 방마다 비서들이 일하고 있어요.
      </p>

      <div className="relative mt-3.5 flex items-center gap-2 rounded-2xl bg-[#fdf3e4] px-3 py-2">
        <span className="text-[15px]" aria-hidden="true">
          🍗
        </span>
        <p className="text-[11.5px] leading-snug text-[#8b745c]">
          {openCount > 0 ? (
            <>
              오늘 챙길 일 <b className="text-[#c07e14]">{openCount}개</b> · 제가 옆에서 같이 볼게요.
            </>
          ) : (
            <>오늘 할 일을 모두 마쳤어요. 잠깐 숨 고르세요!</>
          )}
        </p>
      </div>
    </section>
  );
}
