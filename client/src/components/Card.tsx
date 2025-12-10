import { ReactNode } from 'react';
import { useTheme } from '../hooks/useTheme';
import styles from './Card.module.css';

interface CardProps {
  title?: string;
  accentColor?: string;
  children: ReactNode;
  className?: string;
}

export function Card({ title, accentColor, children, className }: CardProps) {
  const { colors } = useTheme();

  return (
    <div 
      className={`${styles.card} ${className || ''}`}
      style={{ backgroundColor: colors.backgroundDefault }}
    >
      {accentColor && (
        <div 
          className={styles.accent}
          style={{ backgroundColor: accentColor }}
        />
      )}
      {title && (
        <h3 className={styles.title}>{title}</h3>
      )}
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}
