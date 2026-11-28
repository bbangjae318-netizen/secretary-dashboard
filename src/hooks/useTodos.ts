import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { repo, repoMode } from '../lib/repo';
import type { NewTodo, RoomId, RoomStat, Todo } from '../lib/types';

export interface TodosApi {
  todos: Todo[];
  ready: boolean;
  syncing: boolean;
  error: string | null;
  lastSync: Date | null;
  mode: typeof repoMode;
  refresh: () => Promise<void>;
  add: (input: NewTodo) => Promise<void>;
  update: (id: string, patch: Partial<Omit<Todo, 'id'>>) => Promise<void>;
  toggle: (todo: Todo) => Promise<void>;
  remove: (todo: Todo) => Promise<void>;
  restore: (todo: Todo) => Promise<void>;
  seedSamples: () => Promise<void>;
}

export function useTodos(onError?: (message: string) => void): TodosApi {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [ready, setReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const mounted = useRef(true);
  const errorRef = useRef(onError);
  errorRef.current = onError;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const fail = useCallback((e: unknown) => {
    const message = e instanceof Error ? e.message : '알 수 없는 오류가 났어요.';
    setError(message);
    errorRef.current?.(message);
  }, []);

  const refresh = useCallback(async () => {
    setSyncing(true);
    try {
      const rows = await repo.list();
      if (!mounted.current) return;
      setTodos(rows);
      setLastSync(new Date());
      setError(null);
    } catch (e) {
      fail(e);
    } finally {
      if (mounted.current) {
        setSyncing(false);
        setReady(true);
      }
    }
  }, [fail]);

  useEffect(() => {
    void refresh();
    const off = repo.subscribe(() => {
      void refresh();
    });
    return off;
  }, [refresh]);

  const insert = useCallback(
    async (input: NewTodo): Promise<Todo | null> => {
      const temp: Todo = {
        id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        room: input.room,
        title: input.title,
        done: false,
        kind: input.kind ?? 'todo',
        due: input.due ?? null,
        link: input.link ?? null,
        sort: input.sort ?? Date.now() / 1000,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setTodos((prev) => [...prev, temp]);
      try {
        const saved = await repo.add(input);
        setTodos((prev) => prev.map((todo) => (todo.id === temp.id ? saved : todo)));
        setLastSync(new Date());
        return saved;
      } catch (e) {
        setTodos((prev) => prev.filter((todo) => todo.id !== temp.id));
        fail(e);
        return null;
      }
    },
    [fail],
  );

  const add = useCallback(
    async (input: NewTodo) => {
      await insert(input);
    },
    [insert],
  );

  const update = useCallback(
    async (id: string, patch: Partial<Omit<Todo, 'id'>>) => {
      const before = todos.find((todo) => todo.id === id);
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, ...patch, updated_at: new Date().toISOString() } : todo,
        ),
      );
      try {
        await repo.update(id, patch);
        setLastSync(new Date());
      } catch (e) {
        if (before) {
          setTodos((prev) => prev.map((todo) => (todo.id === id ? before : todo)));
        }
        fail(e);
      }
    },
    [todos, fail],
  );

  const toggle = useCallback(
    (todo: Todo) => update(todo.id, { done: !todo.done }),
    [update],
  );

  const remove = useCallback(
    async (todo: Todo) => {
      setTodos((prev) => prev.filter((item) => item.id !== todo.id));
      try {
        await repo.remove(todo.id);
        setLastSync(new Date());
      } catch (e) {
        setTodos((prev) => [...prev, todo]);
        fail(e);
      }
    },
    [fail],
  );

  const restore = useCallback(
    async (todo: Todo) => {
      const saved = await insert({
        room: todo.room,
        title: todo.title,
        kind: todo.kind,
        due: todo.due,
        link: todo.link,
        sort: todo.sort,
      });
      // 지웠던 항목이 완료 상태였으면 완료로 되살린다
      if (saved && todo.done) await update(saved.id, { done: true });
    },
    [insert, update],
  );

  const seedSamples = useCallback(async () => {
    setSyncing(true);
    try {
      const rows = await repo.seed();
      setTodos(rows);
      setLastSync(new Date());
    } catch (e) {
      fail(e);
    } finally {
      setSyncing(false);
    }
  }, [fail]);

  return {
    todos,
    ready,
    syncing,
    error,
    lastSync,
    mode: repoMode,
    refresh,
    add,
    update,
    toggle,
    remove,
    restore,
    seedSamples,
  };
}

/** 방별 통계 */
export function useStats(todos: Todo[]) {
  return useMemo(() => {
    const map = new Map<RoomId, RoomStat>();
    for (const todo of todos) {
      const stat = map.get(todo.room) ?? { open: 0, done: 0, total: 0 };
      if (todo.kind === 'memo') {
        map.set(todo.room, stat);
        continue;
      }
      stat.total += 1;
      if (todo.done) stat.done += 1;
      else stat.open += 1;
      map.set(todo.room, stat);
    }
    const all = { open: 0, done: 0, total: 0 };
    map.forEach((stat) => {
      all.open += stat.open;
      all.done += stat.done;
      all.total += stat.total;
    });
    return { byRoom: map, all };
  }, [todos]);
}
