import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/Button';
import { FlowDiagram } from '../components/FlowDiagram';
import { ContactModal } from '../components/ContactModal';
import { ABGResult, getValueStatus, ANION_GAP_NORMAL, generateEMRText, FormulaInfo, analyzeABG } from '../lib/abgAnalyzer';
import { getLearnerMode } from '../lib/storage';
import styles from './Results.module.css';

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [learnerMode, setLearnerMode] = useState(getLearnerMode);
  const [isChronicRespiratory, setIsChronicRespiratory] = useState(false);
  const [showContact, setShowContact] = useState(false);

  useEffect(() => {
    const checkLearnerMode = () => setLearnerMode(getLearnerMode());
    window.addEventListener('storage', checkLearnerMode);
    return () => window.removeEventListener('storage', checkLearnerMode);
  }, []);

  const initialResult = location.state?.result as ABGResult | undefined;

  const result = useMemo(() => {
    if (!initialResult) return undefined;
    
    if (initialResult.primaryType === 'respiratory') {
      return analyzeABG({
        pH: initialResult.pH,
        paCO2: initialResult.paCO2,
        hco3: initialResult.hco3,
        sodium: initialResult.sodium,
        chloride: initialResult.chloride,
        albumin: initialResult.albumin,
        isChronicRespiratory,
      });
    }
    return initialResult;
  }, [initialResult, isChronicRespiratory]);

  if (!result) {
    return <Navigate to="/" replace />;
  }
  
  const showChronicToggle = result.primaryType === 'respiratory';

  const handleExportEMR = async () => {
    const emrText = generateEMRText(result);
    try {
      await navigator.clipboard.writeText(emrText);
      alert('Results copied to clipboard for EMR');
    } catch (error) {
      console.error('Copy error:', error);
      alert('Failed to copy. Please try again.');
    }
  };

  const handleShare = async () => {
    const emrText = generateEMRText(result);
    if (navigator.share) {
      try {
        await navigator.share({ text: emrText });
      } catch (error) {
        console.error('Share error:', error);
      }
    } else {
      handleExportEMR();
    }
  };

  const getStatusColor = () => {
    switch (result.status) {
      case 'acidosis':
        return colors.error;
      case 'alkalosis':
        return colors.secondary;
      default:
        return colors.success;
    }
  };

  const getSecondaryResponseText = () => {
    switch (result.secondaryResponse) {
      case 'none':
        return 'No secondary response';
      case 'partial':
        return 'Partial secondary response';
      case 'complete':
        return 'Complete secondary response';
      default:
        return 'N/A';
    }
  };

  const renderValueRow = (label: string, value: number, unit: string, paramKey: 'pH' | 'paCO2' | 'hco3' | 'sodium' | 'chloride' | 'albumin') => {
    const status = getValueStatus(value, paramKey);

    return (
      <div className={styles.valueRow} key={paramKey}>
        <span className={styles.valueLabel} style={{ color: colors.textSecondary }}>
          {label}
        </span>
        <div className={styles.valueContainer}>
          <span className={styles.valueText}>{paramKey === 'pH' ? value.toFixed(2) : value}</span>
          <span className={styles.valueUnit} style={{ color: colors.textSecondary }}>{unit}</span>
          {status !== 'normal' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.warning} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.success} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.shareButton}>
          <button onClick={handleShare} className={styles.iconButton} style={{ color: colors.text }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
            </svg>
          </button>
        </div>

        <div className={styles.primaryCard} style={{ backgroundColor: colors.backgroundDefault }}>
          <StatusBadge
            status={result.isMixed ? 'mixed' : result.status}
            text={result.isMixed ? 'Mixed Disorder' : result.status.toUpperCase()}
            size="large"
          />
          <h1 className={styles.disorderTitle}>{result.primaryDisorder}</h1>
          <div className={styles.phRow}>
            <div className={styles.phContainer}>
              <span className={styles.phLabel} style={{ color: colors.textSecondary }}>pH</span>
              <span className={styles.phValue} style={{ color: getStatusColor() }}>
                {result.pH.toFixed(2)}
              </span>
            </div>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={getStatusColor()} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {result.status === 'acidosis' ? (
                <polyline points="6 9 12 15 18 9"></polyline>
              ) : result.status === 'alkalosis' ? (
                <polyline points="18 15 12 9 6 15"></polyline>
              ) : (
                <line x1="5" y1="12" x2="19" y2="12"></line>
              )}
            </svg>
          </div>
        </div>

        <Card title="Primary Disorder" accentColor={getStatusColor()}>
          <div className={styles.resultRow}>
            <span style={{ color: colors.textSecondary, fontSize: 14 }}>Type</span>
            <StatusBadge
              status={result.primaryType === 'respiratory' ? 'info' : result.primaryType === 'metabolic' ? 'warning' : 'normal'}
              text={result.primaryType.charAt(0).toUpperCase() + result.primaryType.slice(1)}
            />
          </div>
          {showChronicToggle && (
            <div 
              className={styles.chronicToggleRow}
              onClick={() => setIsChronicRespiratory(!isChronicRespiratory)}
            >
              <div className={styles.chronicToggleInfo}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={isChronicRespiratory ? colors.warning : colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span style={{ color: isChronicRespiratory ? colors.warning : colors.textSecondary, fontWeight: 500 }}>
                  {isChronicRespiratory ? 'Chronic' : 'Acute'} ({isChronicRespiratory ? '>24-48h' : '<24h'})
                </span>
              </div>
              <div 
                className={styles.chronicToggle} 
                style={{ backgroundColor: isChronicRespiratory ? colors.warning : colors.border }}
              >
                <div 
                  className={styles.chronicToggleKnob}
                  style={{ transform: isChronicRespiratory ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </div>
            </div>
          )}
        </Card>

        <Card title="Secondary Response" accentColor={colors.secondary}>
          <div className={styles.resultRow}>
            <span style={{ color: colors.textSecondary, fontSize: 14 }}>Status</span>
            <span style={{ fontWeight: 500 }}>{getSecondaryResponseText()}</span>
          </div>
        </Card>

        <Card title="Input Values" accentColor={colors.primary}>
          {renderValueRow('pH', result.pH, '', 'pH')}
          {renderValueRow('PaCO2', result.paCO2, 'mmHg', 'paCO2')}
          {renderValueRow('HCO3', result.hco3, 'mEq/L', 'hco3')}
          {result.sodium !== undefined && renderValueRow('Sodium', result.sodium, 'mEq/L', 'sodium')}
          {result.chloride !== undefined && renderValueRow('Chloride', result.chloride, 'mEq/L', 'chloride')}
        </Card>

        {result.anionGap && (
          <Card title="Anion Gap Analysis" accentColor={result.anionGap.isElevated ? colors.error : colors.success}>
            <div className={styles.anionGapHeader}>
              <div className={styles.anionGapValue}>
                <span className={styles.agNumber} style={{ color: result.anionGap.isElevated ? colors.error : colors.success }}>
                  {result.anionGap.correctedAnionGap.toFixed(1)}
                </span>
                <span style={{ color: colors.textSecondary, fontSize: 14 }}>mEq/L</span>
              </div>
              <StatusBadge
                status={result.anionGap.isElevated ? 'warning' : 'normal'}
                text={result.anionGap.isElevated ? 'ELEVATED' : 'NORMAL'}
              />
            </div>
            <div className={styles.agRange}>
              <span style={{ color: colors.textSecondary, fontSize: 14 }}>
                Normal range: {ANION_GAP_NORMAL.min}-{ANION_GAP_NORMAL.max} mEq/L
              </span>
            </div>
            <p className={styles.agInterpretation}>{result.anionGap.interpretation}</p>
            {result.anionGap.isElevated && (
              <div className={styles.causesList}>
                <span className={styles.causesHeader} style={{ color: colors.primary }}>Consider:</span>
                {result.anionGap.causes.map((cause, index) => (
                  <div key={index} className={styles.causeItem}>
                    <span className={styles.causeBullet} style={{ backgroundColor: colors.primary }}></span>
                    <span>{cause}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {result.deltaRatio && (
          <Card title="Delta-Delta Ratio" accentColor={colors.secondary}>
            <div className={styles.deltaRatioRow}>
              <div className={styles.deltaItem}>
                <span style={{ color: colors.textSecondary, fontSize: 14 }}>Delta Gap</span>
                <span className={styles.deltaValue}>{result.deltaRatio.deltaGap.toFixed(1)}</span>
              </div>
              <div className={styles.deltaItem}>
                <span style={{ color: colors.textSecondary, fontSize: 14 }}>Delta HCO3</span>
                <span className={styles.deltaValue}>{result.deltaRatio.deltaHCO3.toFixed(1)}</span>
              </div>
              <div className={styles.deltaItem}>
                <span style={{ color: colors.textSecondary, fontSize: 14 }}>Ratio</span>
                <span className={styles.deltaValue} style={{ color: colors.primary }}>{result.deltaRatio.ratio.toFixed(2)}</span>
              </div>
            </div>
            <p className={styles.deltaInterpretation}>{result.deltaRatio.interpretation}</p>
            {result.deltaRatio.additionalDisorder && (
              <div className={styles.additionalDisorder} style={{ backgroundColor: colors.backgroundSecondary }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.warning} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                <span>{result.deltaRatio.additionalDisorder}</span>
              </div>
            )}
          </Card>
        )}

        <Card title="Clinical Interpretation" accentColor={colors.success}>
          <p className={styles.interpretation}>{result.interpretation}</p>
        </Card>

        {learnerMode && (
          <div className={styles.flowDiagramSection}>
            <div className={styles.sectionHeader}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <span className={styles.sectionTitle} style={{ color: colors.secondary }}>Diagnostic Flow</span>
              <span className={styles.learnerBadge} style={{ backgroundColor: `${colors.secondary}20`, color: colors.secondary }}>
                LEARNER MODE
              </span>
            </div>
            <FlowDiagram result={result} />
          </div>
        )}

        {learnerMode && result.formulas && result.formulas.length > 0 && (
          <div className={styles.formulasCard}>
            <Card title="Formulas Used" accentColor={colors.secondary}>
              <div className={styles.formulasHeader}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                </svg>
                <span className={styles.formulasTitle} style={{ color: colors.secondary }}>Learner Mode</span>
              </div>
              <div className={styles.formulasList}>
                {result.formulas.map((formula: FormulaInfo, index: number) => (
                  <div key={index} className={styles.formulaItem}>
                    <div className={styles.formulaName} style={{ color: colors.primary }}>{formula.name}</div>
                    <div className={styles.formulaExpression}>{formula.formula}</div>
                    <div className={styles.formulaCalculation} style={{ color: colors.textSecondary }}>{formula.calculation}</div>
                    <div className={styles.formulaResult}>{formula.result}</div>
                    {formula.interpretation && (
                      <div className={styles.formulaInterpretation} style={{ color: colors.textSecondary }}>
                        {formula.interpretation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        <div className={styles.feedbackLink}>
          <span style={{ color: colors.textSecondary }}>Find a bug? Have feedback? </span>
          <button 
            className={styles.feedbackButton}
            style={{ color: colors.primary }}
            onClick={() => setShowContact(true)}
          >
            Let us know
          </button>
        </div>
      </div>

      <div className={styles.buttonContainer}>
        <Button variant="outline" onClick={handleExportEMR} fullWidth icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
          </svg>
        }>
          Export for EMR
        </Button>
        <Button onClick={() => navigate('/')} fullWidth icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        }>
          New Calculation
        </Button>
      </div>

      <ContactModal isOpen={showContact} onClose={() => setShowContact(false)} />
    </div>
  );
}
