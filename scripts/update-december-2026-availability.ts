import { and, eq, sql } from "drizzle-orm";
import { DECEMBER_2026_PROGRAM } from "../lib/booking/december-2026-program.ts";
import { seatsTakenInSession } from "../lib/booking/service.ts";
import { createDb } from "../lib/db/index.ts";
import { sessions, siteSettings } from "../lib/db/schema.ts";
import { kyivLocalToUtc } from "../lib/time.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const db = createDb(url);
const revision = "december-2026-availability-2026-12-07";
const targets = [
  { day: 13, hour: 11, remaining: 9 },
  { day: 19, hour: 11, remaining: 5 },
  { day: 19, hour: 14, remaining: 4 },
  { day: 26, hour: 11, remaining: 5 },
];

try {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(2026122026)`);
    const [applied] = await tx.select().from(siteSettings).where(eq(siteSettings.key, revision));
    if (applied) return;

    for (const target of targets) {
      const program = DECEMBER_2026_PROGRAM.find(s => s.day === target.day && s.hour === target.hour)!;
      const startsAt = kyivLocalToUtc(2026, 12, target.day, target.hour, 0)!;
      const matches = await tx.select().from(sessions).where(and(
        eq(sessions.startsAt, startsAt), eq(sessions.title, program.title), eq(sessions.location, program.location),
      )).for("update");
      if (matches.length !== 1 || matches[0].status !== "open") {
        throw new Error(`Review availability target: December ${target.day} ${target.hour}:00`);
      }
      const session = matches[0];
      // The owner supplied free places, so preserve paid guests in the total.
      const paidSeats = await seatsTakenInSession(tx, session.id);
      const capacity = paidSeats + target.remaining;
      if (capacity > 10) throw new Error(`Availability exceeds ten places: December ${target.day} ${target.hour}:00`);
      await tx.update(sessions).set({ capacity }).where(eq(sessions.id, session.id));
    }
    await tx.insert(siteSettings).values({ key: revision, value: "1" });
    console.log("December availability adjusted: 13/11=9, 19/11=5, 19/14=4, 26/11=5 free places.");
  });
} finally {
  await db.$client.end();
}
