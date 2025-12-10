import { ReactNode, ButtonHTMLAttributes } from 'react';
import { useTheme } from '../hooks/useTheme';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  icon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({ 
  variant = 'primary', 
  icon, 
  fullWidth = false,
  children, 
  disabled,
  className,
  ...props 
}: ButtonProps) {
  const { colors } = useTheme();

  const getStyles = () => {
    if (disabled) {
      return {
        backgroundColor: colors.backgroundSecondary,
        color: colors.textSecondary,
        borderColor: 'transparent',
      };
    }
    
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: colors.primary,
          color: '#FFFFFF',
          borderColor: colors.primary,
        };
      case 'secondary':
        return {
          backgroundColor: colors.backgroundDefault,
          color: colors.text,
          borderColor: colors.border,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: colors.primary,
          borderColor: colors.primary,
        };
      default:
        return {};
    }
  };

  const buttonStyles = getStyles();

  return (
    <button
      className={`${styles.button} ${fullWidth ? styles.fullWidth : ''} ${className || ''}`}
      style={buttonStyles}
      disabled={disabled}
      {...props}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </button>
  );
}
