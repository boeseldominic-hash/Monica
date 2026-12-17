import { NextResponse } from "next/server";
import { sendReminders } from "@/lib/notify";

export const dynamic = "force-dynamic";

/**
 * Stündlich von Vercel Cron aufgerufen (vercel.json). Vercel schickt "Authorization: Bearer <CRON_SECRET>".
 * Erinnert Schüler und Lehrperson an bestätigte Stunden in den nächsten 24 Stunden.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "forbidden" }, { status: 401 });
  const sent = await sendReminders();
  return NextResponse.json({ sent });
}
