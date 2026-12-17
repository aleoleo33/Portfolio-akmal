import { forecast, rfm, segments } from './dashboards.mjs';
import { compact, element, metrics, number, percent, rupiah, sum, tableRows } from './dashboard-ui';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function mountRfm(root: HTMLElement) {
  const lookback = root.querySelector<HTMLSelectElement>('[name="lookback"]')!;
  const selected = root.querySelector<HTMLSelectElement>('[name="segment"]')!;
  const kpis = root.querySelector<HTMLDListElement>('[data-kpis]')!;
  const bars = root.querySelector<HTMLElement>('[data-revenue-bars]')!;
  const mix = root.querySelector<HTMLElement>('[data-customer-mix]')!;
  const legend = root.querySelector<HTMLDListElement>('[data-segment-legend]')!;
  const rows = root.querySelector<HTMLTableSectionElement>('[data-rows]')!;
  const note = root.querySelector<HTMLElement>('[data-table-note]')!;
  const announcement = root.querySelector<HTMLElement>('[data-announcement]')!;
  const previous = root.querySelector<HTMLButtonElement>('[data-previous]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const pageIndicator = root.querySelector<HTMLElement>('[data-page]')!;
  root.querySelector('[data-segment-rules]')?.append(...segments.map(segment =>
    element('li', `${segment.name} — ${segment.detail}`)
  ));

  let page = 0;
  const pageSize = 8;
  const series = segments.map(segment => {
    const button = element('button');
    button.type = 'button';
    const amount = element('strong');
    const track = element('span');
    track.className = 'bar-track';
    track.setAttribute('aria-hidden', 'true');
    const fill = element('span');
    fill.className = 'bar-fill';
    fill.style.setProperty('--segment-color', segment.color);
    track.append(fill);
    button.append(element('span', segment.name), amount, track);
    button.addEventListener('click', () => {
      selected.value = selected.value === segment.name ? 'All segments' : segment.name;
      resetPage();
    });
    const slice = element('span');
    slice.style.setProperty('--segment-color', segment.color);
    const entry = element('div');
    const label = element('dt', segment.name);
    label.style.setProperty('--segment-color', segment.color);
    const share = element('dd');
    entry.append(label, share);
    bars.append(button);
    mix.append(slice);
    legend.append(entry);
    return { segment, button, amount, fill, slice, share };
  });

  function update() {
    const all = rfm(Number(lookback.value));
    const filtered = selected.value === 'All segments' ? all : all.filter(customer => customer.segment === selected.value);
    const revenue = sum(filtered.map(customer => customer.revenue));
    metrics(kpis, [
      ['Active customers', number.format(filtered.length), 'At least one order'],
      ['Total revenue', rupiah(revenue, true), 'In the selected lookback'],
      ['Orders per customer', filtered.length ? (sum(filtered.map(customer => customer.count)) / filtered.length).toFixed(1) : '—', 'Average frequency'],
      ['Days since last order', filtered.length ? number.format(Math.round(sum(filtered.map(customer => customer.recency)) / filtered.length)) : '—', 'Average recency']
    ]);
    const groups = series.map(item => {
      const members = all.filter(customer => customer.segment === item.segment.name);
      return { ...item, count: members.length, total: sum(members.map(customer => customer.revenue)) };
    });
    const max = Math.max(1, ...groups.map(group => group.total));
    for (const group of groups) {
      const customerShare = group.count / all.length || 0;
      group.amount.textContent = rupiah(group.total, true);
      group.button.setAttribute('aria-pressed', String(selected.value === group.segment.name));
      group.fill.style.setProperty('--share', `${group.total / max * 100}%`);
      group.slice.style.setProperty('--share', `${customerShare * 100}%`);
      group.share.textContent = `${group.count} · ${percent.format(customerShare)}`;
    }
    const start = page * pageSize;
    tableRows(rows, filtered.slice(start, start + pageSize).map(customer => [
      customer.id, customer.segment, `${customer.recency} d`, number.format(customer.count), rupiah(customer.revenue)
    ]), 'No customers match these filters.');
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    previous.disabled = page === 0;
    next.disabled = page + 1 >= pages;
    pageIndicator.textContent = `Page ${page + 1} of ${pages}`;
    note.textContent = filtered.length
      ? `${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length} customers, sorted by revenue.`
      : '0 customers in this segment and lookback.';
    announcement.textContent = `${selected.value}. ${note.textContent}`;
  }

  function resetPage() {
    page = 0;
    update();
  }

  lookback.addEventListener('change', resetPage);
  selected.addEventListener('change', resetPage);
  previous.addEventListener('click', () => { page--; update(); });
  next.addEventListener('click', () => { page++; update(); });
  update();
}

function drawChart(svg: SVGSVGElement, actual: number[], projected: number[]) {
  const width = Math.round(svg.getBoundingClientRect().width);
  if (width === 0) return;
  const height = 286;
  const left = 44;
  const right = width - 11;
  const top = 12;
  const bottom = height - 29;
  const ticks = 4;
  const all = [...actual, ...projected];
  const unit = 25_000_000;
  const step = Math.ceil(Math.max(...all) / ticks / unit) * unit;
  const x = (index: number) => left + index / (all.length - 1) * (right - left);
  const y = (value: number) => bottom - value / (step * ticks) * (bottom - top);
  const cutoff = x(actual.length - 1);

  function add(tag: string, attrs: Record<string, string | number>, content?: string) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (content !== undefined) node.textContent = content;
    svg.append(node);
    return node;
  }

  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-label', `Revenue by month. Actual from January to December 2025. Forecast through ${months[projected.length - 1]} 2026. Forecast values are listed in the table below.`);
  add('rect', { x: cutoff, y: top, width: right - cutoff, height: bottom - top, class: 'forecast-shade' });
  for (let i = 0; i <= ticks; i++) {
    const coordinate = y(i * step);
    add('line', { x1: left, x2: right, y1: coordinate, y2: coordinate, class: 'forecast-grid' });
    add('text', { x: left - 7, y: coordinate + 4, 'text-anchor': 'end', class: 'forecast-axis' }, compact.format(i * step));
  }
  const tickSpacing = width < 500 ? 6 : 3;
  for (let i = 0; i < all.length; i += tickSpacing) {
    const label = i % 12 === 0 ? `Jan ’${i === 0 ? '25' : '26'}` : months[i % 12];
    add('text', { x: x(i), y: bottom + 19, 'text-anchor': 'middle', class: 'forecast-axis' }, label);
  }
  const points = (values: number[], offset: number) => values.map((value, i) => `${x(i + offset)},${y(value)}`).join(' ');
  add('polyline', { points: points(actual, 0), class: 'forecast-actual' });
  add('polyline', { points: points([actual[actual.length - 1], ...projected], actual.length - 1), class: 'forecast-projected' });
  all.forEach((value, index) => {
    const historical = index < actual.length;
    const point = add('circle', { cx: x(index), cy: y(value), r: width < 500 ? 3 : 4, fill: `var(--data-${historical ? 'actual' : 'forecast'})` });
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    title.textContent = `${months[index % 12]} ${historical ? 2025 : 2026} · ${rupiah(value)}`;
    point.append(title);
  });
}

function mountForecast(root: HTMLElement) {
  const category = root.querySelector<HTMLSelectElement>('[name="category"]')!;
  const scenario = root.querySelector<HTMLSelectElement>('[name="scenario"]')!;
  const horizon = root.querySelector<HTMLSelectElement>('[name="horizon"]')!;
  const kpis = root.querySelector<HTMLDListElement>('[data-kpis]')!;
  const svg = root.querySelector<SVGSVGElement>('[data-forecast-chart]')!;
  const rows = root.querySelector<HTMLTableSectionElement>('[data-rows]')!;
  const note = root.querySelector<HTMLElement>('[data-table-note]')!;
  const announcement = root.querySelector<HTMLElement>('[data-announcement]')!;
  let result: ReturnType<typeof forecast>;

  function renderChart() {
    drawChart(svg, result.actualRevenue, result.projected.map(month => month.revenue));
  }

  function update() {
    const count = Number(horizon.value);
    result = forecast(category.value, scenario.value, count);
    const revenue = sum(result.projected.map(month => month.revenue));
    const growth = revenue / sum(result.actualRevenue.slice(0, count)) - 1;
    const period = `Jan–${months[count - 1]} 2026`;
    metrics(kpis, [
      ['Forecast revenue', rupiah(revenue, true), period],
      ['Forecast units', number.format(sum(result.projected.map(month => month.units))), period],
      ['Revenue YoY', percent.format(growth), 'Vs. the same months in 2025'],
      ['Backtest error', percent.format(result.mape), 'MAPE · Jul–Dec 2025']
    ]);
    tableRows(rows, result.projected.map((month, i) => [
      `${months[i]} 2026`, number.format(month.units), rupiah(month.revenue), percent.format(month.revenue / result.actualRevenue[i] - 1)
    ]));
    note.textContent = `${category.selectedOptions[0].text} · ${scenario.selectedOptions[0].text} · ${period}`;
    announcement.textContent = `${note.textContent}. Forecast revenue ${rupiah(revenue)}.`;
    renderChart();
  }

  for (const select of [category, scenario, horizon]) select.addEventListener('change', update);
  update();
  new ResizeObserver(renderChart).observe(svg);
}

export function mountDashboard(root: HTMLElement) {
  if (root.dataset.dashboard === 'rfm') mountRfm(root);
  else mountForecast(root);
}
