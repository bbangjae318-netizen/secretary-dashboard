import { useCallback, useEffect, useMemo, useState } from 'react';
import { BadgeRow } from './components/BadgeRow';
import { HeaderCard } from './components/HeaderCard';
import { LockScreen } from './components/LockScreen';
import { OfficeMap } from './components/OfficeMap';
import { RoomSheet } from './components/RoomSheet';
import { StyleBar } from './components/StyleBar';
import { SyncCard } from './components/SyncCard';
import { Toast, type ToastState } from './components/Toast';
import { useStats, useTodos } from './hooks/useTodos';
import { ROOMS } from './lib/rooms';
import type { RoomId, StyleKey } from './lib/types';

const PIN = (import.meta.env.VITE_APP_PIN || '2580').trim();
const IS_DEFAULT_PIN = !import.meta.env.VITE_APP_PIN;

const LOCK_KEY = 'togup.office.unlocked';
const STYLE_KEY = 'togup.office.style';
const MOTION_KEY = 'togup.office.motion';

function readLS(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLS(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 저장 공간을 못 쓰는 브라우저에서는 그냥 넘어간다 */
  }
}

export default function App() {
  const [unlocked, setUnlocked] = useState(() => readLS(LOCK_KEY) === '1');
  const [style, setStyle] = useState<StyleKey>(() =>
    readLS(STYLE_KEY) === 'clay' ? 'clay' : 'basic',
  );
  const [motion, setMotion] = useState(() => readLS(MOTION_KEY) !== 'off');
  const [activeRoom, setActiveRoom] = useState<RoomId | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback((text: string, action?: ToastState['action']) => {
    setToast({ id: Date.now(), text, action });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

  const api = useTodos(notify);
  const { byRoom, all } = useStats(api.todos);

  useEffect(() => {
    writeLS(STYLE_KEY, style);
  }, [style]);

  useEffect(() => {
    writeLS(MOTION_KEY, motion ? 'on' : 'off');
  }, [motion]);

  // PWA 바로가기(?room=studio)로 들어온 경우 해당 방을 바로 연다
  useEffect(() => {
    if (!unlocked) return;
    const param = new URLSearchParams(window.location.search).get('room');
    if (param && ROOMS.some((room) => room.id === param)) {
      setActiveRoom(param as RoomId);
    }
  }, [unlocked]);

  const roomConfig = useMemo(
    () => ROOMS.find((room) => room.id === activeRoom) ?? null,
    [activeRoom],
  );

  const unlock = () => {
    writeLS(LOCK_KEY, '1');
    setUnlocked(true);
  };

  const logout = () => {
    try {
      localStorage.removeItem(LOCK_KEY);
    } catch {
      /* ignore */
    }
    setActiveRoom(null);
    setUnlocked(false);
  };

  if (!unlocked) {
    return <LockScreen pin={PIN} isDefaultPin={IS_DEFAULT_PIN} onUnlock={unlock} />;
  }

  return (
    <div className={motion ? undefined : 'no-motion'}>
      <main className="mx-auto w-full max-w-[600px] px-4 pb-8 pt-[max(14px,env(safe-area-inset-top))] sm:px-6 sm:pt-8">
        <HeaderCard openCount={all.open} />

        <StyleBar style={style} onStyle={setStyle} motion={motion} onMotion={setMotion} />

        <BadgeRow
          running={ROOMS.length}
          online={ROOMS.length}
          openCount={all.open}
          doneCount={all.done}
          onOpenToday={() => setActiveRoom('hq')}
        />

        <OfficeMap style={style} motion={motion} stats={byRoom} onSelect={setActiveRoom} />

        <SyncCard
          mode={api.mode}
          syncing={api.syncing}
          lastSync={api.lastSync}
          hasTodos={api.todos.length > 0}
          onRefresh={() => void api.refresh()}
          onLogout={logout}
          onSeed={() => {
            void api.seedSamples();
            notify('예시 할 일을 채웠어요');
          }}
        />

        <footer className="mt-5 text-center text-[10px] leading-relaxed text-[#b09b85]">
          또굽네치킨 비서실 · 영재님 전용
          <br />
          방을 눌러 할 일을 정리하고, 새로고침으로 최신 상태를 불러와요.
        </footer>
      </main>

      {roomConfig && (
        <RoomSheet
          room={roomConfig}
          allTodos={api.todos}
          stats={byRoom}
          api={api}
          onClose={() => setActiveRoom(null)}
          onSelectRoom={setActiveRoom}
          notify={notify}
        />
      )}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
