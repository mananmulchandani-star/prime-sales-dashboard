import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import Filters from './components/Filters.jsx';
import TransactionTable from './components/TransactionTable.jsx';
import {
  computeSummaryMetrics,
  DEFAULT_SORT,
  extractCategories,
  filterTransactions,
  isValidTransaction,
  PAGE_SIZE,
  paginateTransactions,
  sortTransactions,
  TABLE_COLUMNS,
} from './utils/transactions.js';
import styles from './App.module.css';

const COLUMN_DEFAULT_DIRECTION = Object.fromEntries(
  TABLE_COLUMNS.map((col) => [col.key, col.defaultDirection])
);

export default function App() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${import.meta.env.BASE_URL}data/transactions.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Data unavailable (HTTP ${response.status})`);
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || !data.every(isValidTransaction)) {
          throw new Error('Transaction dataset format is invalid.');
        }
        setError('');
        setRows(data);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load transaction records.');
          setRows([]);
        }
      });

    return () => controller.abort();
  }, [reloadToken]);

  const isLoading = rows === null && !error;

  const categories = useMemo(() => extractCategories(rows), [rows]);

  const filteredRows = useMemo(
    () => filterTransactions(rows ?? [], { search, category, status }),
    [rows, search, category, status]
  );

  const metrics = useMemo(() => computeSummaryMetrics(filteredRows), [filteredRows]);

  const sortedRows = useMemo(
    () => sortTransactions(filteredRows, sort.key, sort.direction),
    [filteredRows, sort.key, sort.direction]
  );

  const pagination = useMemo(
    () => paginateTransactions(sortedRows, page, PAGE_SIZE),
    [sortedRows, page]
  );

  const hasActiveFilters = search.trim() !== '' || status !== 'All' || category !== 'All';

  const handleSearchChange = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((value) => {
    setStatus(value);
    setPage(1);
  }, []);

  const handleCategoryChange = useCallback((value) => {
    setCategory(value);
    setPage(1);
  }, []);

  const handleCardSelectStatus = useCallback((targetStatus) => {
    setStatus((prev) => {
      if (targetStatus === 'All') return 'All';
      return prev === targetStatus ? 'All' : targetStatus;
    });
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearch('');
    setStatus('All');
    setCategory('All');
    setPage(1);
  }, []);

  const handleSort = useCallback((columnKey) => {
    setSort((prev) => {
      if (prev.key === columnKey) {
        return {
          key: columnKey,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return {
        key: columnKey,
        direction: COLUMN_DEFAULT_DIRECTION[columnKey] ?? 'asc',
      };
    });
    setPage(1);
  }, []);

  const handlePageChange = useCallback((nextPage) => {
    setPage(nextPage);
  }, []);

  const handleRetry = useCallback(() => {
    setError('');
    setRows(null);
    setReloadToken((prev) => prev + 1);
  }, []);

  return (
    <div className={styles.page}>
      <Header />

      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.heading}>Sales overview</h1>
          <p className={styles.subtitle}>November 2026 • Transaction activity</p>
        </section>

        <SummaryCards
          metrics={metrics}
          activeStatus={status}
          isLoading={isLoading}
          onSelectStatus={handleCardSelectStatus}
        />

        <section className={styles.panel} aria-labelledby="transaction-log-heading">
          <div className={styles.panelHeader}>
            <h2 id="transaction-log-heading" className={styles.panelHeading}>
              Transaction log
            </h2>
          </div>

          <Filters
            search={search}
            status={status}
            category={category}
            categories={categories}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onCategoryChange={handleCategoryChange}
            onClearFilters={handleClearFilters}
          />

          <TransactionTable
            rows={pagination.pageRows}
            totalItems={pagination.totalItems}
            safePage={pagination.safePage}
            totalPages={pagination.totalPages}
            startIndex={pagination.startIndex}
            endIndex={pagination.endIndex}
            sortKey={sort.key}
            sortDirection={sort.direction}
            isLoading={isLoading}
            error={error}
            hasActiveFilters={hasActiveFilters}
            onSort={handleSort}
            onPageChange={handlePageChange}
            onClearFilters={handleClearFilters}
            onRetry={handleRetry}
          />
        </section>
      </main>
    </div>
  );
}
