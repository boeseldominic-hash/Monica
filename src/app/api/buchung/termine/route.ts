import { NextResponse } from "next/server";
import { loadAvailability, loadBusy } from "@/lib/booking/server";
import { KIND, freeSlots, type BookingKind } from "@/lib/booking/slots";

export const dynamic = "force-dynamic";

/** Freie Termine für eine Stundenart (trial, lesson, native). */
export async function GET(req: Request) {
  const kind = new URL(req.url).searchParams.get("art") as BookingKind;
  if (!(kind in KIND)) return NextResponse.json({ error: "art" }, { status: 400 });
  const { teacher, minutes } = KIND[kind];
  const av = await loadAvailability(teacher);
  const busy = await loadBusy(teacher, av.horizonDays);
  return NextResponse.json({ timezone: av.timezone, minutes, slots: freeSlots(av, busy, minutes) });
}
