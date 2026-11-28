export type RoomId = 'hq' | 'studio' | 'clinic' | 'shopping' | 'lounge';

export type TodoKind = 'todo' | 'memo';

export interface Todo {
  id: string;
  room: RoomId;
  title: string;
  done: boolean;
  kind: TodoKind;
  /** 'YYYY-MM-DD' (로컬 기준) 또는 null */
  due: string | null;
  link: string | null;
  sort: number;
  created_at: string;
  updated_at: string;
}

export interface NewTodo {
  room: RoomId;
  title: string;
  kind?: TodoKind;
  due?: string | null;
  link?: string | null;
  sort?: number;
}

export type StyleKey = 'basic' | 'clay';

export interface RoomStat {
  open: number;
  done: number;
  total: number;
}
