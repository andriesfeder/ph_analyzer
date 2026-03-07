import { useState, useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';
import { getLearnerMode, setLearnerMode } from '../lib/storage';
import { ContactModal } from '../components/ContactModal';
import styles from './Settings.module.css';

export default function Settings() {
  const { theme, toggleTheme, colors } = useTheme();
  const [learnerMode, setLearnerModeState] = useState(getLearnerMode);
  const [showContact, setShowContact] = useState(false);

  useEffect(() => {
    setLearnerMode(learnerMode);
  }, [learnerMode]);

  const handleToggleLearnerMode = () => {
    setLearnerModeState(!learnerMode);
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <h4 className={styles.sectionTitle} style={{ color: colors.textSecondary }}>APPEARANCE</h4>
          <div className={styles.row} style={{ borderColor: colors.border }} onClick={toggleTheme}>
            <div className={styles.iconContainer} style={{ backgroundColor: colors.primary + '1A' }}>
              {theme === 'light' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"></circle>
                  <line x1="12" y1="1" x2="12" y2="3"></line>
                  <line x1="12" y1="21" x2="12" y2="23"></line>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                  <line x1="1" y1="12" x2="3" y2="12"></line>
                  <line x1="21" y1="12" x2="23" y2="12"></line>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
              )}
            </div>
            <div className={styles.rowContent}>
              <span>Theme</span>
              <span style={{ color: colors.textSecondary, fontSize: 14 }}>
                {theme === 'light' ? 'Light' : 'Dark'}
              </span>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </div>
        </section>

        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <h4 className={styles.sectionTitle} style={{ color: colors.textSecondary }}>DISPLAY MODE</h4>
          <div className={styles.row} style={{ borderColor: colors.border }} onClick={handleToggleLearnerMode}>
            <div className={styles.iconContainer} style={{ backgroundColor: colors.secondary + '1A' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
              </svg>
            </div>
            <div className={styles.rowContent}>
              <span>Learner Mode</span>
              <span style={{ color: colors.textSecondary, fontSize: 14 }}>
                {learnerMode ? 'Show formulas' : 'Hide formulas'}
              </span>
            </div>
            <div 
              className={styles.toggle} 
              style={{ backgroundColor: learnerMode ? colors.secondary : colors.border }}
            >
              <div 
                className={styles.toggleKnob}
                style={{ transform: learnerMode ? 'translateX(20px)' : 'translateX(0)' }}
              />
            </div>
          </div>
          <p className={styles.modeDescription} style={{ color: colors.textSecondary }}>
            When enabled, displays the medical formulas and calculations used in the analysis.
          </p>
        </section>

        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <h4 className={styles.sectionTitle} style={{ color: colors.textSecondary }}>ABOUT</h4>
          <div className={styles.row} style={{ borderColor: colors.border }}>
            <div className={styles.iconContainer} style={{ backgroundColor: colors.primary + '1A' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
            </div>
            <div className={styles.rowContent}>
              <span>Version</span>
            </div>
            <span style={{ color: colors.textSecondary, fontSize: 14 }}>1.0.0</span>
          </div>
          <div className={styles.row} style={{ borderColor: colors.border }} onClick={() => setShowContact(true)}>
            <div className={styles.iconContainer} style={{ backgroundColor: colors.primary + '1A' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </div>
            <div className={styles.rowContent}>
              <span>Send Feedback</span>
              <span style={{ color: colors.textSecondary, fontSize: 14 }}>Questions or suggestions</span>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </div>
        </section>

        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <h4 className={styles.sectionTitle} style={{ color: colors.textSecondary }}>MEDICAL DISCLAIMER</h4>
          <div className={styles.disclaimerContent}>
            <p style={{ color: colors.textSecondary }}>
              ABG Analyzer is intended for educational and informational purposes only. It is designed as a clinical decision support tool and should not be used as the sole basis for medical decisions.
            </p>
            <p style={{ color: colors.textSecondary }}>
              Always correlate arterial blood gas results with the patient's clinical presentation, history, and other diagnostic findings. Treatment decisions should be made by qualified healthcare professionals.
            </p>
            <p style={{ color: colors.textSecondary }}>
              This app is not a substitute for professional medical advice, diagnosis, or treatment. If you have concerns about a patient's condition, consult with appropriate medical specialists.
            </p>
          </div>
        </section>

        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <h4 className={styles.sectionTitle} style={{ color: colors.textSecondary }}>REFERENCES</h4>
          <div className={styles.referenceContent}>
            <p style={{ color: colors.textSecondary }}>
              Acid-base analysis algorithms based on standard clinical guidelines including:
            </p>
            <ul className={styles.referenceList}>
              <li style={{ color: colors.textSecondary }}>Winter's Formula for metabolic acidosis</li>
              <li style={{ color: colors.textSecondary }}>Standard secondary response equations</li>
              <li style={{ color: colors.textSecondary }}>Clinical interpretation guidelines</li>
            </ul>
          </div>
        </section>
      </div>
      <ContactModal isOpen={showContact} onClose={() => setShowContact(false)} />
    </div>
  );
}
