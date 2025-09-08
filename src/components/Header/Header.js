import React from 'react';
import styles from './Header.module.css';

const Header = () => {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>CV Builder Form</h1>
      <p className={styles.subtitle}>
        Fill in your details manually or use the AI auto-fill feature below.
      </p>
    </header>
  );
};

export default Header;