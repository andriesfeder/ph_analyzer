import { useTheme } from '../hooks/useTheme';
import styles from './StatusBadge.module.css';

interface StatusBadgeProps {
  status: 'acidosis' | 'alkalosis' | 'normal' | 'mixed' | 'info' | 'warning';
  text: string;
  size?: 'small' | 'large';
}

export function StatusBadge({ status, text, size = 'small' }: StatusBadgeProps) {
  const { colors } = useTheme();

  const getColors = () => {
    switch (status) {
      case 'acidosis':
        return { bg: colors.error + '20', text: colors.error };
      case 'alkalosis':
        return { bg: colors.secondary + '20', text: colors.secondary };
      case 'normal':
        return { bg: colors.success + '20', text: colors.success };
      case 'mixed':
        return { bg: colors.warning + '20', text: colors.warning };
      case 'info':
        return { bg: colors.primary + '20', text: colors.primary };
      case 'warning':
        return { bg: colors.warning + '20', text: colors.warning };
      default:
        return { bg: colors.backgroundSecondary, text: colors.textSecondary };
    }
  };

  const badgeColors = getColors();

  return (
    <span 
      className={`${styles.badge} ${size === 'large' ? styles.large : ''}`}
      style={{ 
        backgroundColor: badgeColors.bg,
        color: badgeColors.text,
      }}
    >
      {text}
    </span>
  );
}
