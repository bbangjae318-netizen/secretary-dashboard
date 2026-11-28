interface Props {
  running: number;
  online: number;
  openCount: number;
  doneCount: number;
  onOpenToday: () => void;
}

export function BadgeRow({ running, online, openCount, doneCount, onOpenToday }: Props) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className="chip border border-white bg-white/80 text-[#4f7a4a] shadow-[0_2px_6px_-3px_rgba(80,110,60,0.5)]">
        <span className="relative flex h-2 w-2 items-center justify-center">
          <span className="absolute inline-flex h-2 w-2 rounded-full bg-[#67bd6c] opacity-70 anim-pulse" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3f9c47]" />
        </span>
        {running}개 방 가동
      </span>

      <span className="chip border border-white bg-white/80 text-[#4a6c8f] shadow-[0_2px_6px_-3px_rgba(60,90,130,0.45)]">
        <span aria-hidden="true">👥</span> ON {online}명
      </span>

      <button
        type="button"
        onClick={onOpenToday}
        className="chip border border-[#f4dfb9] bg-[#fff7e8] text-[#a46a10] shadow-[0_2px_6px_-3px_rgba(160,110,20,0.4)] transition hover:bg-[#fdf0d6]"
      >
        <span aria-hidden="true">📁</span> 오늘 할 일 {openCount}
        {doneCount > 0 && <span className="text-[10px] opacity-70">· 완료 {doneCount}</span>}
      </button>
    </div>
  );
}
