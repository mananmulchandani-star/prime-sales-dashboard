import React from 'react';
import styles from './Header.module.css';

function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <img
            src={`${import.meta.env.BASE_URL}prime-mark.svg`}
            alt="Prime"
            width={38}
            height={38}
            className={styles.logo}
          />
          <span className={styles.title}>
            PRIME <span className={styles.separator} aria-hidden="true">/</span> Sales console
          </span>
        </div>
        <span className={styles.badge}>Internal Ops</span>
      </div>
    </header>
  );
}

export default React.memo(Header);
