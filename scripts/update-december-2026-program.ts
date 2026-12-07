import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { DECEMBER_2026_PROGRAM } from "../lib/booking/december-2026-program.ts";
import { createDb } from "../lib/db/index.ts";
import { bookings, sessions, siteSettings } from "../lib/db/schema.ts";
import { kyivLocalToUtc } from "../lib/time.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const db = createDb(url);
const revision = "december-2026-restaurant-program-v1";
const legacyTitle = "РІЗДВЯНИЙ ВІНОК";
const legacyLocation = "Matilda · провулок Чеховський, 4, Київ";
const normalized = (value: string) => value.trim().toLocaleUpperCase("uk-UA");
const matildaLocations = new Set([normalized(legacyLocation), normalized("кафе Матільда")]);
const classicalTitles = new Set([legacyTitle, "КЛАСИЧНІ ВІНОЧКИ"]);
const legacyWreathStarts = new Set([
  "2026-12-12T09:00:00Z", "2026-12-12T14:00:00Z",
  "2026-12-19T09:00:00Z", "2026-12-26T09:00:00Z",
].map(value => new Date(value).getTime()));
const legacyStrawStart = new Date("2026-12-12T12:00:00Z").getTime();

try {
  await db.transaction(async (tx) => {
    // Share the legacy seed's lock to serialise simultaneous old/new builds.
    await tx.execute(sql`select pg_advisory_xact_lock(2026122026)`);
    const [applied] = await tx.select().from(siteSettings).where(eq(siteSettings.key, revision));
    if (applied) return;

    const existing = await tx.select().from(sessions)
      .where(and(gte(sessions.startsAt, new Date("2026-12-01T00:00:00Z")), lt(sessions.startsAt, new Date("2027-01-01T00:00:00Z"))))
      .for("update");
    const retained = new Set<string>();
    let created = 0;
    let updated = 0;
    for (const entry of DECEMBER_2026_PROGRAM) {
      const startsAt = kyivLocalToUtc(2026, 12, entry.day, entry.hour, 0);
      if (!startsAt) throw new Error("Invalid December workshop date");
      const matches = existing.filter(s => s.startsAt.getTime() === startsAt.getTime() && (
        (normalized(s.title) === normalized(entry.title) && normalized(s.location) === normalized(entry.location)) ||
        (entry.location === "кафе Матільда" && classicalTitles.has(normalized(s.title)) && matildaLocations.has(normalized(s.location)))
      ));
      if (matches.length > 1) throw new Error(`Duplicate restaurant workshop: December ${entry.day} ${entry.hour}:00; review existing dates.`);
      const fields = { title: entry.title, location: entry.location, priceKop: entry.priceKop };
      if (matches[0]) {
        // Keep the session identity, status, capacity, duration and guest payments.
        await tx.update(sessions).set(fields).where(eq(sessions.id, matches[0].id));
        retained.add(matches[0].id);
        updated += 1;
      } else {
        await tx.insert(sessions).values({ ...fields, startsAt, capacity: 10, durationMin: 120 });
        created += 1;
      }
    }

    // The replaced format/time remains available to the owner and its old guests.
    const retiredIds = existing.filter(s => !retained.has(s.id) && s.status === "open" &&
      matildaLocations.has(normalized(s.location)) && (
        (legacyWreathStarts.has(s.startsAt.getTime()) && classicalTitles.has(normalized(s.title))) ||
        (s.startsAt.getTime() === legacyStrawStart && normalized(s.title) === "УКРАЇНСЬКИЙ СОЛОМ’ЯНИЙ ПАВУК")
      )).map(s => s.id);
    let existingBookingsOnRetiredSessions = 0;
    if (retiredIds.length) {
      await tx.update(sessions).set({ status: "closed" }).where(inArray(sessions.id, retiredIds));
      const [count] = await tx.select({ value: sql<number>`count(*)::int` }).from(bookings)
        .where(and(inArray(bookings.sessionId, retiredIds), inArray(bookings.status, ["requested", "paid"])));
      existingBookingsOnRetiredSessions = count.value;
    }

    // Older entrypoints must not recreate the superseded four-session program.
    await tx.insert(siteSettings).values([
      { key: revision, value: "1" },
      { key: "december-2026", value: "1" },
      { key: "december-2026-four-wreath-workshops", value: "1" },
    ]).onConflictDoNothing();
    console.log("December restaurant program applied:", { created, updated, retired: retiredIds.length, existingBookingsOnRetiredSessions });
  });
} finally {
  await db.$client.end();
}
