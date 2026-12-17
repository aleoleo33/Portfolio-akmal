export const number = new Intl.NumberFormat('en-US');
export const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
export const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
export const rupiah = (amount: number, abbreviated = false) => `Rp ${(abbreviated ? compact : number).format(amount)}`;
export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function metrics(container: HTMLDListElement, values: [label: string, value: string, note: string][]) {
  container.replaceChildren(...values.map(([label, value, note]) => {
    const item = element('div');
    const description = element('dd');
    description.append(element('strong', value), element('span', note));
    item.append(element('dt', label), description);
    return item;
  }));
}

export function tableRows(container: HTMLTableSectionElement, rows: string[][], empty = 'No records match these filters.') {
  if (rows.length === 0) {
    const cell = element('td', empty);
    cell.colSpan = container.closest('table')?.tHead?.rows[0].cells.length ?? 1;
    const row = element('tr');
    row.append(cell);
    container.replaceChildren(row);
    return;
  }
  container.replaceChildren(...rows.map(values => {
    const row = element('tr');
    row.append(...values.map(value => element('td', value)));
    return row;
  }));
}
