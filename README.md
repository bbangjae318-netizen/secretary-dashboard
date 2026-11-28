# 🏢 또굽네치킨 비서실 — 영재님 전용 대시보드

영재님(굿데이 방문재활운동센터 원장)을 위해 만든 **개인용 비서실 웹 대시보드**입니다.
따뜻한 아이소메트릭 오피스 그림 위에 5명의 비서(또굽네치킨·곰 감독·토리·몽이·라떼)가 앉아 있고,
방을 누르면 그 방의 할 일·메모·바로 가기가 열립니다.

- 스택: **Vite + React + TypeScript + Tailwind CSS v4 + @supabase/supabase-js**
- 지금은 **로컬 저장 모드**로 바로 동작하고, Supabase 환경변수를 넣으면 앱 코드를 고치지 않고 **실시간 DB 동기화 모드**로 바뀝니다.
- 모바일 퍼스트 + PWA(홈 화면에 추가하면 앱처럼 열림)

---

## 1. 바로 실행하기

```bash
cd dashboard
npm install
npm run dev        # http://localhost:5178
npm run build      # 타입 검사 + 프로덕션 빌드 (dist/)
npm run preview    # 빌드 결과 미리보기 (http://localhost:5179)
```

> 이 작업 공간에는 Node.js가 기본 설치되어 있지 않아 `~/.local/node`에 LTS(v26.13.1)를 설치해 빌드했습니다.
> 개발 PC에서는 일반적인 Node 20+ 이면 됩니다.

### 잠금 PIN

- 첫 화면은 **PIN 4자리** 잠금 화면입니다. **초기 PIN: `2580`**
- 바꾸려면 `.env.local`에 `VITE_APP_PIN=1234` 처럼 넣고 다시 빌드하세요.
- 로그아웃은 대시보드 맨 아래 `🔒 로그아웃` 버튼입니다.
- 지금 PIN은 **프로토타입용 화면 잠금**입니다. 실제 개인정보 보호가 필요하면 Supabase Auth(이메일 OTP 등)로 바꾸는 것을 권합니다.

---

## 2. 5개 방 구성

| 방 | 비서 | 하는 일 |
| --- | --- | --- |
| 👑 지휘실 | 또굽네치킨 (총괄) | 전체 진행률, 방별 요약, 전체 할 일, 빠른 메모/지시 |
| 🎬 유튜브 제작실 | 곰 감독 | 굿데이·신사장 쇼츠/롱폼 할 일, 업로드 전 체크리스트, 유튜브 스튜디오 바로가기 |
| 🏥 굿데이 센터실 | 토리 | 방문재활 상담·홍보물, 크몽 '뇌졸중 가이드' 심사 체크 |
| 🛒 생활·쿠팡실 | 몽이 | 쿠팡 리뷰·체험단, 장보기·집안 메모 |
| ☕ 라운지 | 라떼 | 주말 아이 나들이, 가족·개인 메모 |

방마다 "비서 한마디"는 그 방의 남은 일 개수에 따라 바뀝니다.

---

## 3. 화면 기능

- 상단 헤더: `👑 영재님 비서실 본부` · `원장님, 비서 5명이 대기 중이에요` · 오늘 날짜
- 스타일 토글: **🎨 기본 / 🧸 클레이** — 일러스트가 부드럽게 바뀝니다(핀 위치도 스타일별로 따로 보정)
- **✨ 움직임 ON/OFF** — 비서 캐릭터의 둥실둥실 움직임을 끕니다(기기 설정에서 '동작 줄이기'를 켜면 자동으로 꺼짐)
- 상태 뱃지: `🟢 5개 방 가동` · `👥 ON 5명` · `📁 오늘 할 일 N` (실제 데이터 기준, 뱃지를 누르면 지휘실이 열림)
- 중앙 아이소메트릭 맵: 방별 비서 아이콘 + 남은 일 배지 + 방 이름. 누르면 방 패널이 열립니다.
- 방 패널(모바일은 아래에서 올라오는 시트, 데스크톱은 가운데 모달)
  - 비서 한마디, 오늘 진행률, 할 일 추가/완료/수정(제목·날짜·링크)/삭제(되돌리기)
  - 지휘실: 방별 상황 카드, 전체 할 일 보기, 스티커 메모
  - 유튜브 제작실·센터실: 체크리스트(이 기기에 저장)
  - 바로 가기 버튼(유튜브 스튜디오, 쿠팡, 크몽, 지도 등)
- 하단 `🔄 실시간 DB 동기화` 카드: 현재 모드 표시, 새로고침, 로그아웃, DB 연결 방법 안내
- 토스트 알림 + 삭제 되돌리기

---

## 4. Supabase 연결 (실시간 DB)

1. Supabase에서 새 프로젝트를 만듭니다.
2. **SQL Editor**에서 [`supabase_schema.sql`](./supabase_schema.sql)을 그대로 실행합니다.
   - 테이블 `secretary_rooms`, `secretary_todos` + 인덱스 + `updated_at` 트리거 + Realtime 등록 + RLS + 방 5개/예시 할 일 시드
3. 프로젝트 **Settings → API**에서 URL과 anon key를 복사합니다.
4. `.env.local` 파일을 만들고 채웁니다(또는 Vercel 환경변수).

```dotenv
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_APP_PIN=2580
VITE_USER_KEY=yeongjae   # 한 프로젝트를 여러 사람이 쓸 때 구분 키
```

5. 다시 빌드/배포하면 하단 카드가 `Supabase 실시간 동기화`로 바뀌고,
   추가·완료·수정·삭제가 DB에 저장되며 다른 기기(태블릿 등)에도 실시간 반영됩니다.

> ⚠️ 스키마의 RLS 정책은 "혼자 쓰는 비서실" 전제로 anon 키에 전체 접근을 허용합니다.
> 다른 사람과 같이 쓰려면 Supabase Auth를 켜고 `auth.uid()` 기반 정책으로 바꾸세요.

---

## 5. Vercel 배포

```bash
# Vercel CLI
cd dashboard
vercel            # 프로젝트 연결
vercel --prod     # 배포
```

- Framework preset: **Vite**, Build Command `npm run build`, Output Directory `dist`
- 환경변수는 Vercel → Settings → Environment Variables 에 위 4개를 넣습니다.
- `public/manifest.webmanifest`, `public/sw.js`가 함께 배포되어 PWA로 설치할 수 있습니다.

### 안드로이드 폰 홈 화면에 추가

Chrome에서 배포 주소를 연 뒤 **⋮ → 홈 화면에 추가**.
`또굽네치킨 비서실` 아이콘으로 열리고, 주소창 없이 앱처럼 뜹니다(PIN 화면부터 시작).

---

## 6. 폴더 구조

```
dashboard/
├─ index.html                  # PWA 메타태그·폰트
├─ public/
│  ├─ images/
│  │  ├─ office-basic.png      # 🎨 기본 스타일 아이소메트릭 오피스 (1536×1024)
│  │  ├─ office-clay.png       # 🧸 클레이 스타일 (같은 배치, 1536×1024)
│  │  ├─ char-chicken.png      # 또굽네치킨 (지휘실)
│  │  ├─ char-bear.png         # 곰 감독 (유튜브 제작실)
│  │  ├─ char-rabbit.png       # 토리 (굿데이 센터실)
│  │  ├─ char-puppy.png        # 몽이 (생활·쿠팡실)
│  │  └─ char-cat.png          # 라떼 (라운지)
│  ├─ icons/                   # PWA 아이콘 180/192/512(+maskable)
│  ├─ manifest.webmanifest
│  └─ sw.js                    # 오프라인용 서비스 워커(프로덕션에서만 등록)
├─ src/
│  ├─ App.tsx                  # 화면 조립 · 잠금 · 토스트
│  ├─ index.css                # Tailwind v4 테마 · 애니메이션
│  ├─ components/              # 헤더, 스타일 토글, 뱃지, 맵, 방 시트, 할 일, 동기화 카드, 잠금 화면
│  ├─ hooks/                   # useTodos(CRUD) · useChecklist
│  └─ lib/                     # rooms(방 설정) · repo(로컬/Supabase) · supabase · seed · greeting · date
├─ supabase_schema.sql
├─ .env.example
└─ README.md
```

### 방 위치·이름 바꾸기

`src/lib/rooms.ts` 한 파일만 고치면 됩니다.
- `pin` / `pinClay`: 맵 위 캐릭터 위치(%) — 일러스트별로 따로 보정
- `name` / `short`: 방 패널 제목 / 맵 라벨
- `assistant` / `role`: 비서 이름·역할
- `shortcuts`, `checklist`: 바로 가기와 체크리스트

---

## 7. 지금 상태 / 다음 단계

- ✅ `npm run build` 통과(타입 검사 포함), 모바일(390×844)·데스크톱(1180×900) 렌더 확인
- ✅ 로컬 저장 모드로 추가·완료·수정·삭제·되돌리기·메모·스타일/움직임 토글 동작 확인
- ⏳ Supabase 실시간 연동은 키가 없어 코드 경로만 준비된 상태입니다. 키를 넣고 스키마를 실행한 뒤 실제 동기화를 한 번 확인해 주세요.
- ⏳ Vercel 배포는 계정 권한이 필요해 하지 않았습니다(`vercel --prod` 한 줄이면 배포됩니다).
