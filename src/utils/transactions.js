export const PAGE_SIZE = 10;

export const STATUS_OPTIONS = ['All', 'Paid', 'Pending', 'Refunded'];

export const DEFAULT_SORT = {
  key: 'date',
  direction: 'desc',
};

export const TABLE_COLUMNS = [
  { key: 'id', label: 'Order ID', defaultDirection: 'asc' },
  { key: 'date', label: 'Date', defaultDirection: 'desc' },
  { key: 'category', label: 'Category', defaultDirection: 'asc' },
  { key: 'status', label: 'Status', defaultDirection: 'asc' },
  { key: 'quantity', label: 'Quantity', defaultDirection: 'desc' },
  { key: 'amount', label: 'Amount', defaultDirection: 'desc' },
];

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const COUNT_FORMATTER = new Intl.NumberFormat('en-IN');

export function formatINR(value) {
  const safeValue = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return INR_FORMATTER.format(safeValue);
}

export function formatCount(value) {
  const safeValue = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return COUNT_FORMATTER.format(safeValue);
}

export function isValidTransaction(row) {
  if (!row || typeof row !== 'object') return false;
  return (
    typeof row.id === 'string' &&
    row.id.trim().length > 0 &&
    typeof row.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(row.date) &&
    typeof row.category === 'string' &&
    row.category.trim().length > 0 &&
    typeof row.status === 'string' &&
    row.status.trim().length > 0 &&
    typeof row.quantity === 'number' &&
    Number.isInteger(row.quantity) &&
    row.quantity > 0 &&
    typeof row.amount === 'number' &&
    Number.isFinite(row.amount) &&
    row.amount >= 0
  );
}

export function extractCategories(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const unique = new Set();
  for (const row of rows) {
    if (row?.category) unique.add(row.category);
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b, 'en'));
}

export function filterTransactions(rows, { search = '', category = 'All', status = 'All' }) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const normalizedSearch = search.trim().toLowerCase();

  return rows.filter((row) => {
    if (normalizedSearch && !row.id.toLowerCase().includes(normalizedSearch)) {
      return false;
    }
    if (category !== 'All' && row.category !== category) {
      return false;
    }
    if (status !== 'All' && row.status !== status) {
      return false;
    }
    return true;
  });
}

export function computeSummaryMetrics(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      paidRevenue: 0,
      totalOrders: 0,
      averagePaidOrder: 0,
      refundedOrders: 0,
    };
  }

  let paidRevenue = 0;
  let paidCount = 0;
  let refundedOrders = 0;

  for (const row of rows) {
    if (row.status === 'Paid') {
      paidRevenue += row.amount;
      paidCount += 1;
    } else if (row.status === 'Refunded') {
      refundedOrders += 1;
    }
  }

  return {
    paidRevenue,
    totalOrders: rows.length,
    averagePaidOrder: paidCount > 0 ? Math.round(paidRevenue / paidCount) : 0,
    refundedOrders,
  };
}

function compareOrderIds(aId, bId) {
  return aId.localeCompare(bId, 'en', { numeric: true, sensitivity: 'base' });
}

function compareColumnValues(a, b, key) {
  if (key === 'quantity' || key === 'amount') {
    return a[key] - b[key];
  }
  if (key === 'date') {
    return a.date.localeCompare(b.date);
  }
  if (key === 'id') {
    return compareOrderIds(a.id, b.id);
  }
  return String(a[key]).localeCompare(String(b[key]), 'en', { sensitivity: 'base' });
}

export function sortTransactions(rows, sortKey = DEFAULT_SORT.key, sortDirection = DEFAULT_SORT.direction) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const factor = sortDirection === 'asc' ? 1 : -1;

  return [...rows].sort((a, b) => {
    const primary = compareColumnValues(a, b, sortKey);
    if (primary !== 0) {
      return primary * factor;
    }

    if (sortKey !== 'date') {
      const dateTie = b.date.localeCompare(a.date);
      if (dateTie !== 0) {
        return dateTie;
      }
    }

    return compareOrderIds(b.id, a.id);
  });
}

export function paginateTransactions(rows, page = 1, pageSize = PAGE_SIZE) {
  const totalItems = Array.isArray(rows) ? rows.length : 0;
  if (totalItems === 0) {
    return {
      pageRows: [],
      safePage: 1,
      totalPages: 0,
      totalItems: 0,
      startIndex: 0,
      endIndex: 0,
    };
  }

  const totalPages = Math.ceil(totalItems / pageSize);
  const safePage = Math.min(Math.max(1, page), totalPages);
  const offset = (safePage - 1) * pageSize;
  const pageRows = rows.slice(offset, offset + pageSize);

  return {
    pageRows,
    safePage,
    totalPages,
    totalItems,
    startIndex: offset + 1,
    endIndex: offset + pageRows.length,
  };
}
