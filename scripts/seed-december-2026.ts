import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { createDb } from "../lib/db/index.ts";
import { bookings, sessions, siteSettings } from "../lib/db/schema.ts";
import { kyivLocalToUtc } from "../lib/time.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const db = createDb(url);
const rows = [
  { day: 5, hour: 11 },
  { day: 12, hour: 16 },
  { day: 19, hour: 11 },
  { day: 26, hour: 11 },
];

try {
  await db.transaction(async (tx) => {
    // Serialise concurrent builds so one-time content changes run exactly once.
    await tx.execute(sql`select pg_advisory_xact_lock(2026122026)`);
    const revision = "december-2026-four-wreath-workshops";
    const [adjusted] = await tx.select().from(siteSettings).where(eq(siteSettings.key, revision));
    if (!adjusted) {
      const oldStart = new Date("2026-12-12T09:00:00Z");
      const newStart = new Date("2026-12-12T14:00:00Z");
      const candidates = await tx.select().from(sessions)
        .where(and(
          inArray(sessions.startsAt, [oldStart, newStart]),
          eq(sessions.title, "РІЗДВЯНИЙ ВІНОК"), ne(sessions.status, "cancelled"),
        )).for("update");
      const sourceRows = candidates.filter(s => s.startsAt.getTime() === oldStart.getTime());
      const targetRows = candidates.filter(s => s.startsAt.getTime() === newStart.getTime());
      if (sourceRows.length > 1 || targetRows.length > 1) {
        throw new Error("December 12 has duplicate sessions; review them before publishing.");
      }
      const source = sourceRows[0];
      const target = targetRows[0];
      const movedIds: string[] = [];
      const hiddenIds: string[] = [];
      if (source) {
        const counts = await tx.select({ sessionId: bookings.sessionId, count: sql<number>`count(*)::int` })
          .from(bookings).where(and(
            inArray(bookings.sessionId, candidates.map(s => s.id)),
            inArray(bookings.status, ["requested", "paid"]),
          )).groupBy(bookings.sessionId);
        const activeCounts = new Map(counts.map(row => [row.sessionId, row.count]));
        const sourceActive = activeCounts.get(source.id) ?? 0;
        const targetActive = target ? activeCounts.get(target.id) ?? 0 : 0;
        if (sourceActive > 0 && targetActive > 0) {
          throw new Error("December 12 has bookings on both sessions; review them before publishing.");
        }
        if (target && targetActive > 0) {
          // Keep the booked target; retain the unused source and its history.
          await tx.update(sessions).set({ status: "closed" }).where(eq(sessions.id, source.id));
          hiddenIds.push(source.id);
        } else {
          if (target) {
            await tx.update(sessions).set({ status: "closed" }).where(eq(sessions.id, target.id));
            hiddenIds.push(target.id);
          }
          await tx.update(sessions).set({ startsAt: newStart }).where(eq(sessions.id, source.id));
          movedIds.push(source.id);
          await tx.update(bookings).set({ reminderSentAt: null }).where(eq(bookings.sessionId, source.id));
        }
      }

      // Hide the superseded event from new requests; keep its booking history.
      const hidden = await tx.update(sessions).set({ status: "closed" })
        .where(and(
          eq(sessions.startsAt, new Date("2026-12-12T12:00:00Z")),
          eq(sessions.title, "УКРАЇНСЬКИЙ СОЛОМ’ЯНИЙ ПАВУК"), ne(sessions.status, "cancelled"),
        )).returning({ id: sessions.id });
      hiddenIds.push(...hidden.map(s => s.id));
      const affectedIds = [...movedIds, ...hiddenIds];
      const active = affectedIds.length
        ? await tx.select({ count: sql<number>`count(*)::int` }).from(bookings)
          .where(and(inArray(bookings.sessionId, affectedIds), inArray(bookings.status, ["requested", "paid"])))
        : [{ count: 0 }];
      console.log("December schedule adjustment:", { moved: movedIds.length, hidden: hiddenIds.length, existingActiveBookings: active[0].count });
      await tx.insert(siteSettings).values({ key: revision, value: "1" });
    }

    // Correct partially seeded legacy rows before filling any missing dates.
    const [seeded] = await tx.select().from(siteSettings).where(eq(siteSettings.key, "december-2026"));
    if (!seeded) {
      for (const row of rows) {
        const startsAt = kyivLocalToUtc(2026, 12, row.day, row.hour, 0);
        if (!startsAt) throw new Error(`Invalid date: ${row.day}`);
        const [existing] = await tx.select({ id: sessions.id }).from(sessions)
          .where(and(eq(sessions.startsAt, startsAt), eq(sessions.title, "РІЗДВЯНИЙ ВІНОК")));
        if (!existing) await tx.insert(sessions).values({
          startsAt, title: "РІЗДВЯНИЙ ВІНОК", durationMin: 120,
          capacity: 10, priceKop: 290_000,
          location: "Matilda · провулок Чеховський, 4, Київ",
        });
      }
      await tx.insert(siteSettings).values({ key: "december-2026", value: "1" });
    }
  });
  console.log("December 2026 sessions are ready.");
} finally {
  await db.$client.end();
}
