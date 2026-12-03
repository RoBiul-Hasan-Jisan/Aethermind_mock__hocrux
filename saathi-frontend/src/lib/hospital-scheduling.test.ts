import { describe, expect, it } from "vitest";
import { monthGrid, shiftMonth, weekOf } from "./hospital-calendar";
import { timeForSerial } from "./hospital-scheduling";
import type { HDoctor } from "@/types/hospital";

const doc = { id: "d", startTime: "17:00", endTime: "21:00", maxSerials: 12 } as HDoctor;

describe("scheduling", () => {
  it("spreads serials evenly across visiting hours", () => {
    expect(timeForSerial(doc, 1)).toBe("17:00");
    expect(timeForSerial(doc, 2)).toBe("17:20");
    expect(timeForSerial(doc, 12)).toBe("20:40");
  });
});
describe("calendar", () => {
  it("builds month rows and weeks", () => {
    expect(monthGrid(2026, 10)).toHaveLength(5);
    expect(weekOf("2026-11-28")[0]).toBe("2026-11-22");
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
  });
});
