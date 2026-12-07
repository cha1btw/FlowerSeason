import { kyivDateParts, kyivLocalToUtc } from "../time.ts";
import type { SessionWithAvailability } from "./service.ts";
import { DECEMBER_2026_PROGRAM } from "./december-2026-program.ts";

// Sample dates shown while no database is connected. They are always in the
// next December still ahead of us, so the page never looks stale.
export function demoSessions(now: Date = new Date()): SessionWithAvailability[] {
  const today = kyivDateParts(now);
  const lastDay = Math.max(...DECEMBER_2026_PROGRAM.map(row => row.day));
  const year = today.month === 12 && today.day > lastDay ? today.year + 1 : today.year;
  const rows = DECEMBER_2026_PROGRAM;

  return rows.flatMap((row) => {
    const startsAt = kyivLocalToUtc(year, 12, row.day, row.hour, 0);
    if (!startsAt) return [];
    return [
      {
        id: `demo-${row.day}-${row.hour}`,
        title: row.title,
        location: row.location,
        startsAt,
        durationMin: 120,
        capacity: 10,
        priceKop: row.priceKop,
        status: "open" as const,
        createdAt: now,
        seatsTaken: 0,
        seatsLeft: 10,
      },
    ];
  });
}
