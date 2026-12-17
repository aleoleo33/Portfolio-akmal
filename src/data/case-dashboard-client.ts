import { element, metrics, number, percent, rupiah, sum, tableRows } from './dashboard-ui';

type Logistics = {
  month: string; service: string; origin: string; destination: string;
  shipments: number; delivered: number; inTransit: number; returned: number;
  lost: number; comparable: number; onTime: number;
};
type Retail = { month: string; category: string; brand: string; revenue: number; units: number; orders: number };
type Row = Logistics | Retail;
type PackedRows = { columns: string[]; rows: (number | string)[][] };

const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const displayMonth = (month: string) => monthName.format(new Date(`${month}-01T00:00:00Z`));
const rate = (value: number, total: number) => total > 0 ? percent.format(value / total) : '—';
const count = (value: number) => number.format(value);
const serviceLabels: Record<string, string> = { regular: 'Regular', express: 'Express', same_day: 'Same day' };

function groupBy<T>(rows: T[], key: (row: T) => string) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const name = key(row);
    const group = groups.get(name);
    if (group) group.push(row);
    else groups.set(name, [row]);
  }
  return [...groups];
}

function addOptions(select: HTMLSelectElement, values: string[], labels: Record<string, string> = {}) {
  for (const value of [...new Set(values)].filter(Boolean).sort()) {
    const option = element('option', labels[value] ?? value);
    option.value = value;
    select.append(option);
  }
}

function timeline(first: string, last: string) {
  const month = new Date(`${first}-01T00:00:00Z`);
  const months: string[] = [];
  while (month.toISOString().slice(0, 7) <= last) {
    months.push(month.toISOString().slice(0, 7));
    month.setUTCMonth(month.getUTCMonth() + 1);
  }
  return months;
}

function view(root: HTMLElement) {
  const target = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const kpis = target<HTMLDListElement>('[data-kpis]');
  const trend = target('[data-trend]');
  const trendAxis = target('[data-trend-axis]');
  const trendNote = target('[data-trend-note]');
  const trendRows = target<HTMLTableSectionElement>('[data-trend-rows]');
  const breakdown = target('[data-breakdown]');
  const breakdownNote = target('[data-breakdown-note]');
  const rows = target<HTMLTableSectionElement>('[data-case-rows]');
  const tableNote = target('[data-case-table-note]');

  return {
    kpis,
    trend<T extends Row>(months: string[], data: T[], value: (item: T) => number, format: (value: number) => string) {
      const totals = new Map(groupBy(data, row => row.month).map(([month, items]) => [month, sum(items.map(value))]));
      const points = months.map(month => ({ month, total: totals.get(month) ?? 0 }));
      const max = Math.max(0, ...points.map(point => point.total));
      const peak = points.find(point => point.total === max);
      trendNote.textContent = max && peak ? `Peak in ${displayMonth(peak.month)} · ${format(max)}` : 'No activity in this selection.';
      trend.style.setProperty('--months', String(points.length));
      trend.replaceChildren(...points.map(point => {
        const bar = element('span');
        bar.className = 'case-trend-bar';
        bar.title = `${displayMonth(point.month)} · ${format(point.total)}`;
        bar.style.setProperty('--bar-height', `${max ? point.total / max * 100 : 0}%`);
        return bar;
      }));
      const labels = [...new Set([months[0], months[Math.floor(months.length / 2)], months[months.length - 1]])];
      trendAxis.replaceChildren(...labels.map(month => element('span', displayMonth(month))));
      tableRows(trendRows, points.map(point => [displayMonth(point.month), format(point.total)]));
    },
    breakdown(title: string, note: string, values: { name: string; share: number; text: string; color: string }[]) {
      target('[data-breakdown-heading]').textContent = title;
      breakdownNote.textContent = note;
      breakdown.replaceChildren(...values.map(value => {
        const row = element('div');
        row.className = 'case-breakdown-row';
        const track = element('span');
        track.className = 'bar-track';
        track.setAttribute('aria-hidden', 'true');
        const fill = element('span');
        fill.className = 'bar-fill';
        fill.style.setProperty('--segment-color', value.color);
        fill.style.setProperty('--share', `${value.share * 100}%`);
        track.append(fill);
        row.append(element('span', value.name), element('strong', value.text), track);
        return row;
      }));
    },
    table(column: string, note: string, values: string[][]) {
      target('[data-breakdown-column]').textContent = column;
      tableNote.textContent = note;
      tableRows(rows, values);
    }
  };
}

function logisticsView(ui: ReturnType<typeof view>, months: string[], data: Logistics[]) {
  const totals = (rows: Logistics[]) => {
    const get = (key: 'shipments' | 'delivered' | 'inTransit' | 'returned' | 'lost' | 'onTime' | 'comparable') => sum(rows.map(row => row[key]));
    return { shipments: get('shipments'), delivered: get('delivered'), inTransit: get('inTransit'),
      returned: get('returned'), lost: get('lost'), onTime: get('onTime'), comparable: get('comparable') };
  };
  const total = totals(data);
  metrics(ui.kpis, [
    ['Shipments', count(total.shipments), 'By pickup date'],
    ['Delivered', rate(total.delivered, total.shipments), `${count(total.delivered)} delivered`],
    ['On-time delivery', rate(total.onTime, total.comparable), `${count(total.onTime)} of ${count(total.comparable)} with both dates`],
    ['Returned or lost', rate(total.returned + total.lost, total.shipments), `${count(total.returned + total.lost)} exceptions`]
  ]);
  ui.trend(months, data, row => row.shipments, count);
  const outcomes = [
    { name: 'Delivered', value: total.delivered, color: '#24765f' },
    { name: 'In transit', value: total.inTransit, color: '#5862a8' },
    { name: 'Returned', value: total.returned, color: '#ad6815' },
    { name: 'Lost', value: total.lost, color: '#b54d57' }
  ];
  ui.breakdown('Shipment outcomes', 'Share of shipments in the selection.', outcomes.map(({ name, value, color }) => ({
    name, color, share: total.shipments ? value / total.shipments : 0, text: `${count(value)} · ${rate(value, total.shipments)}`
  })));
  const routes = groupBy(data, row => `${row.origin} → ${row.destination}`)
    .map(([name, rows]) => ({ name, ...totals(rows) })).sort((a, b) => b.shipments - a.shipments);
  ui.table('Route', `${routes.length} routes ranked by shipment count. The on-time column shows the rate and its sample size.`, routes.map(route => [
    route.name, count(route.shipments), count(route.delivered),
    route.comparable ? `${rate(route.onTime, route.comparable)} (${count(route.comparable)})` : '—',
    count(route.returned + route.lost)
  ]));
  return `${count(total.shipments)} shipments. On-time delivery ${rate(total.onTime, total.comparable)}.`;
}

function retailView(ui: ReturnType<typeof view>, months: string[], data: Retail[], category: string) {
  const total = data.filter(row => row.category === category && row.brand === '');
  const gross = sum(total.map(row => row.revenue));
  const orders = sum(total.map(row => row.orders));
  const units = sum(total.map(row => row.units));
  metrics(ui.kpis, [
    ['Gross sales', rupiah(gross, true), 'Delivered merchandise'],
    ['Delivered orders', count(orders), 'Distinct orders'],
    ['Units sold', count(units), 'Delivered items'],
    ['Avg. merchandise per order', orders ? rupiah(Math.round(gross / orders), true) : '—', 'Gross sales ÷ delivered orders']
  ]);
  ui.trend(months, total, row => row.revenue, rupiah);
  const segments = category ? data.filter(row => row.category === category && row.brand)
    : data.filter(row => row.category && !row.brand);
  const ranking = groupBy(segments, row => category ? row.brand : row.category).map(([name, rows]) => ({
    name, revenue: sum(rows.map(row => row.revenue)), units: sum(rows.map(row => row.units)), orders: sum(rows.map(row => row.orders))
  })).sort((a, b) => b.revenue - a.revenue);
  ui.breakdown(category ? 'Sales by brand' : 'Sales by category', 'Top five groups by gross sales.', ranking.slice(0, 5).map(item => ({
    name: item.name, color: '#9a483c', share: gross ? item.revenue / gross : 0, text: `${rupiah(item.revenue, true)} · ${rate(item.revenue, gross)}`
  })));
  ui.table(category ? 'Brand' : 'Category', `${ranking.length} ${category ? 'brands' : 'categories'} ranked by gross sales.`, ranking.map(item => [
    item.name, rupiah(item.revenue), count(item.units), count(item.orders), rate(item.revenue, gross)
  ]));
  return `${rupiah(gross, true)} in gross sales from ${count(orders)} delivered orders.`;
}

export async function mountCaseDashboard(root: HTMLElement) {
  const name = root.dataset.caseDashboard;
  const logistics = name === 'kirimlaju';
  const loading = root.querySelector<HTMLElement>('[data-case-loading]')!;
  const year = root.querySelector<HTMLSelectElement>('[name="year"]')!;
  const group = root.querySelector<HTMLSelectElement>('[name="group"]')!;
  const origin = root.querySelector<HTMLSelectElement>('[name="origin"]');
  const period = root.querySelector<HTMLElement>('[data-case-period]')!;
  const status = root.querySelector<HTMLElement>('[data-case-status]')!;
  const ui = view(root);
  loading.hidden = false;

  try {
    const response = await fetch(`/assets/data/${name}.json`);
    if (!response.ok) throw new Error('Dataset unavailable');
    const payload: PackedRows = await response.json();
    const data = payload.rows.map(values => Object.fromEntries(payload.columns.map((column, index) => [column, values[index]])) as Row);
    const months = timeline(data[0].month, data[data.length - 1].month);
    const years = months.map(month => month.slice(0, 4));
    addOptions(year, years);
    const latestYear = years[years.length - 1];
    const lastFullYear = months[months.length - 1].endsWith('-12') ? latestYear : String(Number(latestYear) - 1);
    year.value = years.includes(lastFullYear) ? lastFullYear : latestYear;
    if (logistics && origin) {
      addOptions(group, (data as Logistics[]).map(row => row.service), serviceLabels);
      addOptions(origin, (data as Logistics[]).map(row => row.origin));
    } else {
      addOptions(group, (data as Retail[]).map(row => row.category));
    }

    function update() {
      const selected = months.filter(month => month.startsWith(year.value));
      const items = data.filter(row => row.month.startsWith(year.value));
      period.textContent = selected.length === 1 ? displayMonth(selected[0])
        : `${displayMonth(selected[0])} – ${displayMonth(selected[selected.length - 1])}`;
      if (logistics) {
        const shipments = (items as Logistics[]).filter(row => (!group.value || row.service === group.value) && (!origin?.value || row.origin === origin.value));
        status.textContent = `${period.textContent}. ${logisticsView(ui, selected, shipments)}`;
      } else {
        status.textContent = `${period.textContent}. ${retailView(ui, selected, items as Retail[], group.value)}`;
      }
    }

    update();
    for (const input of [year, group, origin]) input?.addEventListener('change', update);
    root.querySelectorAll<HTMLElement>('[hidden]').forEach(section => { section.hidden = false; });
    loading.hidden = true;
  } catch {
    loading.textContent = 'The dashboard data could not load. Refresh to try again.';
  }
}
