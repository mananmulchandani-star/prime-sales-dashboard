import React from 'react';
import { formatCount, formatINR, TABLE_COLUMNS } from '../utils/transactions.js';
import styles from './TransactionTable.module.css';

const STATUS_STYLE_MAP = {
  Paid: styles.statusPaid,
  Pending: styles.statusPending,
  Refunded: styles.statusRefunded,
};

function getSortIndicator(isActive, direction) {
  if (!isActive) return '↕';
  return direction === 'asc' ? '▲' : '▼';
}

function TransactionTable({
  rows,
  totalItems,
  safePage,
  totalPages,
  startIndex,
  endIndex,
  sortKey,
  sortDirection,
  isLoading,
  error,
  hasActiveFilters,
  onSort,
  onPageChange,
  onClearFilters,
  onRetry,
}) {
  if (isLoading) {
    return (
      <div className={styles.stateBox} role="status" aria-live="polite">
        <div className={styles.spinner} aria-hidden="true" />
        <p className={styles.stateTitle}>Loading transactions…</p>
        <p className={styles.stateText}>Fetching November 2026 order records.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.stateBox} role="alert">
        <p className={styles.stateTitle}>Unable to load transactions</p>
        <p className={styles.stateText}>{error}</p>
        <button type="button" className={styles.actionButton} onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (totalItems === 0) {
    return (
      <div className={styles.stateBox} role="status" aria-live="polite">
        <p className={styles.stateTitle}>No matching transactions</p>
        <p className={styles.stateText}>
          No orders match your current search or filter selection.
        </p>
        {hasActiveFilters && (
          <button type="button" className={styles.actionButton} onClick={onClearFilters}>
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.tableScroll}
        tabIndex={0}
        role="region"
        aria-label="Transactions table"
      >
        <table className={styles.table}>
          <thead>
            <tr>
              {TABLE_COLUMNS.map((column) => {
                const isSorted = sortKey === column.key;
                const ariaSort = isSorted
                  ? sortDirection === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';
                const nextDirectionLabel =
                  isSorted && sortDirection === 'asc' ? 'descending' : 'ascending';

                return (
                  <th key={column.key} scope="col" aria-sort={ariaSort}>
                    <button
                      type="button"
                      className={`${styles.sortButton} ${isSorted ? styles.sortButtonActive : ''}`}
                      onClick={() => onSort(column.key)}
                      aria-label={`Sort by ${column.label}, currently ${
                        isSorted ? sortDirection + 'ending' : 'unsorted'
                      }. Activate to sort ${nextDirectionLabel}.`}
                    >
                      <span>{column.label}</span>
                      <span className={styles.sortIcon} aria-hidden="true">
                        {getSortIndicator(isSorted, sortDirection)}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className={styles.orderId}>{row.id}</td>
                <td className={styles.tabular}>{row.date}</td>
                <td>{row.category}</td>
                <td>
                  <span className={`${styles.statusBadge} ${STATUS_STYLE_MAP[row.status] ?? ''}`}>
                    {row.status}
                  </span>
                </td>
                <td className={styles.tabular}>{formatCount(row.quantity)}</td>
                <td className={`${styles.tabular} ${styles.amount}`}>{formatINR(row.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <p className={styles.paginationSummary} aria-live="polite">
          Showing {startIndex}–{endIndex} of {formatCount(totalItems)} transactions
          <span className={styles.dot} aria-hidden="true">
            •
          </span>
          Page {safePage} of {totalPages}
        </p>

        <nav className={styles.paginationControls} aria-label="Transaction table pagination">
          <button
            type="button"
            className={styles.pageButton}
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Previous page"
          >
            Previous
          </button>
          <button
            type="button"
            className={styles.pageButton}
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Next page"
          >
            Next
          </button>
        </nav>
      </div>

      <p className={styles.scrollHint}>Scroll table horizontally for all columns</p>
    </div>
  );
}

export default React.memo(TransactionTable);
