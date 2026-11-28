import { useCallback, useEffect, useState } from 'react';

const key = (roomId: string) => `togup.office.checklist.${roomId}`;

/** 방별 체크리스트(on/off)를 이 기기에 저장한다. */
export function useChecklist(roomId: string, items: string[]) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key(roomId));
      const parsed = raw ? (JSON.parse(raw) as boolean[]) : [];
      setChecked(items.map((_, i) => Boolean(parsed[i])));
    } catch {
      setChecked(items.map(() => false));
    }
  }, [roomId, items]);

  const toggle = useCallback(
    (index: number) => {
      setChecked((prev) => {
        const next = prev.map((value, i) => (i === index ? !value : value));
        try {
          localStorage.setItem(key(roomId), JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    },
    [roomId],
  );

  const reset = useCallback(() => {
    const next = items.map(() => false);
    setChecked(next);
    try {
      localStorage.removeItem(key(roomId));
    } catch {
      /* ignore */
    }
  }, [roomId, items]);

  return { checked, toggle, reset };
}
