import React from 'react';
import { formatCount, formatINR } from '../utils/transactions.js';
import styles from './SummaryCards.module.css';

function SummaryCards({ metrics, activeStatus, isLoading, onSelectStatus }) {
  const cards = [
    {
      id: 'paid-revenue',
      label: 'Paid revenue',
      value: isLoading ? '₹ —' : formatINR(metrics.paidRevenue),
      targetStatus: 'Paid',
      isActive: activeStatus === 'Paid',
      hint: activeStatus === 'Paid' ? 'Active filter • Click to clear' : 'View transactions',
      ariaLabel: `Paid revenue: ${isLoading ? 'loading' : formatINR(metrics.paidRevenue)}. ${
        activeStatus === 'Paid' ? 'Currently filtering by Paid. Activate to show all statuses.' : 'Activate to filter by Paid orders.'
      }`,
    },
    {
      id: 'total-orders',
      label: 'Total orders',
      value: isLoading ? '—' : formatCount(metrics.totalOrders),
      targetStatus: 'All',
      isActive: activeStatus === 'All',
      hint: activeStatus === 'All' ? 'Showing all statuses' : 'Show all transactions',
      ariaLabel: `Total orders: ${isLoading ? 'loading' : formatCount(metrics.totalOrders)}. ${
        activeStatus === 'All' ? 'Showing all statuses.' : 'Activate to clear status filter.'
      }`,
    },
    {
      id: 'average-paid-order',
      label: 'Average paid order',
      value: isLoading ? '₹ —' : formatINR(metrics.averagePaidOrder),
      targetStatus: 'Paid',
      isActive: activeStatus === 'Paid',
      hint: activeStatus === 'Paid' ? 'Active filter • Click to clear' : 'View transactions',
      ariaLabel: `Average paid order: ${isLoading ? 'loading' : formatINR(metrics.averagePaidOrder)}. ${
        activeStatus === 'Paid' ? 'Currently filtering by Paid. Activate to show all statuses.' : 'Activate to filter by Paid orders.'
      }`,
    },
    {
      id: 'refunded-orders',
      label: 'Refunded orders',
      value: isLoading ? '—' : formatCount(metrics.refundedOrders),
      targetStatus: 'Refunded',
      isActive: activeStatus === 'Refunded',
      hint: activeStatus === 'Refunded' ? 'Active filter • Click to clear' : 'View transactions',
      ariaLabel: `Refunded orders: ${isLoading ? 'loading' : formatCount(metrics.refundedOrders)}. ${
        activeStatus === 'Refunded' ? 'Currently filtering by Refunded. Activate to show all statuses.' : 'Activate to filter by Refunded orders.'
      }`,
    },
  ];

  return (
    <section className={styles.grid} aria-label="Sales summary metrics">
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          className={`${styles.card} ${card.isActive ? styles.cardActive : ''}`}
          aria-pressed={card.isActive}
          aria-label={card.ariaLabel}
          disabled={isLoading}
          onClick={() => onSelectStatus(card.targetStatus)}
        >
          <span className={styles.topRow}>
            <span className={styles.label}>{card.label}</span>
            {card.isActive && card.targetStatus !== 'All' && (
              <span className={styles.activePill}>{card.targetStatus}</span>
            )}
          </span>
          <span className={styles.value}>{card.value}</span>
          <span className={styles.hint}>{card.hint}</span>
        </button>
      ))}
    </section>
  );
}

export default React.memo(SummaryCards);
