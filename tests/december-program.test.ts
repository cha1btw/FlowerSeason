import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { after, before, beforeEach, describe, test } from "node:test";
import { eq, sql } from "drizzle-orm";
import { createDb, type Db } from "../lib/db/index.ts";
import { runMigrations } from "../lib/db/migrate.ts";
import { bookings, sessions, siteSettings } from "../lib/db/schema.ts";
import { listUpcomingSessions } from "../lib/booking/service.ts";
import { demoSessions } from "../lib/booking/demo-sessions.ts";

const url = process.env.TEST_DATABASE_URL;
const now = new Date("2026-12-07T12:00:00Z");
const expected = [
  { startsAt: "2026-12-12T09:00:00.000Z", title: "МІНІ ВІНОЧКИ", location: "ресторан Тісто, сир і тітка Белла", priceKop: 180000 },
  { startsAt: "2026-12-13T09:00:00.000Z", title: "КЛАСИЧНІ ВІНОЧКИ", location: "ресторан Улюблений дядя", priceKop: 290000 },
  { startsAt: "2026-12-19T09:00:00.000Z", title: "КЛАСИЧНІ ВІНОЧКИ", location: "кафе Матільда", priceKop: 290000 },
  { startsAt: "2026-12-19T12:00:00.000Z", title: "КЛАСИЧНІ ВІНОЧКИ", location: "кафе Матільда", priceKop: 290000 },
  { startsAt: "2026-12-20T09:00:00.000Z", title: "МІНІ ВІНОЧКИ", location: "ресторан Тісто, сир і тітка Белла", priceKop: 180000 },
  { startsAt: "2026-12-26T09:00:00.000Z", title: "КЛАСИЧНІ ВІНОЧКИ", location: "кафе Матільда", priceKop: 290000 },
  { startsAt: "2026-12-26T12:00:00.000Z", title: "КЛАСИЧНІ ВІНОЧКИ", location: "кафе Матільда", priceKop: 290000 },
];
const summary = (rows: Awaited<ReturnType<typeof listUpcomingSessions>>) => rows.map(s => ({ startsAt: s.startsAt.toISOString(), title: s.title, location: s.location, priceKop: s.priceKop }));

test("demo calendar offers the same seven restaurant workshops", () => {
  assert.deepEqual(summary(demoSessions(now)), expected);
  assert.equal(demoSessions(new Date("2026-12-22T12:00:00Z")).at(-1)!.startsAt.getUTCFullYear(), 2026);
});

describe("restaurant workshop program preparation", { skip: !url && "TEST_DATABASE_URL is not set" }, () => {
  let db: Db;
  before(async () => { await runMigrations(url!); db = createDb(url!); });
  after(async () => { await db.$client.end(); });
  beforeEach(async () => { await db.execute(sql`truncate bookings, sessions, site_settings`); });
  function run(script = "scripts/prepare-db.ts") {
    return execFileSync(process.execPath, [script], { env: { ...process.env, DATABASE_URL: url! }, stdio: "pipe", timeout: 15000 });
  }

  test("fresh preparation publishes seven slots with correct Kyiv times, venues and prices, without duplicates on retry", async () => {
    run();
    const first = await listUpcomingSessions(db, now);
    assert.deepEqual(summary(first), expected);
    assert.deepEqual(first.map(s => s.seatsLeft), [10, 9, 5, 4, 10, 5, 10]);
    assert.ok(first.every(s => s.durationMin === 120));
    run();
    assert.deepEqual(await listUpcomingSessions(db, now), first);
    assert.equal((await db.select().from(sessions)).length, 7);
    run("scripts/seed-december-2026.ts");
    assert.deepEqual(await listUpcomingSessions(db, now), first);
  });

  test("legacy update retains matching session IDs, capacities and guest payments, closes the replaced session, and preserves later owner edits", async () => {
    run("scripts/seed-december-2026.ts");
    const old = await db.select().from(sessions);
    const replaced = old.find(s => s.startsAt.toISOString() === "2026-12-12T14:00:00.000Z")!;
    const retained = old.find(s => s.startsAt.toISOString() === "2026-12-19T09:00:00.000Z")!;
    await db.update(sessions).set({ capacity: 8, durationMin: 90 }).where(eq(sessions.id, retained.id));
    const [paid] = await db.insert(bookings).values({ sessionId: retained.id, name: "Тест", phone: "test-retained", seats: 2, amountKop: 560000, status: "paid" }).returning();
    const [waiting] = await db.insert(bookings).values({ sessionId: replaced.id, name: "Історія", phone: "test-old", seats: 1, amountKop: 290000 }).returning();
    run();
    const current = await listUpcomingSessions(db, now);
    assert.deepEqual(summary(current), expected);
    assert.equal(current[2].id, retained.id);
    assert.equal(current[2].capacity, 7);
    assert.equal(current[2].seatsLeft, 5);
    assert.equal(current[2].durationMin, 90);
    assert.deepEqual((await db.select().from(bookings).where(eq(bookings.id, paid.id)))[0], paid);
    assert.deepEqual((await db.select().from(bookings).where(eq(bookings.id, waiting.id)))[0], waiting);
    assert.equal((await db.select().from(sessions).where(eq(sessions.id, replaced.id)))[0].status, "closed");
    assert.equal((await db.select().from(sessions).where(eq(sessions.id, replaced.id)))[0].startsAt.toISOString(), "2026-12-12T14:00:00.000Z");
    assert.ok(!current.some(s => s.id === replaced.id));
    const past = old.find(s => s.startsAt.toISOString() === "2026-12-05T09:00:00.000Z")!;
    assert.deepEqual((await db.select().from(sessions).where(eq(sessions.id, past.id)))[0], past);
    await db.update(sessions).set({ priceKop: 310000, startsAt: new Date("2026-12-19T10:00:00Z"), status: "closed" }).where(eq(sessions.id, retained.id));
    const edited = (await db.select().from(sessions).where(eq(sessions.id, retained.id)))[0];
    const count = (await db.select().from(sessions)).length;
    run();
    assert.deepEqual((await db.select().from(sessions).where(eq(sessions.id, retained.id)))[0], edited);
    assert.equal((await db.select().from(sessions)).length, count);
  });

  test("existing exact restaurant slots are reused and unrelated events remain untouched", async () => {
    const [existing] = await db.insert(sessions).values({ startsAt: new Date("2026-12-12T09:00:00Z"), title: "МІНІ ВІНОЧКИ", location: "ресторан Тісто, сир і тітка Белла", capacity: 6, durationMin: 90, priceKop: 170000, status: "closed" }).returning();
    const [unrelated] = await db.insert(sessions).values({ startsAt: new Date("2026-12-28T09:00:00Z"), capacity: 5, priceKop: 100000 }).returning();
    const [unrelatedBooking] = await db.insert(bookings).values({ sessionId: unrelated.id, name: "Інша подія", phone: "test-unrelated", seats: 1, amountKop: 100000, status: "paid" }).returning();
    run();
    const stored = (await db.select().from(sessions).where(eq(sessions.id, existing.id)))[0];
    assert.equal(stored.priceKop, 180000);
    assert.equal(stored.capacity, 6);
    assert.equal(stored.durationMin, 90);
    assert.equal(stored.status, "closed");
    assert.deepEqual((await db.select().from(sessions).where(eq(sessions.id, unrelated.id)))[0], unrelated);
    assert.equal((await db.select().from(sessions)).length, 8);
    assert.deepEqual((await db.select().from(bookings).where(eq(bookings.id, unrelatedBooking.id)))[0], unrelatedBooking);
  });

  test("availability adjustment preserves paid and pending bookings and does not reset later sales or owner edits", async () => {
    run("scripts/update-december-2026-program.ts");
    const current = await listUpcomingSessions(db, now);
    const target = current[3];
    const guests = await db.insert(bookings).values([
      { sessionId: target.id, name: "Paid guest", phone: "availability-paid", seats: 2, amountKop: 580000, status: "paid" as const },
      { sessionId: target.id, name: "Pending guest", phone: "availability-pending", seats: 1, amountKop: 290000, status: "requested" as const },
    ]).returning();
    run();
    const adjusted = (await listUpcomingSessions(db, now))[3];
    assert.equal(adjusted.capacity, 6);
    assert.equal(adjusted.seatsLeft, 4);
    assert.deepEqual(await db.select().from(bookings).orderBy(bookings.phone), [...guests].sort((a, b) => a.phone.localeCompare(b.phone)));
    await db.update(bookings).set({ status: "paid" }).where(eq(bookings.id, guests[1].id));
    run();
    assert.equal((await listUpcomingSessions(db, now))[3].seatsLeft, 3);
    await db.update(sessions).set({ capacity: 5 }).where(eq(sessions.id, target.id));
    run();
    assert.equal((await listUpcomingSessions(db, now))[3].seatsLeft, 2);
  });

  test("availability conflict rolls back every capacity change and preserves bookings", async () => {
    run("scripts/update-december-2026-program.ts");
    const current = await listUpcomingSessions(db, now);
    const [guest] = await db.insert(bookings).values({ sessionId: current[3].id, name: "Paid guest", phone: "availability-conflict", seats: 7, amountKop: 2030000, status: "paid" }).returning();
    assert.throws(() => run(), /Availability exceeds ten places/);
    const after = await listUpcomingSessions(db, now);
    assert.ok(after.every(s => s.capacity === 10));
    assert.deepEqual((await db.select().from(bookings))[0], guest);
    assert.equal((await db.select().from(siteSettings).where(eq(siteSettings.key, "december-2026-availability-2026-12-07"))).length, 0);
  });

  test("availability adjustment refuses missing or duplicate target sessions atomically", async () => {
    for (const duplicate of [false, true]) {
      await db.execute(sql`truncate bookings, sessions, site_settings`);
      run("scripts/update-december-2026-program.ts");
      const target = (await listUpcomingSessions(db, now))[3];
      if (duplicate) {
        await db.insert(sessions).values({ ...target, id: undefined });
      } else {
        await db.update(sessions).set({ status: "closed" }).where(eq(sessions.id, target.id));
      }
      assert.throws(() => run("scripts/update-december-2026-availability.ts"), /Review availability target/);
      assert.ok((await db.select().from(sessions)).every(s => s.capacity === 10));
      assert.equal((await db.select().from(siteSettings).where(eq(siteSettings.key, "december-2026-availability-2026-12-07"))).length, 0);
    }
  });

  test("duplicate target sessions abort atomically instead of moving or splitting guests", async () => {
    const duplicates = await db.insert(sessions).values([0, 1].map(() => ({ startsAt: new Date("2026-12-19T09:00:00Z"), title: "КЛАСИЧНІ ВІНОЧКИ", location: "кафе Матільда", capacity: 8, priceKop: 290000 }))).returning();
    const [booking] = await db.insert(bookings).values({ sessionId: duplicates[0].id, name: "Тест", phone: "test-conflict", seats: 1, amountKop: 290000, status: "paid" }).returning();
    assert.throws(() => run(), /Duplicate restaurant workshop/);
    assert.deepEqual(await db.select().from(sessions), duplicates);
    assert.deepEqual((await db.select().from(bookings))[0], booking);
    assert.equal((await db.select().from(siteSettings)).length, 0);
  });

  test("an upgrade directly from the original five sessions hides both replaced December 12 formats without moving their guests", async () => {
    const rows = await db.insert(sessions).values([
      { startsAt: new Date("2026-12-05T09:00:00Z"), capacity: 10, priceKop: 290000 },
      { startsAt: new Date("2026-12-12T09:00:00Z"), capacity: 10, priceKop: 290000 },
      { startsAt: new Date("2026-12-12T12:00:00Z"), title: "УКРАЇНСЬКИЙ СОЛОМ’ЯНИЙ ПАВУК", durationMin: 0, capacity: 10, priceKop: 290000 },
      { startsAt: new Date("2026-12-19T09:00:00Z"), capacity: 10, priceKop: 290000 },
      { startsAt: new Date("2026-12-26T09:00:00Z"), capacity: 10, priceKop: 290000 },
    ]).returning();
    const [booking] = await db.insert(bookings).values({ sessionId: rows[2].id, name: "Історія", phone: "test-original", seats: 1, amountKop: 290000, status: "paid" }).returning();
    await db.insert(siteSettings).values({ key: "december-2026", value: "1" });
    run();
    assert.deepEqual(summary(await listUpcomingSessions(db, now)), expected);
    for (const previous of [rows[1], rows[2]]) {
      const stored = (await db.select().from(sessions).where(eq(sessions.id, previous.id)))[0];
      assert.equal(stored.status, "closed");
      assert.equal(stored.startsAt.toISOString(), previous.startsAt.toISOString());
    }
    assert.deepEqual((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0], booking);
    run("scripts/seed-december-2026.ts");
    assert.deepEqual(summary(await listUpcomingSessions(db, now)), expected);
  });

  for (const fields of [
    { title: "РІЗДВЯНИЙ ВІНОК", location: "кафе Матільда" },
    { title: "КЛАСИЧНІ ВІНОЧКИ", location: "Matilda · провулок Чеховський, 4, Київ" },
  ]) test(`partially edited legacy title/venue is reused: ${fields.title} / ${fields.location}`, async () => {
    const [old] = await db.insert(sessions).values({ ...fields, startsAt: new Date("2026-12-19T09:00:00Z"), capacity: 8, priceKop: 290000 }).returning();
    const [booking] = await db.insert(bookings).values({ sessionId: old.id, name: "Тест", phone: "test-mixed", seats: 1, amountKop: 290000, status: "paid" }).returning();
    run();
    const current = await listUpcomingSessions(db, now);
    assert.deepEqual(summary(current), expected);
    assert.equal(current[2].id, old.id);
    assert.equal(current[2].capacity, 6);
    assert.equal(current[2].seatsLeft, 5);
    assert.deepEqual((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0], booking);
  });

});
