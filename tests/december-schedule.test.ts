import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { after, before, beforeEach, describe, test } from "node:test";
import { eq, sql } from "drizzle-orm";
import { createDb, type Db } from "../lib/db/index.ts";
import { runMigrations } from "../lib/db/migrate.ts";
import { bookings, sessions, siteSettings } from "../lib/db/schema.ts";
import { listUpcomingSessions } from "../lib/booking/service.ts";

const url = process.env.TEST_DATABASE_URL;
const now = new Date("2026-11-21T12:00:00Z");
const expectedStarts = [
  "2026-12-05T09:00:00.000Z",
  "2026-12-12T14:00:00.000Z",
  "2026-12-19T09:00:00.000Z",
  "2026-12-26T09:00:00.000Z",
];

describe("December production schedule preparation", { skip: !url && "TEST_DATABASE_URL is not set" }, () => {
  let db: Db;
  before(async () => { await runMigrations(url!); db = createDb(url!); });
  after(async () => { await db.$client.end(); });
  beforeEach(async () => { await db.execute(sql`truncate bookings, sessions, site_settings`); });

  function prepare() {
    execFileSync(process.execPath, ["scripts/seed-december-2026.ts"], {
      env: { ...process.env, DATABASE_URL: url! }, stdio: "pipe",
    });
  }

  test("a fresh database offers exactly four Saturday wreath workshops with December 12 at 16:00 Kyiv", async () => {
    prepare();
    const dates = await listUpcomingSessions(db, now);
    assert.equal(dates.length, 4);
    assert.deepEqual(dates.map(s => s.startsAt.toISOString()), expectedStarts);
    assert.ok(dates.every(s => s.title === "РІЗДВЯНИЙ ВІНОК" && s.durationMin === 120));
    prepare();
    assert.equal((await db.select().from(sessions)).length, 4);
  });

  test("an existing schedule is adjusted once while session IDs, bookings, prices and later owner edits survive", async () => {
    const legacy = await db.insert(sessions).values([
      { startsAt: new Date("2026-12-05T09:00:00Z"), capacity: 10, priceKop: 290000 },
      { startsAt: new Date("2026-12-12T09:00:00Z"), capacity: 8, priceKop: 310000 },
      { startsAt: new Date("2026-12-12T12:00:00Z"), title: "УКРАЇНСЬКИЙ СОЛОМ’ЯНИЙ ПАВУК", durationMin: 0, capacity: 10, priceKop: 290000 },
      { startsAt: new Date("2026-12-19T09:00:00Z"), capacity: 10, priceKop: 290000 },
      { startsAt: new Date("2026-12-26T09:00:00Z"), capacity: 10, priceKop: 290000 },
    ]).returning();
    const [unrelated] = await db.insert(sessions).values({ startsAt: new Date("2027-01-12T09:00:00Z"), title: "Інша подія", capacity: 6, priceKop: 150000, status: "closed" }).returning();
    const [booking] = await db.insert(bookings).values({ sessionId: legacy[1].id, name: "Тест", phone: "test-only", seats: 1, amountKop: 310000, status: "paid", reminderSentAt: now }).returning();
    const [hiddenBooking] = await db.insert(bookings).values({ sessionId: legacy[2].id, name: "Історія", phone: "test-history", seats: 1, amountKop: 290000 }).returning();
    await db.insert(siteSettings).values({ key: "december-2026", value: "1" });

    prepare();
    const dates = await listUpcomingSessions(db, now);
    assert.deepEqual(dates.map(s => s.startsAt.toISOString()), expectedStarts);
    assert.deepEqual(dates.map(s => s.id), [legacy[0].id, legacy[1].id, legacy[3].id, legacy[4].id]);
    const [moved] = await db.select().from(sessions).where(eq(sessions.id, legacy[1].id));
    assert.equal(moved.priceKop, 310000);
    assert.equal(moved.capacity, 8);
    const [keptBooking] = await db.select().from(bookings).where(eq(bookings.id, booking.id));
    assert.equal(keptBooking.status, "paid");
    assert.equal(keptBooking.amountKop, 310000);
    assert.equal(keptBooking.reminderSentAt, null);
    const [hidden] = await db.select().from(sessions).where(eq(sessions.id, legacy[2].id));
    assert.equal(hidden.status, "closed");
    assert.equal((await db.select().from(bookings).where(eq(bookings.id, hiddenBooking.id))).length, 1);
    assert.deepEqual((await db.select().from(sessions).where(eq(sessions.id, unrelated.id)))[0], unrelated);

    await db.update(sessions).set({ startsAt: new Date("2026-12-12T15:00:00Z") }).where(eq(sessions.id, legacy[1].id));
    prepare();
    assert.equal((await db.select().from(sessions)).length, 6);
    assert.equal((await db.select().from(sessions).where(eq(sessions.id, legacy[1].id)))[0].startsAt.toISOString(), "2026-12-12T15:00:00.000Z");
  });

  test("a partially seeded database without its original marker reuses the booked 11:00 session", async () => {
    const [old] = await db.insert(sessions).values({ startsAt: new Date("2026-12-12T09:00:00Z"), capacity: 7, priceKop: 320000 }).returning();
    const [booking] = await db.insert(bookings).values({ sessionId: old.id, name: "Тест", phone: "partial-seed", seats: 1, amountKop: 320000, status: "paid" }).returning();
    prepare();
    const dates = await listUpcomingSessions(db, now);
    assert.deepEqual(dates.map(s => s.startsAt.toISOString()), expectedStarts);
    assert.equal(dates[1].id, old.id);
    assert.equal(dates[1].priceKop, 320000);
    assert.equal((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0].sessionId, old.id);
  });

  for (const scenario of [
    { name: "original session has the booking", sourcePaid: true, targetPaid: false, winner: "source" },
    { name: "16:00 session has the booking", sourcePaid: false, targetPaid: true, winner: "target" },
    { name: "both sessions have bookings", sourcePaid: true, targetPaid: true, winner: "conflict" },
  ]) test(`existing 16:00 collision: ${scenario.name}`, async () => {
    const [source, target] = await db.insert(sessions).values([
      { startsAt: new Date("2026-12-12T09:00:00Z"), capacity: 8, priceKop: 300000 },
      { startsAt: new Date("2026-12-12T14:00:00Z"), capacity: 6, priceKop: 350000 },
    ]).returning();
    if (scenario.sourcePaid) await db.insert(bookings).values({ sessionId: source.id, name: "Перший", phone: "source-only", seats: 1, amountKop: 300000, status: "paid" });
    if (scenario.targetPaid) await db.insert(bookings).values({ sessionId: target.id, name: "Другий", phone: "target-only", seats: 1, amountKop: 350000, status: "paid" });
    if (scenario.winner === "conflict") {
      assert.throws(prepare, /December 12 has bookings on both sessions/);
      assert.equal((await db.select().from(sessions).where(eq(sessions.id, source.id)))[0].startsAt.toISOString(), "2026-12-12T09:00:00.000Z");
      assert.equal((await db.select().from(siteSettings)).length, 0);
    } else {
      prepare();
      const dates = await listUpcomingSessions(db, now);
      assert.deepEqual(dates.map(s => s.startsAt.toISOString()), expectedStarts);
      assert.equal(dates[1].id, scenario.winner === "source" ? source.id : target.id);
      assert.equal((await db.select().from(sessions)).length, 5);
    }
    const kept = await db.select().from(bookings);
    assert.equal(kept.length, Number(scenario.sourcePaid) + Number(scenario.targetPaid));
    assert.ok(kept.every(b => b.status === "paid"));
  });

});
