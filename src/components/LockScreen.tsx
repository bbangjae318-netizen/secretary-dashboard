import { useCallback, useEffect, useState } from 'react';
import { asset } from '../lib/assets';

interface Props {
  pin: string;
  isDefaultPin: boolean;
  onUnlock: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'enter'];

export function LockScreen({ pin, isDefaultPin, onUnlock }: Props) {
  const [entered, setEntered] = useState('');
  const [error, setError] = useState(false);

  const submit = useCallback(
    (value: string) => {
      if (value === pin) {
        onUnlock();
        return;
      }
      setError(true);
      window.setTimeout(() => {
        setError(false);
        setEntered('');
      }, 520);
    },
    [pin, onUnlock],
  );

  const press = useCallback(
    (key: string) => {
      if (error) return;
      if (key === 'del') {
        setEntered((prev) => prev.slice(0, -1));
        return;
      }
      if (key === 'enter') {
        if (entered.length === 4) submit(entered);
        return;
      }
      setEntered((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + key;
        if (next.length === 4) {
          window.setTimeout(() => submit(next), 110);
        }
        return next;
      });
    },
    [entered, error, submit],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (/^[0-9]$/.test(event.key)) press(event.key);
      else if (event.key === 'Backspace') press('del');
      else if (event.key === 'Enter') press('enter');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [press]);

  return (
    <div className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-10">
      <img
        src={asset('/images/office-basic.png')}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-[3px]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fdf4e3]/80 via-[#fdf4e3]/70 to-[#f6e6cd]/95" />

      <div className="relative w-full max-w-[340px]">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <span className="absolute inset-0 -z-10 rounded-full bg-[#ffe6b6] blur-xl" />
            <img
              src={asset('/images/char-chicken.png')}
              alt="또굽네치킨"
              className="h-[92px] w-[92px] anim-bob-slow drop-shadow-[0_10px_16px_rgba(150,100,30,0.25)]"
            />
          </div>
          <p className="mt-2 chip bg-[#fbe5bd] text-[10.5px] font-semibold text-[#8a5a12]">
            👑 영재님 전용
          </p>
          <h1 className="mt-2 font-display text-[25px] text-[#4a3826]">또굽네치킨 비서실</h1>
          <p className="mt-1 text-[12px] leading-relaxed text-[#8b745c]">
            비서 5명이 기다리고 있어요.
            <br />
            PIN 4자리를 입력해 주세요.
          </p>
        </div>

        <div
          className={[
            'mt-5 flex justify-center gap-3',
            error ? 'anim-shake' : '',
          ].join(' ')}
        >
          {[0, 1, 2, 3].map((index) => (
            <span
              key={index}
              className={[
                'h-3 w-3 rounded-full transition-all duration-150',
                error
                  ? 'bg-[#e0684c]'
                  : entered.length > index
                    ? 'scale-110 bg-[#c07e14]'
                    : 'bg-[#e6d5ba]',
              ].join(' ')}
            />
          ))}
        </div>

        <p className="mt-2 h-4 text-center text-[11px] text-[#c2553a]">
          {error ? 'PIN이 맞지 않아요. 다시 입력해 주세요.' : ''}
        </p>

        <div className="mx-auto mt-3 grid max-w-[280px] grid-cols-3 gap-2.5">
          {KEYS.map((key) => {
            if (key === 'del') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => press('del')}
                  aria-label="한 글자 지우기"
                  className="grid h-14 place-items-center rounded-2xl bg-white/70 text-[17px] text-[#8b745c] shadow-[0_6px_14px_-12px_rgba(100,70,30,0.8)] transition active:scale-95"
                >
                  ⌫
                </button>
              );
            }
            if (key === 'enter') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => press('enter')}
                  aria-label="확인"
                  disabled={entered.length !== 4}
                  className="grid h-14 place-items-center rounded-2xl bg-[#eda63a] text-[18px] text-white shadow-[0_10px_18px_-12px_rgba(160,105,10,0.9)] transition active:scale-95 disabled:opacity-40"
                >
                  →
                </button>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => press(key)}
                className="grid h-14 place-items-center rounded-2xl bg-white/85 font-display text-[20px] text-[#4a3826] shadow-[0_8px_16px_-14px_rgba(100,70,30,0.9)] ring-1 ring-white/70 transition active:scale-95"
              >
                {key}
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-center text-[10.5px] leading-relaxed text-[#b09b85]">
          {isDefaultPin ? (
            <>
              초기 PIN은 <b className="text-[#a46a10]">2580</b> 이에요.
              <br />
              VITE_APP_PIN 환경변수로 바꿀 수 있어요.
            </>
          ) : (
            <>PIN은 비서실 주인만 알고 있어요.</>
          )}
        </p>
      </div>
    </div>
  );
}
