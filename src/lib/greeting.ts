import { ROOMS } from './rooms';
import type { RoomId, RoomStat } from './types';

const empty: RoomStat = { open: 0, done: 0, total: 0 };

/** 방마다 오늘 상황에 맞는 "비서 한마디" */
export function roomGreeting(
  roomId: RoomId,
  stat: RoomStat,
  byRoom: Map<RoomId, RoomStat>,
): string {
  const { open } = stat;

  if (roomId === 'hq') {
    let busiest = { name: '', open: 0 };
    ROOMS.filter((room) => room.id !== 'hq').forEach((room) => {
      const s = byRoom.get(room.id) ?? empty;
      if (s.open > busiest.open) busiest = { name: room.name, open: s.open };
    });
    if (open === 0) return '다섯 방이 모두 조용해요. 오늘은 일찍 들어가 쉬세요, 원장님.';
    if (busiest.open === 0) return `남은 일 ${open}개예요. 제가 순서대로 정리해 둘게요.`;
    return `${busiest.name}이 제일 바빠요. 남은 일 ${open}개, 제가 순서대로 챙길게요.`;
  }

  if (roomId === 'studio') {
    if (open === 0) return '오늘 영상은 다 끝났어요. 내일 소재만 미리 골라둘게요.';
    if (open <= 2) return '렌더링만 남았어요! 업로드 전 체크리스트 한 번만 같이 볼까요?';
    return `쇼츠·롱폼이 ${open}개 쌓여 있어요. 하나씩 지워가요, 제가 옆에 있을게요.`;
  }

  if (roomId === 'clinic') {
    if (open === 0) return '센터 일은 정리됐어요. 상담 문의는 제가 계속 지켜볼게요.';
    return `센터 일 ${open}개 남았어요. 전자책 심사 결과부터 확인해 볼까요?`;
  }

  if (roomId === 'shopping') {
    if (open === 0) return '장바구니 비었어요. 오늘은 손 털고 쉬어요!';
    return `리뷰·체험단 ${open}건 챙길게요. 마감 임박한 것부터 볼게요.`;
  }

  if (open === 0) return '커피 한 잔 하면서 쉬어요. 저는 창가에서 기다릴게요.';
  return '주말 나들이 후보 정리해 뒀어요. 같이 골라 봐요, 원장님.';
}
