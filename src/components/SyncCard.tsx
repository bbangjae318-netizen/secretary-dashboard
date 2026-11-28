import { clockText } from '../lib/date';
import type { RepoMode } from '../lib/repo';
import { LockIcon, RefreshIcon } from './icons';

interface Props {
  mode: RepoMode;
  syncing: boolean;
  lastSync: Date | null;
  hasTodos: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  onSeed: () => void;
}

export function SyncCard({ mode, syncing, lastSync, hasTodos, onRefresh, onLogout, onSeed }: Props) {
  const live = mode === 'supabase';
  return (
    <section className="mt-3.5 rounded-[26px] border border-dashed border-[#e6d0ae] bg-[#fffaf0]/75 px-4 py-4 sm:px-5">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 text-[16px]" aria-hidden="true">
          🔄
        </span>
        <div className="min-w-0">
          <h2 className="text-[13.5px] font-semibold text-[#5b4632]">실시간 DB 동기화</h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#8b745c]">
            {live ? (
              <>
                여기서 추가·완료·수정·삭제한 내용이 Supabase DB에 바로 저장되고, 다른 기기에서도
                같은 내용을 볼 수 있어요.
              </>
            ) : (
              <>
                지금은 <b className="text-[#a46a10]">로컬 저장 모드</b>예요. 이 폰에 안전하게
                저장되고, Supabase 환경변수를 넣으면 자동으로 실시간 DB로 바뀝니다.
              </>
            )}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={syncing}
          className="soft-btn disabled:opacity-60"
        >
          <RefreshIcon className={`h-3.5 w-3.5 ${syncing ? 'anim-spin' : ''}`} />
          {syncing ? '동기화 중…' : '새로고침'}
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#8d4a35] px-3 py-2.5 text-[12.5px] font-semibold text-[#fff5e8] shadow-[0_10px_18px_-14px_rgba(90,40,20,0.9)] transition hover:bg-[#7d3f2c] active:scale-[0.99]"
        >
          <LockIcon className="h-3.5 w-3.5" />
          로그아웃
        </button>
      </div>

      <div className="mt-3 flex items-start gap-1.5 text-[10.5px] text-[#a48f7a]">
        <span
          className={[
            'mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full',
            live ? 'bg-emerald-500' : 'bg-[#d8b982]',
            live ? 'anim-pulse' : '',
          ].join(' ')}
        />
        <div className="min-w-0 leading-relaxed">
          <p>또굽네치킨 비서실 · {live ? 'Supabase 실시간 동기화' : '로컬 저장 모드 · DB 연결 대기'}</p>
          <p className="text-[#bfab94]">
            마지막 동기화 {lastSync ? clockText(lastSync) : '대기 중'}
          </p>
        </div>
      </div>

      {!live && (
        <details className="group mt-2.5 rounded-2xl bg-[#fdf4e6] px-3 py-2 text-[11px] text-[#8b745c]">
          <summary className="cursor-pointer list-none font-semibold text-[#a46a10] marker:hidden">
            DB 연결 방법 보기 <span className="text-[10px] opacity-70">(Vercel + Supabase)</span>
          </summary>
          <div className="mt-2 space-y-1.5 leading-relaxed">
            <p>
              Vercel 환경변수에 <code className="rounded bg-white px-1">VITE_SUPABASE_URL</code>,{' '}
              <code className="rounded bg-white px-1">VITE_SUPABASE_ANON_KEY</code>를 넣고 다시
              배포하면 자동으로 실시간 모드가 돼요.
            </p>
            <p>
              Supabase SQL Editor에서 <code className="rounded bg-white px-1">supabase_schema.sql</code>{' '}
              을 실행해 테이블을 먼저 만들어 주세요.
            </p>
            {!hasTodos && (
              <button
                type="button"
                onClick={onSeed}
                className="mt-1 rounded-full bg-[#eda63a] px-3 py-1.5 text-[11px] font-semibold text-white"
              >
                예시 할 일 채우기
              </button>
            )}
          </div>
        </details>
      )}
    </section>
  );
}
