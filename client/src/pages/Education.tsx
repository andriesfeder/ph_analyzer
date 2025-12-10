import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';
import styles from './Education.module.css';

interface EducationSection {
  id: string;
  title: string;
  icon: string;
  content: {
    heading?: string;
    text: string;
  }[];
}

const EDUCATION_CONTENT: EducationSection[] = [
  {
    id: 'basics',
    title: 'Acid-Base Basics',
    icon: 'book',
    content: [
      {
        heading: 'What is pH?',
        text: 'pH measures the hydrogen ion concentration in blood. Normal arterial pH is 7.35-7.45. Values below 7.35 indicate acidemia, while values above 7.45 indicate alkalemia.',
      },
      {
        heading: 'Buffer Systems',
        text: 'The body maintains pH through three main systems: 1) Bicarbonate buffer system (fastest), 2) Respiratory system (minutes to hours), and 3) Renal system (hours to days).',
      },
      {
        heading: 'Henderson-Hasselbalch',
        text: 'pH = 6.1 + log([HCO3-] / 0.03 x PaCO2). This equation shows the relationship between pH, bicarbonate, and carbon dioxide.',
      },
    ],
  },
  {
    id: 'respiratory',
    title: 'Respiratory Disorders',
    icon: 'wind',
    content: [
      {
        heading: 'Respiratory Acidosis',
        text: 'Caused by hypoventilation leading to CO2 retention. PaCO2 > 45 mmHg. Common causes: COPD, asthma, opioid overdose, neuromuscular disease, obesity hypoventilation.',
      },
      {
        heading: 'Respiratory Alkalosis',
        text: 'Caused by hyperventilation leading to CO2 elimination. PaCO2 < 35 mmHg. Common causes: anxiety, pain, sepsis, pulmonary embolism, high altitude, pregnancy.',
      },
      {
        heading: 'Compensation',
        text: 'Kidneys compensate for respiratory disorders by adjusting HCO3 retention/excretion. Acute: 1-3 mEq/L HCO3 change per 10 mmHg CO2. Chronic (3-5 days): 3-5 mEq/L per 10 mmHg CO2.',
      },
    ],
  },
  {
    id: 'metabolic',
    title: 'Metabolic Disorders',
    icon: 'activity',
    content: [
      {
        heading: 'Metabolic Acidosis',
        text: 'Decreased HCO3 < 22 mEq/L. Two types: High anion gap (lactic acidosis, DKA, uremia, toxins) and Normal anion gap (diarrhea, RTA, carbonic anhydrase inhibitors).',
      },
      {
        heading: 'Metabolic Alkalosis',
        text: 'Increased HCO3 > 26 mEq/L. Common causes: vomiting/NG suction, diuretics, hypokalemia, excess alkali administration, contraction alkalosis.',
      },
      {
        heading: "Winter's Formula",
        text: "Expected PaCO2 = (1.5 x HCO3) + 8 (+/- 2). Used to assess if respiratory compensation is appropriate in metabolic acidosis. If actual PaCO2 differs, a mixed disorder is present.",
      },
    ],
  },
  {
    id: 'anion-gap',
    title: 'Anion Gap',
    icon: 'plus-circle',
    content: [
      {
        heading: 'Calculation',
        text: 'Anion Gap = Na - (Cl + HCO3). Normal: 8-12 mEq/L. Represents unmeasured anions (albumin, phosphate, sulfate, organic acids).',
      },
      {
        heading: 'MUDPILES Mnemonic',
        text: 'High AG metabolic acidosis causes: Methanol, Uremia, DKA/Alcoholic ketoacidosis, Propylene glycol, Iron/Isoniazid, Lactic acidosis, Ethylene glycol, Salicylates.',
      },
      {
        heading: 'Delta-Delta Ratio',
        text: 'Delta Gap / Delta HCO3. Ratio < 1: concurrent non-AG acidosis. Ratio 1-2: pure AG acidosis. Ratio > 2: concurrent metabolic alkalosis or pre-existing elevated HCO3.',
      },
    ],
  },
  {
    id: 'mixed',
    title: 'Mixed Disorders',
    icon: 'layers',
    content: [
      {
        heading: 'Identification',
        text: 'Mixed disorders occur when two or more primary disturbances coexist. Suspect when compensation is more or less than expected, or when values move in unexpected directions.',
      },
      {
        heading: 'Common Combinations',
        text: 'Respiratory acidosis + metabolic alkalosis (COPD + diuretics), Metabolic acidosis + respiratory alkalosis (sepsis), Metabolic acidosis + metabolic alkalosis (vomiting + diarrhea).',
      },
      {
        heading: 'Triple Acid-Base Disorders',
        text: 'Rare but possible. Example: DKA patient with vomiting who develops respiratory failure. High AG acidosis + metabolic alkalosis + respiratory acidosis.',
      },
    ],
  },
  {
    id: 'clinical',
    title: 'Clinical Approach',
    icon: 'clipboard',
    content: [
      {
        heading: 'Step-by-Step Analysis',
        text: '1) Check pH (acidemia vs alkalemia), 2) Determine primary process (CO2 or HCO3 explains pH?), 3) Calculate expected compensation, 4) Calculate anion gap, 5) If high AG, calculate delta-delta.',
      },
      {
        heading: 'Oxygenation Assessment',
        text: 'Always assess PaO2. Hypoxemia (PaO2 < 80 mmHg) may be present regardless of acid-base status. Severe hypoxemia (PaO2 < 60 mmHg) requires urgent intervention.',
      },
      {
        heading: 'A-a Gradient',
        text: 'Alveolar-arterial gradient = (FiO2 x 713) - (PaCO2/0.8) - PaO2. Normal: 5-15 mmHg. Elevated gradient suggests V/Q mismatch, shunt, or diffusion impairment.',
      },
    ],
  },
];

function getIcon(iconName: string, color: string) {
  switch (iconName) {
    case 'book':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
        </svg>
      );
    case 'wind':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"></path>
        </svg>
      );
    case 'activity':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
        </svg>
      );
    case 'plus-circle':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="16"></line>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
      );
    case 'layers':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
          <polyline points="2 12 12 17 22 12"></polyline>
        </svg>
      );
    case 'clipboard':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
        </svg>
      );
    default:
      return null;
  }
}

function ExpandableSection({ section }: { section: EducationSection }) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={styles.section} style={{ backgroundColor: colors.backgroundDefault }}>
      <button className={styles.sectionHeader} onClick={() => setExpanded(!expanded)}>
        <div className={styles.sectionTitleRow}>
          {getIcon(section.icon, colors.primary)}
          <span className={styles.sectionTitle}>{section.title}</span>
        </div>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={expanded ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}></polyline>
        </svg>
      </button>
      {expanded && (
        <div className={styles.sectionContent}>
          {section.content.map((item, index) => (
            <div key={index} className={styles.contentItem}>
              {item.heading && (
                <span className={styles.contentHeading} style={{ color: colors.primary }}>
                  {item.heading}
                </span>
              )}
              <p className={styles.contentText}>{item.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Education() {
  const { colors } = useTheme();

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <p className={styles.intro} style={{ color: colors.textSecondary }}>
          Understanding acid-base physiology is essential for clinical practice. Expand each section to learn more.
        </p>

        {EDUCATION_CONTENT.map((section) => (
          <ExpandableSection key={section.id} section={section} />
        ))}

        <div className={styles.disclaimer} style={{ borderColor: colors.border }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.warning} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span style={{ color: colors.textSecondary }}>
            This educational content is for reference only. Clinical decisions should be based on complete patient assessment and clinical judgment.
          </span>
        </div>
      </div>
    </div>
  );
}
