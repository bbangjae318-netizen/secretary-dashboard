import type { RoomId } from './types';
import { asset } from './assets';

export interface Shortcut {
  label: string;
  href: string;
  emoji: string;
}

export interface RoomConfig {
  id: RoomId;
  name: string;
  short: string;
  emoji: string;
  assistant: string;
  role: string;
  /** 포인트 색 */
  accent: string;
  /** 아주 옅은 배경색 */
  tint: string;
  avatar: string;
  /** 기본(따뜻한 3D) 일러스트 위 핀 위치 — % */
  pin: { x: number; y: number };
  /** 클레이 일러스트 위 핀 위치 — % */
  pinClay: { x: number; y: number };
  shortcuts: Shortcut[];
  checklist?: { title: string; items: string[]; note?: string };
}

export const ROOMS: RoomConfig[] = [
  {
    id: 'hq',
    name: '지휘실',
    short: '지휘실',
    emoji: '👑',
    assistant: '또굽네치킨',
    role: '총괄 비서',
    accent: '#e39c2b',
    tint: '#fdf0d6',
    avatar: asset('/images/char-chicken.png'),
    pin: { x: 29.5, y: 37 },
    pinClay: { x: 29.5, y: 38.5 },
    shortcuts: [
      { label: '유튜브 스튜디오', href: 'https://studio.youtube.com', emoji: '🎬' },
      { label: '쿠팡', href: 'https://www.coupang.com', emoji: '🛒' },
      { label: '크몽', href: 'https://www.kmong.com', emoji: '📚' },
      { label: '오늘 날씨', href: 'https://www.weather.go.kr', emoji: '🌤' },
    ],
  },
  {
    id: 'studio',
    name: '유튜브 제작실',
    short: '제작실',
    emoji: '🎬',
    assistant: '곰 감독',
    role: '영상 제작 비서',
    accent: '#dd7a5d',
    tint: '#fce9e1',
    avatar: asset('/images/char-bear.png'),
    pin: { x: 72, y: 37.5 },
    pinClay: { x: 72, y: 39 },
    shortcuts: [
      { label: '유튜브 스튜디오', href: 'https://studio.youtube.com', emoji: '🎬' },
      { label: '굿데이 채널', href: 'https://www.youtube.com/@gooddayrehab', emoji: '🏥' },
      { label: '신사장 채널', href: 'https://www.youtube.com/@shinsajang', emoji: '🔎' },
      { label: '썸네일 도구', href: 'https://www.canva.com', emoji: '🖼' },
    ],
    checklist: {
      title: '업로드 전 체크리스트',
      note: '체크 상태는 이 기기에 저장돼요.',
      items: [
        '제목·해시태그에 채널 키워드 넣기',
        '썸네일 글자 크기 확인 (폰에서 보기)',
        '자막 오타·자막 싱크 확인',
        '엔딩에 센터 홍보 3초 넣기',
        '저작권 BGM·이미지 출처 확인',
      ],
    },
  },
  {
    id: 'clinic',
    name: '굿데이 센터실',
    short: '센터실',
    emoji: '🏥',
    assistant: '토리',
    role: '센터 비서',
    accent: '#5c9e7d',
    tint: '#e7f4ec',
    avatar: asset('/images/char-rabbit.png'),
    pin: { x: 21.5, y: 71 },
    pinClay: { x: 21, y: 72 },
    shortcuts: [
      { label: '크몽 전자책', href: 'https://www.kmong.com', emoji: '📚' },
      { label: '네이버 블로그', href: 'https://blog.naver.com', emoji: '📝' },
      { label: '센터 지도', href: 'https://map.naver.com', emoji: '📍' },
    ],
    checklist: {
      title: '뇌졸중 가이드 전자책 심사 체크',
      note: '체크 상태는 이 기기에 저장돼요.',
      items: [
        '원고 최종 교정 (오탈자·용어 통일)',
        '표지·미리보기 3장 다시 보기',
        '가격·카테고리 설정 확인',
        '판매 문구에 금기의료표현 없는지 확인',
        '심사 반려 시 수정 포인트 메모',
      ],
    },
  },
  {
    id: 'shopping',
    name: '생활·쿠팡실',
    short: '생활실',
    emoji: '🛒',
    assistant: '몽이',
    role: '생활 비서',
    accent: '#6f9bc4',
    tint: '#e9f1f9',
    avatar: asset('/images/char-puppy.png'),
    pin: { x: 80.5, y: 63 },
    pinClay: { x: 80.5, y: 64.5 },
    shortcuts: [
      { label: '쿠팡', href: 'https://www.coupang.com', emoji: '🛒' },
      { label: '쿠팡 리뷰', href: 'https://www.coupang.com/vp/myreviews', emoji: '✍️' },
      { label: '장보기 메모', href: 'https://keep.google.com', emoji: '🧺' },
    ],
  },
  {
    id: 'lounge',
    name: '라운지',
    short: '라운지',
    emoji: '☕',
    assistant: '라떼',
    role: '라운지 비서',
    accent: '#a98bb5',
    tint: '#f2ebf7',
    avatar: asset('/images/char-cat.png'),
    pin: { x: 52, y: 71 },
    pinClay: { x: 52, y: 72 },
    shortcuts: [
      { label: '안양 나들이', href: 'https://map.naver.com', emoji: '🧺' },
      { label: '주말 날씨', href: 'https://www.weather.go.kr', emoji: '🌤' },
      { label: '가족 사진', href: 'https://photos.google.com', emoji: '📷' },
    ],
  },
];

export const roomById = (id: RoomId): RoomConfig =>
  ROOMS.find((room) => room.id === id) ?? ROOMS[0];
