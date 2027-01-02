// Feature: Vendor Insights: 2417864

/*Exclude cancelled orders from analytics*/
export function getValidOrders(orders = []) {
  return orders.filter((order) => order.status !== "Cancelled");
}

/*Format an hour (0–23) into a readable 12-hour label (14 -> "2 PM").*/
export function formatHour(hour) {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

/* Aggregate item quantities and revenue to find best sellers*/
export function calculateBestSellers(orders = [], limit = 5) {
  const valid = getValidOrders(orders);
  const map = new Map();

  for (const order of valid) {
    for (const item of order.items ?? []) {
      const key = item.itemId || item.name;
      const current = map.get(key) ?? {
        key,
        name: item.name,
        qty: 0,
        revenue: 0,
      };
      const qty = Number(item.qty) || 0;
      const price = Number(item.price) || 0;

      current.qty += qty;
      current.revenue += qty * price;
      map.set(key, current);
    }
  }

  return Array.from(map.values())
    .map((entry) => ({
      ...entry,
      revenue: Math.round(entry.revenue * 100) / 100,
    }))
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, limit);
}

/*Count how many orders were placed in each hour of the day (0–23)*/
export function calculateBusyHours(orders = []) {
  const valid = getValidOrders(orders);
  const counts = Array(24).fill(0);

  for (const order of valid) {
    const ms = order.createdAt?.toMillis?.();
    if (typeof ms !== "number") continue;
    const hour = new Date(ms).getHours();
    counts[hour] += 1;
  }

  return counts.map((count, hour) => ({
    hour,
    label: formatHour(hour),
    count,
  }));
}

/*Summary KPI numbers for the shop owner*/
export function calculateSummary(orders = []) {
  const valid = getValidOrders(orders);
  const totalOrders = valid.length;
  const totalRevenue = valid.reduce(
    (sum, o) => sum + (Number(o.total) || 0),
    0,
  );
  const totalItemsSold = valid.reduce(
    (sum, o) =>
      sum + (o.items ?? []).reduce((s, i) => s + (Number(i.qty) || 0), 0),
    0,
  );

  return {
    totalOrders,
    totalItemsSold,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
  };
}
