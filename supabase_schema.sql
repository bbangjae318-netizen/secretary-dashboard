-- ============================================================
-- 또굽네치킨 비서실 · Supabase 스키마
-- Supabase 대시보드 > SQL Editor 에 이 파일을 그대로 붙여 실행하세요.
-- 실행 후 Vercel(또는 .env.local)에 VITE_SUPABASE_URL /
-- VITE_SUPABASE_ANON_KEY 를 넣으면 대시보드가 자동으로 실시간 모드로 바뀝니다.
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1) 방(비서) 목록
--    화면의 방 구성은 앱 코드(src/lib/rooms.ts)가 기준이고,
--    이 테이블은 나중에 방 정보를 DB에서 바꾸고 싶을 때 쓰는 자리입니다.
-- ------------------------------------------------------------
create table if not exists public.secretary_rooms (
  id          text primary key,
  name        text not null,
  emoji       text default '🏠',
  assistant   text,
  role        text,
  accent      text default '#eda63a',
  sort        int  not null default 0,
  created_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2) 할 일 / 메모
-- ------------------------------------------------------------
create table if not exists public.secretary_todos (
  id          uuid primary key default gen_random_uuid(),
  user_key    text not null default 'yeongjae',
  room        text not null references public.secretary_rooms (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  kind        text not null default 'todo' check (kind in ('todo', 'memo')),
  done        boolean not null default false,
  due_date    date,
  link_url    text,
  sort        double precision not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists secretary_todos_user_room_idx
  on public.secretary_todos (user_key, room, sort);

create index if not exists secretary_todos_open_idx
  on public.secretary_todos (user_key) where done = false;

-- updated_at 자동 갱신
create or replace function public.secretary_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists secretary_todos_touch on public.secretary_todos;
create trigger secretary_todos_touch
  before update on public.secretary_todos
  for each row execute function public.secretary_touch_updated_at();

-- ------------------------------------------------------------
-- 3) 실시간 동기화(pg 변경 알림) 등록
--    이미 등록돼 있으면 조용히 넘어갑니다.
-- ------------------------------------------------------------
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'secretary_todos'
  ) then
    alter publication supabase_realtime add table public.secretary_todos;
  end if;
end;
$$;

-- ------------------------------------------------------------
-- 4) 접근 권한 (RLS)
--    지금은 "혼자 쓰는 비서실" 전제라 anon 키로 읽기/쓰기를 모두 허용합니다.
--    이 프로젝트를 다른 사람과 같이 쓰려면 Supabase Auth를 켜고
--    아래 정책을 지운 뒤  auth.uid() = user_id  형태의 정책으로 바꾸세요.
-- ------------------------------------------------------------
alter table public.secretary_rooms enable row level security;
alter table public.secretary_todos enable row level security;

drop policy if exists "비서실 방 읽기" on public.secretary_rooms;
create policy "비서실 방 읽기"
  on public.secretary_rooms for select to anon, authenticated using (true);

drop policy if exists "비서실 할일 전체 접근" on public.secretary_todos;
create policy "비서실 할일 전체 접근"
  on public.secretary_todos for all to anon, authenticated
  using (true) with check (true);

-- RLS 정책만으로는 REST 접근이 안 된다(42501 permission denied).
-- 프로젝트에 기본 권한(ALTER DEFAULT PRIVILEGES)이 걸려 있지 않으면 아래 GRANT가 필요하다.
-- 2026-11-28 실제로 이 부분이 빠져 anon 키로 조회가 401로 막혔던 적이 있어 명시해 둔다.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.secretary_todos to anon, authenticated;
grant select, insert, update, delete on public.secretary_rooms to anon, authenticated;

-- ------------------------------------------------------------
-- 5) 방 5개 + 비서 정보 시드
-- ------------------------------------------------------------
insert into public.secretary_rooms (id, name, emoji, assistant, role, accent, sort)
values
  ('hq',       '지휘실',        '👑', '또굽네치킨', '총괄 비서',     '#e39c2b', 10),
  ('studio',   '유튜브 제작실', '🎬', '곰 감독',    '영상 제작 비서', '#dd7a5d', 20),
  ('clinic',   '굿데이 센터실', '🏥', '토리',       '센터 비서',     '#5c9e7d', 30),
  ('shopping', '생활·쿠팡실',   '🛒', '몽이',       '생활 비서',     '#6f9bc4', 40),
  ('lounge',   '라운지',        '☕', '라떼',       '라운지 비서',   '#a98bb5', 50)
on conflict (id) do update
  set name = excluded.name,
      emoji = excluded.emoji,
      assistant = excluded.assistant,
      role = excluded.role,
      accent = excluded.accent,
      sort = excluded.sort;

-- ------------------------------------------------------------
-- 6) (선택) 예시 할 일 — 필요 없으면 이 블록은 지우세요.
-- ------------------------------------------------------------
insert into public.secretary_todos (user_key, room, title, kind, done, due_date, sort)
select 'yeongjae', room, title, kind, done, due_date, sort
from (values
  ('hq',       '아침 8시 브리핑 확인',                       'todo', true,  null::date,                  10),
  ('hq',       '이번 주 쇼츠 2편 조회수 점검',               'todo', false, (current_date + 1)::date,   20),
  ('hq',       '다음 촬영 소재 3개 미리 뽑아두기',           'todo', false, (current_date + 2)::date,   30),
  ('hq',       '굿데이 새 리플렛 인쇄 전에 문구 확인',        'memo', false, null,                      40),
  ('studio',   '굿데이 방문재활 — 저녁 쇼츠 렌더링 후 업로드','todo', false, current_date,              50),
  ('studio',   '신사장의 팩트체크 — 롱폼 설명란 정리',        'todo', false, (current_date + 1)::date,   60),
  ('studio',   '쇼츠 썸네일 문구 3안 비교해서 고르기',        'todo', false, null,                      70),
  ('clinic',   '크몽 뇌졸중 가이드 전자책 심사 결과 확인',    'todo', false, current_date,              80),
  ('clinic',   '방문재활 상담 문의 3건 회신',                'todo', false, current_date,              90),
  ('shopping', '쿠팡 리뷰 대기 건 정리 (마감 임박)',          'todo', false, (current_date + 1)::date, 100),
  ('shopping', '체험단 초대 알림 확인',                      'todo', false, current_date,             110),
  ('lounge',   '주말에 아이랑 갈 안양 나들이 후보 3곳 고르기','todo', false, (current_date + 2)::date, 120)
) as seed(room, title, kind, done, due_date, sort)
where not exists (
  select 1 from public.secretary_todos where user_key = 'yeongjae'
);

-- ------------------------------------------------------------
-- 7) 확인용
-- ------------------------------------------------------------
-- select room, count(*) filter (where not done and kind = 'todo') as open
-- from public.secretary_todos where user_key = 'yeongjae' group by room;
