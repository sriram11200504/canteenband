/**
 * Detects the first customer to complete a burst of `k` orders within strictly
 * less than `windowMins` minutes.
 *
 * Time Complexity: O(N), where N is `orders.length`.
 *   Each order is processed once in O(1) time: parsing "HH:MM" is constant time,
 *   Map lookup and array push are O(1) amortized, and checking the (k - 1)-th
 *   preceding order for that customer is a single O(1) array index lookup.
 *
 * Space Complexity: O(N) in the worst case.
 *   We store each order's timestamp in its customer's list (at most N timestamps
 *   total across all customers).
 *
 * @param {{ customerId: string, time: string }[]} orders
 * @param {number} k
 * @param {number} windowMins
 * @returns {string | null}
 */
export function firstBurstCustomer(orders, k, windowMins) {
  if (!Array.isArray(orders) || orders.length === 0 || k < 1 || windowMins <= 0) {
    return null;
  }

  const customerTimestamps = new Map();

  for (const order of orders) {
    const [hoursStr, minsStr] = order.time.split(":");
    const mins = Number(hoursStr) * 60 + Number(minsStr);

    let times = customerTimestamps.get(order.customerId);
    if (!times) {
      times = [];
      customerTimestamps.set(order.customerId, times);
    }

    times.push(mins);

    // Since orders are sorted by time, the tightest k-order window ending at
    // the current order is formed by the last k orders of this customer.
    if (times.length >= k) {
      const windowStartMins = times[times.length - k];
      if (mins - windowStartMins < windowMins) {
        return order.customerId;
      }
    }
  }

  return null;
}
