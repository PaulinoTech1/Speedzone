import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateTestDriveFields, type TestDriveFields } from "@/lib/test-drive-validation";

const request: TestDriveFields = {
  name: "Sample Driver",
  email: "driver@example.com",
  phone: "5085550110",
  vehicle: "Toyota",
  date: "2026-12-12",
  time: "5:30 PM",
  notes: "",
};

describe("updated dealership appointment hours", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 10, 12));
  });
  afterEach(() => vi.useRealTimers());

  it("accepts the new 5:30 PM Saturday request slot", () => {
    expect(validateTestDriveFields(request)).toBeNull();
  });
  it("accepts a Sunday request for dealership confirmation", () => {
    expect(validateTestDriveFields({ ...request, date: "2026-12-13" })).toBeNull();
  });
  it("continues rejecting unavailable slots and expired dates", () => {
    expect(validateTestDriveFields({ ...request, time: "6:30 PM" })).not.toBeNull();
    expect(validateTestDriveFields({ ...request, date: "2026-12-09" })).not.toBeNull();
  });
});
