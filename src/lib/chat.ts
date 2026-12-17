/** Gemeinsame Typen für den Chat zwischen Schülern und Monica. */
export type ChatMessage = { id: string; fromAdmin: boolean; body: string; createdAt: string; readAt: string | null };

export type InboxEntry = {
  studentId: string;
  name: string | null;
  email: string | null;
  level: string | null;
  lastBody: string | null;
  lastAt: string | null;
  lastFromAdmin: boolean | null;
  unread: number;
  booked: boolean;
};

export const MAX_CHAT = 2000;

type Row = { id: string; from_admin: boolean; body: string; created_at: string; read_at: string | null };
export const toMessage = (r: Row): ChatMessage => ({ id: r.id, fromAdmin: r.from_admin, body: r.body, createdAt: r.created_at, readAt: r.read_at });
