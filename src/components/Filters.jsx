import React from 'react';
import { STATUS_OPTIONS } from '../utils/transactions.js';
import styles from './Filters.module.css';

function Filters({
  search,
  status,
  category,
  categories,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onClearFilters,
}) {
  return (
    <div className={styles.controls} role="search" aria-label="Filter transactions">
      <div className={styles.fieldSearch}>
        <label htmlFor="order-search" className="sr-only">
          Search order ID
        </label>
        <input
          id="order-search"
          type="search"
          className={styles.input}
          placeholder="Search order ID"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className={styles.fieldSelect}>
        <label htmlFor="status-filter" className="sr-only">
          Filter by status
        </label>
        <select
          id="status-filter"
          className={styles.select}
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              Status: {option}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.fieldSelect}>
        <label htmlFor="category-filter" className="sr-only">
          Filter by category
        </label>
        <select
          id="category-filter"
          className={styles.select}
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="All">Category: All</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              Category: {cat}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className={`${styles.clearButton} ${hasActiveFilters ? styles.clearButtonActive : ''}`}
        onClick={onClearFilters}
      >
        Clear filters
      </button>
    </div>
  );
}

export default React.memo(Filters);
