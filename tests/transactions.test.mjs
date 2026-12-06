import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeSummaryMetrics,
  DEFAULT_SORT,
  extractCategories,
  filterTransactions,
  formatINR,
  isValidTransaction,
  PAGE_SIZE,
  paginateTransactions,
  sortTransactions,
} from '../src/utils/transactions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.resolve(__dirname, '../public/data/transactions.json');
const transactions = JSON.parse(await fs.readFile(dataPath, 'utf8'));

test('dataset contains 240 valid transactions with unique IDs', () => {
  assert.equal(transactions.length, 240);
  assert.ok(transactions.every(isValidTransaction));
  const uniqueIds = new Set(transactions.map((t) => t.id));
  assert.equal(uniqueIds.size, 240);
});

test('extractCategories returns sorted unique categories', () => {
  assert.deepEqual(extractCategories(transactions), [
    'Electronics',
    'Fashion',
    'Home',
    'Office',
  ]);
});

test('computeSummaryMetrics matches ground-truth calculations on full dataset', () => {
  const metrics = computeSummaryMetrics(transactions);
  assert.equal(metrics.totalOrders, 240);
  assert.equal(metrics.paidRevenue, 611679);
  assert.equal(metrics.averagePaidOrder, 3823);
  assert.equal(metrics.refundedOrders, 22);
  assert.equal(formatINR(metrics.paidRevenue), '₹6,11,679');
  assert.equal(formatINR(metrics.averagePaidOrder), '₹3,823');
});

test('default sort orders by date descending and ID descending tie-break', () => {
  const sorted = sortTransactions(transactions, DEFAULT_SORT.key, DEFAULT_SORT.direction);
  assert.equal(sorted.length, 240);
  assert.deepEqual(
    sorted.slice(0, 7).map((r) => r.id),
    ['PR-1240', 'PR-1210', 'PR-1180', 'PR-1150', 'PR-1120', 'PR-1090', 'PR-1060']
  );
  assert.equal(sorted[0].date, '2026-11-30');
  assert.equal(sorted[sorted.length - 1].date, '2026-11-01');
  assert.equal(sorted[sorted.length - 1].id, 'PR-1001');
});

test('numeric sorting on amount and quantity works ascending and descending', () => {
  const ascAmount = sortTransactions(transactions, 'amount', 'asc');
  const descAmount = sortTransactions(transactions, 'amount', 'desc');
  assert.equal(ascAmount.length, 240);
  assert.equal(descAmount.length, 240);
  for (let i = 1; i < ascAmount.length; i += 1) {
    assert.ok(ascAmount[i].amount >= ascAmount[i - 1].amount);
    assert.ok(descAmount[i].amount <= descAmount[i - 1].amount);
  }

  const ascQty = sortTransactions(transactions, 'quantity', 'asc');
  const descQty = sortTransactions(transactions, 'quantity', 'desc');
  assert.equal(ascQty[0].quantity, 1);
  assert.equal(descQty[0].quantity, 5);
});

test('deterministic tie-breaking produces consistent ordering across sorts', () => {
  const firstRun = sortTransactions(transactions, 'category', 'asc').map((r) => r.id);
  const secondRun = sortTransactions([...transactions].reverse(), 'category', 'asc').map((r) => r.id);
  assert.deepEqual(firstRun, secondRun);
});

test('search trims whitespace and matches case-insensitively', () => {
  const match = filterTransactions(transactions, { search: '  pr-1240  ', category: 'All', status: 'All' });
  assert.equal(match.length, 1);
  assert.equal(match[0].id, 'PR-1240');

  const empty = filterTransactions(transactions, { search: 'NONEXISTENT-999', category: 'All', status: 'All' });
  assert.equal(empty.length, 0);
  const emptyMetrics = computeSummaryMetrics(empty);
  assert.deepEqual(emptyMetrics, {
    paidRevenue: 0,
    totalOrders: 0,
    averagePaidOrder: 0,
    refundedOrders: 0,
  });
  assert.ok(!Number.isNaN(emptyMetrics.averagePaidOrder));
});

test('combined category and status filters match AND logic and metric formulas', () => {
  const electronicsPaid = filterTransactions(transactions, {
    search: '',
    category: 'Electronics',
    status: 'Paid',
  });
  assert.equal(electronicsPaid.length, 50);
  assert.ok(electronicsPaid.every((r) => r.category === 'Electronics' && r.status === 'Paid'));

  const metrics = computeSummaryMetrics(electronicsPaid);
  assert.equal(metrics.totalOrders, 50);
  assert.equal(metrics.paidRevenue, 207706);
  assert.equal(metrics.averagePaidOrder, 4154);
  assert.equal(metrics.refundedOrders, 0);

  const fashionRefunded = filterTransactions(transactions, {
    search: '',
    category: 'Fashion',
    status: 'Refunded',
  });
  assert.equal(fashionRefunded.length, 10);
  assert.deepEqual(computeSummaryMetrics(fashionRefunded), {
    paidRevenue: 0,
    totalOrders: 10,
    averagePaidOrder: 0,
    refundedOrders: 10,
  });
});

test('pagination covers all 240 records across 24 pages without duplicates or gaps', () => {
  const sorted = sortTransactions(transactions, 'date', 'desc');
  const seen = new Set();
  for (let page = 1; page <= 24; page += 1) {
    const result = paginateTransactions(sorted, page, PAGE_SIZE);
    assert.equal(result.pageRows.length, 10);
    assert.equal(result.totalPages, 24);
    assert.equal(result.startIndex, (page - 1) * 10 + 1);
    assert.equal(result.endIndex, page * 10);
    for (const row of result.pageRows) {
      seen.add(row.id);
    }
  }
  assert.equal(seen.size, 240);

  const clamped = paginateTransactions(sorted, 99, PAGE_SIZE);
  assert.equal(clamped.safePage, 24);

  const emptyPaginated = paginateTransactions([], 1, PAGE_SIZE);
  assert.equal(emptyPaginated.totalPages, 0);
  assert.equal(emptyPaginated.startIndex, 0);
  assert.equal(emptyPaginated.endIndex, 0);
});
