import type { NewTodo } from './types';
import { isoDay } from './date';

const seedRows: Array<
  Pick<NewTodo, 'room' | 'title' | 'kind' | 'due' | 'link'> & { done?: boolean }
> = [
  // 👑 지휘실
  { room: 'hq', title: '아침 8시 브리핑 확인', done: true },
  { room: 'hq', title: '이번 주 쇼츠 2편 조회수 점검', due: isoDay(1) },
  { room: 'hq', title: '다음 촬영 소재 3개 미리 뽑아두기', due: isoDay(2) },
  {
    room: 'hq',
    kind: 'memo',
    title: '굿데이 새 리플렛 인쇄 전에 문구 한 번 더 확인하기',
  },
  {
    room: 'hq',
    kind: 'memo',
    title: '12월 방문재활 프로그램 공지 문구 초안 떠올려두기',
  },

  // 🎬 유튜브 제작실
  {
    room: 'studio',
    title: '굿데이 방문재활 — 저녁 쇼츠 렌더링 후 업로드',
    due: isoDay(0),
    link: 'https://studio.youtube.com',
  },
  {
    room: 'studio',
    title: '신사장의 팩트체크 — 롱폼 설명란·고정댓글 정리',
    due: isoDay(1),
    link: 'https://www.youtube.com',
  },
  { room: 'studio', title: '쇼츠 썸네일 문구 3안 비교해서 고르기' },
  { room: 'studio', title: '지난 쇼츠 자막 오타 다시 보기', done: true },

  // 🏥 굿데이 센터실
  {
    room: 'clinic',
    title: "크몽 '뇌졸중 가이드' 전자책 심사 결과 확인",
    due: isoDay(0),
    link: 'https://www.kmong.com',
  },
  { room: 'clinic', title: '방문재활 상담 문의 3건 회신', due: isoDay(0) },
  { room: 'clinic', title: '11월 센터 홍보물 실적 정리', due: isoDay(3) },
  { room: 'clinic', title: '겨울철 낙상 예방 안내문 배포', done: true },

  // 🛒 생활·쿠팡실
  {
    room: 'shopping',
    title: '쿠팡 리뷰 대기 건 정리 (체험단 마감 임박)',
    due: isoDay(1),
    link: 'https://www.coupang.com',
  },
  { room: 'shopping', title: '체험단 초대 알림 확인', due: isoDay(0) },
  { room: 'shopping', title: '주말 장보기 — 아이 간식·세제·전구', due: isoDay(2) },
  { room: 'shopping', title: '현관 센서등 전구 교체' },

  // ☕ 라운지
  { room: 'lounge', title: '주말에 아이랑 갈 안양 나들이 후보 3곳 고르기', due: isoDay(2) },
  { room: 'lounge', title: '이번 주 가족 사진 한 장 남기기' },
  { room: 'lounge', title: '수면 기록 돌아보고 잘 자는 시간 찾기' },
];

/** 첫 실행 때 쓰는 예시 데이터 */
export function seedTodos() {
  return seedRows.map((row, index) => ({
    room: row.room,
    title: row.title,
    kind: row.kind ?? 'todo',
    done: row.done ?? false,
    due: row.due ?? null,
    link: row.link ?? null,
    sort: index * 10,
  }));
}
