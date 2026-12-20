export const segments = [
  { name: 'Champions', color: '#24765f', detail: 'Bought within 45 days and placed 4+ orders in the window.' },
  { name: 'Loyal', color: '#5862a8', detail: 'Bought within 90 days and placed 2+ orders in the window.' },
  { name: 'New & recent', color: '#ad6815', detail: 'Bought within 60 days and did not meet the repeat-order rules.' },
  { name: 'At risk', color: '#b54d57', detail: 'Remaining customers with orders in the lookback window.' }
];

const profiles = [
  { size: 14, last: 5, gap: 11, orders: 7, value: 720000 },
  { size: 19, last: 34, gap: 21, orders: 5, value: 420000 },
  { size: 13, last: 8, gap: 70, orders: 1, value: 225000 },
  { size: 17, last: 67, gap: 40, orders: 3, value: 310000 }
];
let nextCustomer = 1;
const customers = profiles.flatMap(profile => Array.from({ length: profile.size }, (_, index) => {
  const id = nextCustomer++;
  return {
    id: 'C-' + String(id).padStart(3, '0'),
    orders: Array.from({ length: profile.orders + (id % 4 === 0 ? 1 : 0) }, (_, order) => ({
      daysAgo: profile.last + (index * 7 % 27) + order * profile.gap + (id % 5),
      amount: profile.value + (id % 8) * 23500 + (order % 4) * 36000
    }))
  };
}));

export function rfm(window) {
  return customers.flatMap(customer => {
    const orders = customer.orders.filter(order => order.daysAgo <= window);
    if (orders.length === 0) return [];
    const recency = orders[0].daysAgo;
    const count = orders.length;
    const segment = recency <= 45 && count >= 4 ? 'Champions'
      : recency <= 90 && count >= 2 ? 'Loyal'
      : recency <= 60 ? 'New & recent' : 'At risk';
    return [{
      id: customer.id, recency, count, segment,
      revenue: orders.reduce((sum, order) => sum + order.amount, 0)
    }];
  }).sort((a, b) => b.revenue - a.revenue);
}

export const inventory = {
  essentials: {
    price: 125000,
    previous: [740, 706, 780, 813, 856, 875, 908, 909, 960, 1011, 1080, 1160],
    actual: [805, 787, 859, 892, 930, 985, 1010, 997, 1065, 1102, 1210, 1320]
  },
  seasonal: {
    price: 210000,
    previous: [251, 237, 290, 360, 413, 435, 370, 326, 349, 465, 585, 664],
    actual: [282, 249, 304, 416, 453, 469, 390, 396, 375, 506, 660, 775]
  }
};

export const scenarios = { conservative: -.08, baseline: 0, upside: .08 };
const sum = values => values.reduce((total, value) => total + value, 0);

export function forecast(category, scenario, horizon) {
  const lines = category === 'all' ? Object.values(inventory) : [inventory[category]];
  const monthly = (field, i) => sum(lines.map(line => line[field][i] * line.price));
  const previous = lines[0].previous.map((_, i) => monthly('previous', i));
  const actualRevenue = lines[0].actual.map((_, i) => monthly('actual', i));
  const growth = sum(actualRevenue.slice(6)) / sum(previous.slice(6));
  const trainingGrowth = sum(actualRevenue.slice(0, 6)) / sum(previous.slice(0, 6));
  const mape = sum(actualRevenue.slice(6).map((value, index) =>
    Math.abs(value - previous[index + 6] * trainingGrowth) / value
  )) / 6;
  const projected = actualRevenue.slice(0, horizon).map((_, index) => {
    const units = lines.map(line => Math.round(line.actual[index] * growth * (1 + scenarios[scenario])));
    return { units: sum(units), revenue: sum(units.map((count, i) => count * lines[i].price)) };
  });
  return { actualRevenue, projected, mape };
}
