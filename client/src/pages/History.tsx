import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { StatusBadge } from '../components/StatusBadge';
import { StoredAnalysis, getHistory, deleteAnalysis, clearHistory, formatTimestamp } from '../lib/storage';
import styles from './History.module.css';

export default function History() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [history, setHistory] = useState<StoredAnalysis[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(() => {
    setLoading(true);
    const data = getHistory();
    setHistory(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleDelete = useCallback((id: string) => {
    if (confirm('Delete this analysis?')) {
      deleteAnalysis(id);
      loadHistory();
    }
  }, [loadHistory]);

  const handleClearAll = useCallback(() => {
    if (confirm('Clear all history? This action cannot be undone.')) {
      clearHistory();
      loadHistory();
    }
  }, [loadHistory]);

  const handleSelect = useCallback((item: StoredAnalysis) => {
    navigate('/results', { state: { result: item.result } });
  }, [navigate]);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h2 className={styles.title}>History</h2>
          {history.length > 0 && (
            <button onClick={handleClearAll} className={styles.clearButton} style={{ color: colors.error }}>
              Clear All
            </button>
          )}
        </div>

        {loading ? null : history.length === 0 ? (
          <div className={styles.emptyContainer}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <h3 className={styles.emptyTitle} style={{ color: colors.textSecondary }}>No History Yet</h3>
            <p className={styles.emptyText} style={{ color: colors.textSecondary }}>
              Your ABG analyses will appear here for easy reference and comparison
            </p>
          </div>
        ) : (
          <div className={styles.list}>
            {history.map((item) => (
              <div
                key={item.id}
                className={styles.historyItem}
                style={{ backgroundColor: colors.backgroundDefault }}
                onClick={() => handleSelect(item)}
              >
                <div className={styles.itemHeader}>
                  <StatusBadge
                    status={item.result.isMixed ? 'mixed' : item.result.status}
                    text={item.result.status.toUpperCase()}
                    size="small"
                  />
                  <span className={styles.timestamp} style={{ color: colors.textSecondary }}>
                    {formatTimestamp(item.timestamp)}
                  </span>
                </div>
                <p className={styles.disorderText}>{item.result.primaryDisorder}</p>
                <div className={styles.valuesRow}>
                  <div className={styles.valueItem}>
                    <span style={{ color: colors.textSecondary, fontSize: 12 }}>pH</span>
                    <span className={styles.valueNumber}>{item.result.pH.toFixed(2)}</span>
                  </div>
                  <div className={styles.valueItem}>
                    <span style={{ color: colors.textSecondary, fontSize: 12 }}>PaCO2</span>
                    <span className={styles.valueNumber}>{item.result.paCO2}</span>
                  </div>
                  <div className={styles.valueItem}>
                    <span style={{ color: colors.textSecondary, fontSize: 12 }}>HCO3</span>
                    <span className={styles.valueNumber}>{item.result.hco3}</span>
                  </div>
                  {item.result.anionGap && (
                    <div className={styles.valueItem}>
                      <span style={{ color: colors.textSecondary, fontSize: 12 }}>AG</span>
                      <span className={styles.valueNumber}>{item.result.anionGap.correctedAnionGap.toFixed(0)}</span>
                    </div>
                  )}
                </div>
                <div className={styles.itemActions}>
                  <button
                    className={styles.deleteButton}
                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.error} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
