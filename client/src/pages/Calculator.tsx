import { useState, useCallback, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { ABGInput } from '../components/ABGInput';
import { Button } from '../components/Button';
import { analyzeABG, validateABGValues } from '../lib/abgAnalyzer';
import { saveAnalysis, getLearnerMode, setLearnerMode } from '../lib/storage';
import styles from './Calculator.module.css';

export default function Calculator() {
  const navigate = useNavigate();
  const { colors } = useTheme();

  const [pH, setPH] = useState('');
  const [paCO2, setPaCO2] = useState('');
  const [hco3, setHCO3] = useState('');
  const [sodium, setSodium] = useState('');
  const [chloride, setChloride] = useState('');
  const [showElectrolytes, setShowElectrolytes] = useState(false);
  const [isChronicRespiratory, setIsChronicRespiratory] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [learnerMode, setLearnerModeState] = useState(getLearnerMode);

  useEffect(() => {
    setLearnerModeState(getLearnerMode());
  }, []);

  const toggleLearnerMode = useCallback(() => {
    const newValue = !learnerMode;
    setLearnerModeState(newValue);
    setLearnerMode(newValue);
  }, [learnerMode]);

  const clearAll = useCallback(() => {
    setPH('');
    setPaCO2('');
    setHCO3('');
    setSodium('');
    setChloride('');
    setIsChronicRespiratory(false);
    setErrors({});
  }, []);

  const handleCalculate = useCallback(() => {
    const values = {
      pH: parseFloat(pH),
      paCO2: parseFloat(paCO2),
      hco3: parseFloat(hco3),
      sodium: sodium ? parseFloat(sodium) : undefined,
      chloride: chloride ? parseFloat(chloride) : undefined,
      isChronicRespiratory,
    };

    const validation = validateABGValues(values);

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const result = analyzeABG(values);
    saveAnalysis(result);
    navigate('/results', { state: { result } });
  }, [pH, paCO2, hco3, sodium, chloride, isChronicRespiratory, navigate]);

  const hasAllValues = pH.length > 0 && paCO2.length > 0 && hco3.length > 0;

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h2 className={styles.title}>Enter ABG Values</h2>
          <div className={styles.headerActions}>
            <Link to="/history" className={styles.historyLink} style={{ color: colors.primary }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </Link>
            <button onClick={clearAll} className={styles.clearButton} style={{ color: colors.primary }}>
              Clear
            </button>
          </div>
        </div>

        <div className={styles.inputsGrid}>
          <ABGInput
            label="pH"
            value={pH}
            onChange={setPH}
            unit=""
            normalRange="7.35 - 7.45"
            paramKey="pH"
            error={errors.pH}
            placeholder="7.40"
          />
          <ABGInput
            label="PaCO2"
            value={paCO2}
            onChange={setPaCO2}
            unit="mmHg"
            normalRange="35 - 45"
            paramKey="paCO2"
            error={errors.paCO2}
            placeholder="40"
          />
          <ABGInput
            label="HCO3 (Bicarbonate)"
            value={hco3}
            onChange={setHCO3}
            unit="mEq/L"
            normalRange="22 - 26"
            paramKey="hco3"
            error={errors.hco3}
            placeholder="24"
          />
        </div>

        <button
          onClick={() => setShowElectrolytes(!showElectrolytes)}
          className={styles.electrolytesToggle}
          style={{ borderColor: colors.border }}
        >
          <div className={styles.electrolytesHeader}>
            <div className={styles.electrolytesInfo}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              <span style={{ fontWeight: 500 }}>Electrolytes for Anion Gap</span>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={showElectrolytes ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}></polyline>
            </svg>
          </div>
          <span style={{ color: colors.textSecondary, fontSize: 14 }}>
            Add Na and Cl to calculate anion gap and delta ratio
          </span>
        </button>

        {showElectrolytes && (
          <div className={styles.electrolytesInputs}>
            <ABGInput
              label="Sodium (Na)"
              value={sodium}
              onChange={setSodium}
              unit="mEq/L"
              normalRange="136 - 145"
              paramKey="sodium"
              error={errors.sodium}
              placeholder="140"
              optional
            />
            <ABGInput
              label="Chloride (Cl)"
              value={chloride}
              onChange={setChloride}
              unit="mEq/L"
              normalRange="98 - 106"
              paramKey="chloride"
              error={errors.chloride}
              placeholder="102"
              optional
            />
          </div>
        )}

        <div 
          className={styles.learnerModeRow}
          style={{ backgroundColor: colors.backgroundDefault }}
          onClick={() => setIsChronicRespiratory(!isChronicRespiratory)}
        >
          <div className={styles.learnerModeInfo}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={isChronicRespiratory ? colors.warning : colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span style={{ color: isChronicRespiratory ? colors.warning : colors.textSecondary, fontWeight: 500 }}>
              Chronic Respiratory ({'>'}24-48h)
            </span>
          </div>
          <div 
            className={styles.toggle} 
            style={{ backgroundColor: isChronicRespiratory ? colors.warning : colors.border }}
          >
            <div 
              className={styles.toggleKnob}
              style={{ transform: isChronicRespiratory ? 'translateX(20px)' : 'translateX(0)' }}
            />
          </div>
        </div>

        <div 
          className={styles.learnerModeRow}
          style={{ backgroundColor: colors.backgroundDefault }}
          onClick={toggleLearnerMode}
        >
          <div className={styles.learnerModeInfo}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={learnerMode ? colors.primary : colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <span style={{ color: learnerMode ? colors.primary : colors.textSecondary, fontWeight: 500 }}>
              Learner Mode
            </span>
          </div>
          <div 
            className={styles.toggle} 
            style={{ backgroundColor: learnerMode ? colors.primary : colors.border }}
          >
            <div 
              className={styles.toggleKnob}
              style={{ transform: learnerMode ? 'translateX(20px)' : 'translateX(0)' }}
            />
          </div>
        </div>

      </div>

      <div className={styles.buttonWrapper}>
        <Button
          onClick={handleCalculate}
          disabled={!hasAllValues}
          fullWidth
        >
          Analyze
        </Button>
      </div>
    </div>
  );
}
