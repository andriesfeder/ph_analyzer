import { useTheme } from '../hooks/useTheme';
import { getValueStatus } from '../lib/abgAnalyzer';
import styles from './ABGInput.module.css';

interface ABGInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit: string;
  normalRange: string;
  paramKey: 'pH' | 'paCO2' | 'hco3' | 'paO2' | 'sodium' | 'chloride' | 'albumin';
  error?: string;
  placeholder?: string;
  optional?: boolean;
}

export function ABGInput({
  label,
  value,
  onChange,
  unit,
  normalRange,
  paramKey,
  error,
  placeholder,
  optional = false,
}: ABGInputProps) {
  const { colors } = useTheme();

  const numericValue = parseFloat(value);
  const hasValue = value.length > 0 && !isNaN(numericValue);
  const valueStatus = hasValue ? getValueStatus(numericValue, paramKey) : 'normal';

  const getBorderColor = () => {
    if (error) return colors.error;
    if (!hasValue) return colors.border;
    if (valueStatus === 'normal') return colors.success;
    return colors.warning;
  };

  return (
    <div 
      className={styles.container} 
      style={{ 
        backgroundColor: colors.inputBackground,
        borderColor: getBorderColor(),
      }}
    >
      <div className={styles.header}>
        <div className={styles.labelRow}>
          <span className={styles.label} style={{ color: colors.textSecondary }}>
            {label}
          </span>
          {optional && (
            <span className={styles.optionalTag} style={{ color: colors.textSecondary }}>
              Optional
            </span>
          )}
        </div>
        {hasValue && (
          valueStatus === 'normal' ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.success} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.warning} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          )
        )}
      </div>
      <div className={styles.inputRow}>
        <input
          type="text"
          inputMode="decimal"
          className={styles.input}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || '0.0'}
          style={{ color: colors.text }}
        />
        <span className={styles.unit} style={{ color: colors.textSecondary }}>
          {unit}
        </span>
      </div>
      <div className={styles.rangeRow}>
        <span className={styles.range} style={{ color: colors.textSecondary }}>
          Normal: {normalRange}
        </span>
      </div>
      {error && (
        <span className={styles.error} style={{ color: colors.error }}>
          {error}
        </span>
      )}
    </div>
  );
}
