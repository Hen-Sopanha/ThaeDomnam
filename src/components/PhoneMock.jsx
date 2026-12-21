import { useEffect, useRef } from 'react';
import styles from './PhoneMock.module.css';

const SCROLL_AFTER_MS = 2300; // after the last message has animated in

/**
 * Generic phone frame with a chat header. Deliberately NOT styled after any real messenger app.
 * Props: title, subtitle, avatar (short text), footerPlaceholder, children (chat content)
 */
export default function PhoneMock({ title, subtitle, avatar, footerPlaceholder, children }) {
  const chatRef = useRef(null);

  // Like a real chat: once all messages are in, scroll smoothly to the newest one
  useEffect(() => {
    const id = setTimeout(() => {
      const el = chatRef.current;
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }, SCROLL_AFTER_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className={styles.phone}>
      <div className={styles.screen}>
        <div className={styles.status} aria-hidden>
          <span>07:12</span>
          <span className={styles.notch} />
          <svg width="22" height="11" viewBox="0 0 22 11" fill="currentColor">
            <path d="M0 0h19v11H0zM20 3h2v5h-2z" />
          </svg>
        </div>
        <div className={styles.header}>
          <svg className={styles.back} width="10" height="18" viewBox="0 0 10 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M9 1 1 9l8 8" />
          </svg>
          <span className={styles.avatar} aria-hidden>{avatar}</span>
          <div>
            <div className={styles.title}>{title}</div>
            <div className={styles.subtitle}>{subtitle}</div>
          </div>
        </div>
        <div ref={chatRef} className={styles.chat}>
          {children}
        </div>
        <div className={styles.footer} aria-hidden>
          <span className={styles.input}>{footerPlaceholder}</span>
          <span className={styles.send}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 14V2M3 7l5-5 5 5" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
