const pad = (n: number) => String(n).padStart(2, '0');

/** 로컬 시간대 기준 'YYYY-MM-DD' */
export function isoDay(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return isoDay(0);
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function koreanToday(): string {
  const d = new Date();
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`;
}

export function clockText(date: Date | null): string {
  if (!date) return '—';
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export interface DueLabel {
  text: string;
  tone: 'soon' | 'today' | 'over' | 'normal';
}

/** 'YYYY-MM-DD' → '오늘' / '내일' / 'D-3' / '3일 지남' */
export function dueLabel(due: string | null): DueLabel | null {
  if (!due) return null;
  const [y, m, d] = due.split('-').map(Number);
  if (!y || !m || !d) return null;
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((target.getTime() - base.getTime()) / 86_400_000);
  if (diff === 0) return { text: '오늘', tone: 'today' };
  if (diff === 1) return { text: '내일', tone: 'soon' };
  if (diff > 1) return { text: `D-${diff}`, tone: diff <= 2 ? 'soon' : 'normal' };
  return { text: `${Math.abs(diff)}일 지남`, tone: 'over' };
}
