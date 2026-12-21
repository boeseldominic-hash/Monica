import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { GRANT_ITEMS, GRANT_MONTHS, extendUntil, type GrantItem } from "@/lib/access-grant";

export const dynamic = "force-dynamic";

const isItem = (x: unknown): x is GrantItem => typeof x === "string" && (GRANT_ITEMS as readonly string[]).includes(x);

/**
 * Monica: Zugang von Hand freischalten (z. B. bar bezahlt) oder entziehen.
 * { studentId, items, months } verlängert ab heute bzw. ab dem bisherigen Ende.
 * { studentId, revoke } entzieht einen Bereich sofort.
 */
export async function POST(req: Request) {
  const { access } = await checkAccess("admin");
  const db = access === "ok" ? createAdminClient() : null;
  if (!db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { studentId?: string; items?: unknown[]; months?: number; revoke?: unknown };
  if (!b.studentId) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { data: p } = await db.from("profiles").select("portal_access_until, module_access").eq("id", b.studentId).single();
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  let portal = (p.portal_access_until as string | null) ?? null;
  const mods = { ...((p.module_access ?? {}) as Record<string, string>) };

  if (b.revoke !== undefined) {
    if (!isItem(b.revoke)) return NextResponse.json({ error: "invalid" }, { status: 400 });
    if (b.revoke === "portal") portal = null;
    else delete mods[b.revoke];
  } else {
    const items = (b.items ?? []).filter(isItem);
    const months = Number(b.months);
    if (!items.length || !(GRANT_MONTHS as readonly number[]).includes(months)) return NextResponse.json({ error: "invalid" }, { status: 400 });
    for (const it of items) {
      if (it === "portal") portal = extendUntil(portal, months);
      else mods[it] = extendUntil(mods[it], months);
    }
  }
  const { error } = await db.from("profiles").update({ portal_access_until: portal, module_access: mods }).eq("id", b.studentId);
  if (error) return NextResponse.json({ error: "failed" }, { status: 500 });
  const until: Record<string, string> = { ...mods };
  if (portal) until.portal = portal;
  return NextResponse.json({ ok: true, until });
}
