import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

/** 두 환경변수가 모두 있어야 실시간 DB 모드로 동작한다. */
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey, { auth: { persistSession: false } }) : null;

export const isSupabaseEnabled = supabase !== null;

/** 테이블 이름 (schema.sql 과 일치) */
export const TABLE_TODOS = 'secretary_todos';
export const TABLE_ROOMS = 'secretary_rooms';

/** 한 사람 계정 안에서 데이터를 나누는 키. Supabase 연동 시 .env 로 바꿀 수 있다. */
export const USER_KEY = import.meta.env.VITE_USER_KEY?.trim() || 'yeongjae';
