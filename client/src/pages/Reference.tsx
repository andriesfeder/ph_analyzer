import { useTheme } from '../hooks/useTheme';
import styles from './Reference.module.css';

export default function Reference() {
  const { colors } = useTheme();

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <div className={styles.sectionHeader}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
            </svg>
            <h3>Normal ABG Ranges</h3>
          </div>
          <div className={styles.table}>
            <div className={styles.tableHeader} style={{ borderColor: colors.border }}>
              <span style={{ color: colors.textSecondary }}>Parameter</span>
              <span style={{ color: colors.textSecondary }}>Normal</span>
              <span style={{ color: colors.textSecondary }}>Unit</span>
            </div>
            <TableRow parameter="pH" range="7.35 - 7.45" unit="" />
            <TableRow parameter="PaCO2" range="35 - 45" unit="mmHg" />
            <TableRow parameter="HCO3" range="22 - 26" unit="mEq/L" />
          </div>
        </section>

        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <div className={styles.sectionHeader}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="6" y1="3" x2="6" y2="15"></line>
              <circle cx="18" cy="6" r="3"></circle>
              <circle cx="6" cy="18" r="3"></circle>
              <path d="M18 9a9 9 0 0 1-9 9"></path>
            </svg>
            <h3>Interpretation Guide</h3>
          </div>
          <div className={styles.table}>
            <div className={styles.interpretHeader} style={{ borderColor: colors.border }}>
              <span style={{ color: colors.textSecondary }}>Condition</span>
              <span style={{ color: colors.textSecondary }}>pH</span>
              <span style={{ color: colors.textSecondary }}>CO2</span>
              <span style={{ color: colors.textSecondary }}>HCO3</span>
            </div>
            <InterpretRow condition="Resp. Acidosis" ph="Low" paco2="High" hco3="N/High" />
            <InterpretRow condition="Resp. Alkalosis" ph="High" paco2="Low" hco3="N/Low" />
            <InterpretRow condition="Met. Acidosis" ph="Low" paco2="N/Low" hco3="Low" />
            <InterpretRow condition="Met. Alkalosis" ph="High" paco2="N/High" hco3="High" />
          </div>
        </section>

        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <div className={styles.sectionHeader}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            <h3>Secondary Response Formulas</h3>
          </div>
          <div className={styles.formulaList}>
            <FormulaItem 
              title="Metabolic Acidosis (Winter's Formula)"
              formula="Expected PaCO2 = 1.5 x HCO3 + 8"
            />
            <FormulaItem 
              title="Metabolic Alkalosis"
              formula="Expected PaCO2 = 40 + 0.7 x (HCO3 - 24)"
            />
            <FormulaItem 
              title="Acute Respiratory Acidosis"
              formula="HCO3 increases 1 mEq/L per 10 mmHg PCO2 rise"
            />
            <FormulaItem 
              title="Chronic Respiratory Acidosis (>24-48h)"
              formula="HCO3 increases 3.5 mEq/L per 10 mmHg PCO2 rise"
            />
            <FormulaItem 
              title="Acute Respiratory Alkalosis"
              formula="HCO3 decreases 2 mEq/L per 10 mmHg PCO2 fall"
            />
            <FormulaItem 
              title="Chronic Respiratory Alkalosis (>24-48h)"
              formula="HCO3 decreases 5 mEq/L per 10 mmHg PCO2 fall"
            />
          </div>
        </section>

        <section className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
          <div className={styles.sectionHeader}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6"></line>
              <line x1="8" y1="12" x2="21" y2="12"></line>
              <line x1="8" y1="18" x2="21" y2="18"></line>
              <line x1="3" y1="6" x2="3.01" y2="6"></line>
              <line x1="3" y1="12" x2="3.01" y2="12"></line>
              <line x1="3" y1="18" x2="3.01" y2="18"></line>
            </svg>
            <h3>Common Causes</h3>
          </div>
          <div className={styles.causesList}>
            <CauseItem 
              title="Respiratory Acidosis"
              description="COPD, asthma, pneumonia, opioid overdose, neuromuscular disease"
              color={colors.error}
            />
            <CauseItem 
              title="Respiratory Alkalosis"
              description="Hyperventilation, anxiety, pulmonary embolism, early sepsis, high altitude"
              color={colors.secondary}
            />
            <CauseItem 
              title="Metabolic Acidosis"
              description="DKA, lactic acidosis, renal failure, diarrhea, toxins (MUDPILES)"
              color={colors.error}
            />
            <CauseItem 
              title="Metabolic Alkalosis"
              description="Vomiting, NG suction, diuretics, hypokalemia, alkali ingestion"
              color={colors.secondary}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function TableRow({ parameter, range, unit }: { parameter: string; range: string; unit: string }) {
  const { colors } = useTheme();
  return (
    <div className={styles.tableRow} style={{ borderColor: colors.border }}>
      <span style={{ fontWeight: 500 }}>{parameter}</span>
      <span className={styles.monoText}>{range}</span>
      <span style={{ color: colors.textSecondary }}>{unit}</span>
    </div>
  );
}

function InterpretRow({ condition, ph, paco2, hco3 }: { condition: string; ph: string; paco2: string; hco3: string }) {
  const { colors } = useTheme();
  return (
    <div className={styles.interpretRow} style={{ borderColor: colors.border }}>
      <span style={{ fontWeight: 500 }}>{condition}</span>
      <span className={styles.monoText}>{ph}</span>
      <span className={styles.monoText}>{paco2}</span>
      <span className={styles.monoText}>{hco3}</span>
    </div>
  );
}

function FormulaItem({ title, formula }: { title: string; formula: string }) {
  const { colors } = useTheme();
  return (
    <div className={styles.formulaItem}>
      <span style={{ fontWeight: 600 }}>{title}</span>
      <span className={styles.formula} style={{ color: colors.textSecondary }}>{formula}</span>
    </div>
  );
}

function CauseItem({ title, description, color }: { title: string; description: string; color: string }) {
  const { colors } = useTheme();
  return (
    <div className={styles.causeItem}>
      <span style={{ fontWeight: 600, color }}>{title}</span>
      <span style={{ color: colors.textSecondary, fontSize: 14 }}>{description}</span>
    </div>
  );
}
