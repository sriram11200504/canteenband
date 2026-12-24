import assert from "node:assert/strict";
import test from "node:test";
import { firstBurstCustomer } from "./burstOrders.js";

test("returns customer whose burst completes earliest even if another started earlier", () => {
  const orders = [
    { customerId: "A", time: "12:00" },
    { customerId: "B", time: "12:01" },
    { customerId: "A", time: "12:04" },
    { customerId: "B", time: "12:05" },
    { customerId: "B", time: "12:06" },
    { customerId: "A", time: "12:09" },
  ];
  assert.equal(firstBurstCustomer(orders, 3, 10), "B");
});

test("excludes orders where difference equals windowMins (strictly less than)", () => {
  const orders = [
    { customerId: "A", time: "12:00" },
    { customerId: "A", time: "12:05" },
    { customerId: "A", time: "12:10" },
  ];
  assert.equal(firstBurstCustomer(orders, 3, 10), null);

  // 12:00 to 12:09 is 9 minutes (< 10), so it should trigger
  const withinWindow = [
    { customerId: "A", time: "12:00" },
    { customerId: "A", time: "12:05" },
    { customerId: "A", time: "12:09" },
  ];
  assert.equal(firstBurstCustomer(withinWindow, 3, 10), "A");
});

test("handles k = 1 and empty orders edge cases", () => {
  assert.equal(firstBurstCustomer([], 1, 10), null);
  assert.equal(
    firstBurstCustomer(
      [
        { customerId: "A", time: "08:00" },
        { customerId: "B", time: "08:01" },
      ],
      1,
      10
    ),
    "A"
  );
});

test("handles sliding window after an earlier non-bursting order", () => {
  // First 3 orders of A span 11 minutes (10:00..10:11), not a burst.
  // Next 3 orders of A (10:08, 10:11, 10:15) span 7 minutes (< 10), so A bursts at 10:15.
  const orders = [
    { customerId: "A", time: "10:00" },
    { customerId: "A", time: "10:08" },
    { customerId: "A", time: "10:11" },
    { customerId: "A", time: "10:15" },
  ];
  assert.equal(firstBurstCustomer(orders, 3, 10), "A");
});

test("handles multiple same-minute orders and windowMins = 1", () => {
  const orders = [
    { customerId: "X", time: "09:00" },
    { customerId: "Y", time: "09:01" },
    { customerId: "Y", time: "09:01" },
    { customerId: "X", time: "09:01" },
  ];
  // With windowMins = 1, only same-minute orders (diff 0 < 1) count
  assert.equal(firstBurstCustomer(orders, 2, 1), "Y");
});
