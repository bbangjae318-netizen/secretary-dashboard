import { TABLE_TODOS, USER_KEY, supabase } from './supabase';
import { seedTodos } from './seed';
import type { NewTodo, RoomId, Todo, TodoKind } from './types';

const LS_KEY = 'togup.office.todos.v1';
const BC_NAME = 'togup.office.todos';

export type RepoMode = 'local' | 'supabase';

export interface TodoRepo {
  mode: RepoMode;
  list(): Promise<Todo[]>;
  add(input: NewTodo): Promise<Todo>;
  update(id: string, patch: Partial<Omit<Todo, 'id'>>): Promise<void>;
  remove(id: string): Promise<void>;
  /** 빈 상태에서 예시 데이터 채우기 */
  seed(): Promise<Todo[]>;
  subscribe(onChange: () => void): () => void;
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `t-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const nowISO = () => new Date().toISOString();

type Row = {
  id: string;
  user_key?: string;
  room: RoomId;
  title: string;
  done: boolean | null;
  kind: TodoKind | null;
  due_date: string | null;
  link_url: string | null;
  sort: number | null;
  created_at: string;
  updated_at: string | null;
};

const fromRow = (row: Row): Todo => ({
  id: row.id,
  room: row.room,
  title: row.title,
  done: Boolean(row.done),
  kind: (row.kind ?? 'todo') as TodoKind,
  due: row.due_date,
  link: row.link_url,
  sort: row.sort ?? 0,
  created_at: row.created_at,
  updated_at: row.updated_at ?? row.created_at,
});

const toRow = (todo: Partial<Todo>) => {
  const row: Record<string, unknown> = {};
  if (todo.room !== undefined) row.room = todo.room;
  if (todo.title !== undefined) row.title = todo.title;
  if (todo.done !== undefined) row.done = todo.done;
  if (todo.kind !== undefined) row.kind = todo.kind;
  if (todo.due !== undefined) row.due_date = todo.due;
  if (todo.link !== undefined) row.link_url = todo.link;
  if (todo.sort !== undefined) row.sort = todo.sort;
  row.updated_at = nowISO();
  return row;
};

const bySort = (a: Todo, b: Todo) =>
  a.sort - b.sort || a.created_at.localeCompare(b.created_at);

const sortRoomFirst = (list: Todo[]) => [...list].sort(bySort);

/* ------------------------------------------------------------------ */
/* 로컬 저장 모드 (localStorage) — Supabase env 없이도 완전히 동작      */
/* ------------------------------------------------------------------ */

function readLocal(): Todo[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) {
      const seeded = materializeSeed();
      writeLocal(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Todo[];
    return Array.isArray(parsed) ? sortRoomFirst(parsed) : [];
  } catch {
    return [];
  }
}

function writeLocal(list: Todo[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {
    /* 저장 공간이 꽉 찬 경우는 조용히 넘어간다 */
  }
}

function materializeSeed(): Todo[] {
  return seedTodos().map((row) => ({
    id: newId(),
    ...row,
    created_at: nowISO(),
    updated_at: nowISO(),
  }));
}

const localListeners = new Set<() => void>();
const notifyLocal = () => localListeners.forEach((fn) => fn());

const channel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(BC_NAME) : null;
channel?.addEventListener('message', () => notifyLocal());

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === LS_KEY) notifyLocal();
  });
}

const localRepo: TodoRepo = {
  mode: 'local',
  async list() {
    return readLocal();
  },
  async add(input) {
    const row: Todo = {
      id: newId(),
      room: input.room,
      title: input.title,
      done: false,
      kind: input.kind ?? 'todo',
      due: input.due ?? null,
      link: input.link ?? null,
      sort: input.sort ?? Date.now() / 1000,
      created_at: nowISO(),
      updated_at: nowISO(),
    };
    writeLocal(sortRoomFirst([...readLocal(), row]));
    notifyLocal();
    channel?.postMessage('changed');
    return row;
  },
  async update(id, patch) {
    const list = readLocal().map((todo) =>
      todo.id === id ? { ...todo, ...patch, updated_at: nowISO() } : todo,
    );
    writeLocal(sortRoomFirst(list));
    notifyLocal();
    channel?.postMessage('changed');
  },
  async remove(id) {
    writeLocal(readLocal().filter((todo) => todo.id !== id));
    notifyLocal();
    channel?.postMessage('changed');
  },
  async seed() {
    const list = materializeSeed();
    writeLocal(list);
    notifyLocal();
    channel?.postMessage('changed');
    return list;
  },
  subscribe(onChange) {
    localListeners.add(onChange);
    return () => {
      localListeners.delete(onChange);
    };
  },
};

/* ------------------------------------------------------------------ */
/* Supabase 실시간 모드                                                */
/* ------------------------------------------------------------------ */

const supabaseRepo: TodoRepo = {
  mode: 'supabase',
  async list() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from(TABLE_TODOS)
      .select('*')
      .eq('user_key', USER_KEY)
      .order('sort', { ascending: true })
      .order('created_at', { ascending: true });
    if (error) throw new Error(error.message);
    return ((data ?? []) as Row[]).map(fromRow);
  },
  async add(input) {
    if (!supabase) throw new Error('Supabase가 연결되지 않았어요.');
    const { data, error } = await supabase
      .from(TABLE_TODOS)
      .insert({
        user_key: USER_KEY,
        ...toRow({
          room: input.room,
          title: input.title,
          done: false,
          kind: input.kind ?? 'todo',
          due: input.due ?? null,
          link: input.link ?? null,
          sort: input.sort ?? Math.floor(Date.now() / 1000),
        }),
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return fromRow(data as Row);
  },
  async update(id, patch) {
    if (!supabase) throw new Error('Supabase가 연결되지 않았어요.');
    const { error } = await supabase.from(TABLE_TODOS).update(toRow(patch)).eq('id', id);
    if (error) throw new Error(error.message);
  },
  async remove(id) {
    if (!supabase) throw new Error('Supabase가 연결되지 않았어요.');
    const { error } = await supabase.from(TABLE_TODOS).delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
  async seed() {
    if (!supabase) throw new Error('Supabase가 연결되지 않았어요.');
    const rows = seedTodos().map((row) => ({
      user_key: USER_KEY,
      ...toRow({ ...row, done: row.done }),
    }));
    const { data, error } = await supabase.from(TABLE_TODOS).insert(rows).select('*');
    if (error) throw new Error(error.message);
    return ((data ?? []) as Row[]).map(fromRow);
  },
  subscribe(onChange) {
    if (!supabase) return () => undefined;
    const channelRef = supabase
      .channel('secretary-todos-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE_TODOS },
        () => onChange(),
      )
      .subscribe();
    return () => {
      void supabase?.removeChannel(channelRef);
    };
  },
};

export const repo: TodoRepo = supabase ? supabaseRepo : localRepo;
export const repoMode: RepoMode = repo.mode;
