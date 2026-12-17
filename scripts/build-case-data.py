"""Build public aggregates from the private KirimLaju and Gayanara archives."""

import argparse
from collections import defaultdict
import csv
from datetime import date
from io import TextIOWrapper
import json
from pathlib import Path
from zipfile import ZipFile


def rows(archive, name):
    with archive.open(name + '.csv') as raw:
        yield from csv.DictReader(TextIOWrapper(raw, encoding='utf-8-sig', newline=''))


def logistics(archive):
    routes = {
        row['route_id']: [row['origin_city'], row['destination_city']]
        for row in rows(archive, 'routes')
    }
    groups = defaultdict(lambda: dict(
        shipments=0, delivered=0, inTransit=0, returned=0, lost=0,
        comparable=0, onTime=0,
    ))
    statuses = {'delivered': 'delivered', 'in_transit': 'inTransit', 'returned': 'returned', 'lost': 'lost'}
    for row in rows(archive, 'shipments'):
        origin, destination = routes[row['route_id']]
        key = row['pickup_date'][:7], row['service_type'], origin, destination
        group = groups[key]
        group['shipments'] += 1
        group[statuses[row['status']]] += 1
        if row['status'] == 'delivered' and row['actual_delivery'] and row['estimated_delivery']:
            group['comparable'] += 1
            if date.fromisoformat(row['actual_delivery']) <= date.fromisoformat(row['estimated_delivery']):
                group['onTime'] += 1

    return [dict(month=month, service=service, origin=origin, destination=destination, **totals)
            for (month, service, origin, destination), totals in sorted(groups.items())]


def retail(archive):
    category_labels = {
        'Atasan Wanita': "Women's tops", 'Bawahan Wanita': "Women's bottoms",
        'Atasan Pria': "Men's tops", 'Bawahan Pria': "Men's bottoms",
        'Outwear': 'Outerwear', 'Aksesoris': 'Accessories',
    }
    products = {
        row['product_id']: (category_labels[row['sub_category']], row['brand'])
        for row in rows(archive, 'products')
    }
    orders = {
        row['order_id']: row['order_date'][:7]
        for row in rows(archive, 'orders') if row['order_status'] == 'delivered'
    }
    groups = defaultdict(lambda: dict(revenue=0, units=0, order_ids=set()))
    for row in rows(archive, 'order_items'):
        order_id = row['order_id']
        if order_id not in orders:
            continue
        month = orders[order_id]
        category, brand = products[row['product_id']]
        for key in ((month, '', ''), (month, category, ''), (month, category, brand)):
            group = groups[key]
            group['units'] += int(row['quantity'])
            group['revenue'] += int(row['subtotal_idr'])
            group['order_ids'].add(order_id)

    return [dict(month=month, category=category, brand=brand, revenue=totals['revenue'],
                 units=totals['units'], orders=len(totals['order_ids']))
            for (month, category, brand), totals in sorted(groups.items())]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kirimlaju_zip', type=Path)
    parser.add_argument('gayanara_zip', type=Path)
    args = parser.parse_args()
    output = Path(__file__).resolve().parents[1] / 'public' / 'assets' / 'data'
    output.mkdir(parents=True, exist_ok=True)
    for name, archive, aggregate in (
        ('kirimlaju', args.kirimlaju_zip, logistics), ('gayanara', args.gayanara_zip, retail)
    ):
        with ZipFile(archive) as source:
            data = aggregate(source)
        columns = list(data[0])
        payload = dict(columns=columns, rows=[[row[key] for key in columns] for row in data])
        (output / f'{name}.json').write_text(json.dumps(payload, separators=(',', ':')) + '\n', encoding='utf-8')
        print(f'{name}: {len(data):,} aggregate rows')


if __name__ == '__main__':
    main()
