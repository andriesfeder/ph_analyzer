import { useMemo } from 'react';
import { useTheme } from '../hooks/useTheme';
import { ABGResult, getValueStatus, NORMAL_RANGES, ANION_GAP_NORMAL, FormulaInfo } from '../lib/abgAnalyzer';
import styles from './FlowDiagram.module.css';

interface FlowDiagramProps {
  result: ABGResult;
}

type ValueStatus = 'low' | 'normal' | 'high';

interface ValueChip {
  label: string;
  value: number;
  unit: string;
  status: ValueStatus;
  normalMin: number;
  normalMax: number;
}

export function FlowDiagram({ result }: FlowDiagramProps) {
  const { colors } = useTheme();

  const valueChips = useMemo<ValueChip[]>(() => {
    const chips: ValueChip[] = [
      {
        label: 'pH',
        value: result.pH,
        unit: '',
        status: getValueStatus(result.pH, 'pH'),
        normalMin: NORMAL_RANGES.pH.min,
        normalMax: NORMAL_RANGES.pH.max,
      },
      {
        label: 'PaCO2',
        value: result.paCO2,
        unit: 'mmHg',
        status: getValueStatus(result.paCO2, 'paCO2'),
        normalMin: NORMAL_RANGES.paCO2.min,
        normalMax: NORMAL_RANGES.paCO2.max,
      },
      {
        label: 'HCO3',
        value: result.hco3,
        unit: 'mEq/L',
        status: getValueStatus(result.hco3, 'hco3'),
        normalMin: NORMAL_RANGES.hco3.min,
        normalMax: NORMAL_RANGES.hco3.max,
      },
    ];

    if (result.sodium !== undefined && result.chloride !== undefined) {
      chips.push({
        label: 'Na',
        value: result.sodium,
        unit: 'mEq/L',
        status: getValueStatus(result.sodium, 'sodium'),
        normalMin: NORMAL_RANGES.sodium.min,
        normalMax: NORMAL_RANGES.sodium.max,
      });
      chips.push({
        label: 'Cl',
        value: result.chloride,
        unit: 'mEq/L',
        status: getValueStatus(result.chloride, 'chloride'),
        normalMin: NORMAL_RANGES.chloride.min,
        normalMax: NORMAL_RANGES.chloride.max,
      });
    }

    return chips;
  }, [result]);

  const getStatusColor = (status: ValueStatus) => {
    switch (status) {
      case 'low':
        return colors.error;
      case 'high':
        return colors.secondary;
      default:
        return colors.success;
    }
  };

  const getStatusLabel = (status: ValueStatus) => {
    switch (status) {
      case 'low':
        return 'LOW';
      case 'high':
        return 'HIGH';
      default:
        return 'NORMAL';
    }
  };

  const secondaryResponseFormulas = useMemo(() => {
    if (!result.formulas) return [];
    return result.formulas.filter((f) => {
      const name = f.name.toLowerCase();
      return (
        name.includes('secondary response') ||
        name.includes('winter') ||
        (f.isWithinExpectedRange !== undefined)
      );
    });
  }, [result.formulas]);

  const diagnosticFormulas = useMemo(() => {
    if (!result.formulas) return [];
    return result.formulas.filter((f) => {
      const name = f.name.toLowerCase();
      return (
        name.includes('anion gap') ||
        name.includes('delta') ||
        name.includes('albumin')
      );
    });
  }, [result.formulas]);

  const renderConnector = () => (
    <div className={styles.connector} aria-hidden="true">
      <div className={styles.connectorLine} style={{ backgroundColor: colors.border }} />
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke={colors.textSecondary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    </div>
  );

  const renderFormulaNode = (formula: FormulaInfo, index: number) => {
    const isWithinRange = formula.isWithinExpectedRange;
    const hasExpectation = isWithinRange !== undefined;

    return (
      <div
        key={index}
        className={styles.formulaNode}
        style={{
          borderColor: hasExpectation
            ? isWithinRange
              ? colors.success
              : colors.warning
            : colors.border,
        }}
      >
        <div className={styles.formulaNodeHeader}>
          <span className={styles.formulaNodeName} style={{ color: colors.primary }}>
            {formula.name}
          </span>
          {hasExpectation && (
            <span
              className={styles.expectationBadge}
              style={{
                backgroundColor: isWithinRange
                  ? `${colors.success}20`
                  : `${colors.warning}20`,
                color: isWithinRange ? colors.success : colors.warning,
              }}
            >
              {isWithinRange ? 'EXPECTED' : 'UNEXPECTED'}
            </span>
          )}
        </div>
        <div className={styles.formulaNodeContent}>
          <code className={styles.formulaExpression}>{formula.formula}</code>
          {formula.actualValue !== undefined && formula.expectedValue !== undefined && (
            <div className={styles.comparisonRow}>
              <span style={{ color: colors.textSecondary }}>Expected:</span>
              <span className={styles.expectedValue}>
                {formula.expectedValue.toFixed(1)}
                {formula.expectedMin && formula.expectedMax && (
                  <span style={{ color: colors.textSecondary, fontSize: '12px' }}>
                    {' '}
                    ({formula.expectedMin.toFixed(1)} - {formula.expectedMax.toFixed(1)})
                  </span>
                )}
              </span>
              <span style={{ color: colors.textSecondary }}>Actual:</span>
              <span
                className={styles.actualValue}
                style={{
                  color: formula.isWithinExpectedRange ? colors.success : colors.warning,
                }}
              >
                {formula.actualValue.toFixed(1)}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.flowDiagram} aria-label="Diagnostic Flow Diagram">
      <div className={styles.stageContainer}>
        <div className={styles.stageHeader}>
          <div className={styles.stageNumber} style={{ backgroundColor: colors.primary }}>
            1
          </div>
          <span className={styles.stageTitle}>Value Ranges</span>
        </div>
        <div className={styles.stageContent}>
          <div className={styles.valueChipsGrid}>
            {valueChips.map((chip) => (
              <div key={chip.label} className={styles.valueChip}>
                <div className={styles.chipHeader}>
                  <span className={styles.chipLabel}>{chip.label}</span>
                  <span
                    className={styles.chipStatus}
                    style={{
                      backgroundColor: `${getStatusColor(chip.status)}20`,
                      color: getStatusColor(chip.status),
                    }}
                  >
                    {getStatusLabel(chip.status)}
                  </span>
                </div>
                <div className={styles.chipValue}>
                  <span
                    className={styles.chipNumber}
                    style={{ color: getStatusColor(chip.status) }}
                  >
                    {chip.label === 'pH' ? chip.value.toFixed(2) : chip.value}
                  </span>
                  {chip.unit && (
                    <span className={styles.chipUnit} style={{ color: colors.textSecondary }}>
                      {chip.unit}
                    </span>
                  )}
                </div>
                <div className={styles.rangeBar}>
                  <div
                    className={styles.rangeBarTrack}
                    style={{ backgroundColor: `${colors.border}` }}
                  />
                  {(() => {
                    const normalWidth = chip.normalMax - chip.normalMin || 1;
                    const rangeMin = chip.normalMin - normalWidth;
                    const rangeMax = chip.normalMax + normalWidth;
                    const rangeSpan = rangeMax - rangeMin;
                    const normalLeftPct = ((chip.normalMin - rangeMin) / rangeSpan) * 100;
                    const normalWidthPct = ((chip.normalMax - chip.normalMin) / rangeSpan) * 100;
                    const markerPct = Math.min(100, Math.max(0, ((chip.value - rangeMin) / rangeSpan) * 100));
                    return (
                      <>
                        <div
                          className={styles.rangeBarNormal}
                          style={{
                            backgroundColor: `${colors.success}40`,
                            left: `${normalLeftPct}%`,
                            width: `${normalWidthPct}%`,
                          }}
                        />
                        <div
                          className={styles.rangeBarMarker}
                          style={{
                            backgroundColor: getStatusColor(chip.status),
                            left: `${markerPct}%`,
                          }}
                        />
                      </>
                    );
                  })()}
                </div>
                <div className={styles.rangeLabels} style={{ color: colors.textSecondary }}>
                  <span>{chip.normalMin}</span>
                  <span>{chip.normalMax}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {renderConnector()}

      <div className={styles.stageContainer}>
        <div className={styles.stageHeader}>
          <div className={styles.stageNumber} style={{ backgroundColor: colors.secondary }}>
            2
          </div>
          <span className={styles.stageTitle}>Formula Selection</span>
        </div>
        <div className={styles.stageContent}>
          {secondaryResponseFormulas.length > 0 ? (
            <div className={styles.formulaNodes}>
              {secondaryResponseFormulas.map((formula, index) => renderFormulaNode(formula, index))}
            </div>
          ) : (
            <div className={styles.noFormulas} style={{ color: colors.textSecondary }}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>No secondary response formula needed for this disorder</span>
            </div>
          )}
          {diagnosticFormulas.length > 0 && (
            <div className={styles.diagnosticFormulas}>
              <div className={styles.subHeader} style={{ color: colors.textSecondary }}>
                Additional Diagnostics
              </div>
              <div className={styles.formulaNodes}>
                {diagnosticFormulas.map((formula, index) => (
                  <div key={index} className={styles.diagnosticNode}>
                    <span className={styles.diagnosticName} style={{ color: colors.primary }}>
                      {formula.name}
                    </span>
                    <span className={styles.diagnosticResult}>{formula.result}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {renderConnector()}

      <div className={styles.stageContainer}>
        <div className={styles.stageHeader}>
          <div className={styles.stageNumber} style={{ backgroundColor: colors.warning }}>
            3
          </div>
          <span className={styles.stageTitle}>Secondary Response Check</span>
        </div>
        <div className={styles.stageContent}>
          <div className={styles.expectationLanes}>
            <div
              className={styles.expectationLane}
              style={{
                borderColor:
                  secondaryResponseFormulas.length > 0 &&
                  secondaryResponseFormulas.some((f) => f.isWithinExpectedRange === true)
                    ? colors.success
                    : colors.border,
                opacity:
                  secondaryResponseFormulas.length > 0 &&
                  secondaryResponseFormulas.some((f) => f.isWithinExpectedRange === true)
                    ? 1
                    : 0.5,
              }}
            >
              <div className={styles.laneHeader}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={colors.success}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <span style={{ color: colors.success }}>Expected</span>
              </div>
              <div className={styles.laneContent}>
                {secondaryResponseFormulas.filter((f) => f.isWithinExpectedRange === true).length >
                0 ? (
                  <span>Secondary response is appropriate</span>
                ) : (
                  <span style={{ color: colors.textSecondary }}>-</span>
                )}
              </div>
            </div>
            <div
              className={styles.expectationLane}
              style={{
                borderColor:
                  secondaryResponseFormulas.length > 0 &&
                  secondaryResponseFormulas.some((f) => f.isWithinExpectedRange === false)
                    ? colors.warning
                    : colors.border,
                opacity:
                  secondaryResponseFormulas.length > 0 &&
                  secondaryResponseFormulas.some((f) => f.isWithinExpectedRange === false)
                    ? 1
                    : 0.5,
              }}
            >
              <div className={styles.laneHeader}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={colors.warning}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                <span style={{ color: colors.warning }}>Not Expected</span>
              </div>
              <div className={styles.laneContent}>
                {secondaryResponseFormulas.filter((f) => f.isWithinExpectedRange === false).length >
                0 ? (
                  <span>Mixed disorder likely</span>
                ) : (
                  <span style={{ color: colors.textSecondary }}>-</span>
                )}
              </div>
            </div>
          </div>
          {secondaryResponseFormulas.length === 0 && (
            <div className={styles.noCompensation} style={{ color: colors.textSecondary }}>
              Secondary response analysis not applicable for this disorder type
            </div>
          )}
        </div>
      </div>

      {renderConnector()}

      <div className={styles.stageContainer}>
        <div className={styles.stageHeader}>
          <div
            className={styles.stageNumber}
            style={{
              backgroundColor:
                result.status === 'acidosis'
                  ? colors.error
                  : result.status === 'alkalosis'
                  ? colors.secondary
                  : colors.success,
            }}
          >
            4
          </div>
          <span className={styles.stageTitle}>Final Diagnosis</span>
        </div>
        <div className={styles.stageContent}>
          <div
            className={styles.diagnosisCard}
            style={{
              borderColor:
                result.status === 'acidosis'
                  ? colors.error
                  : result.status === 'alkalosis'
                  ? colors.secondary
                  : colors.success,
            }}
          >
            <div className={styles.diagnosisHeader}>
              <span className={styles.diagnosisTitle}>{result.primaryDisorder}</span>
              {result.isMixed && (
                <span
                  className={styles.mixedBadge}
                  style={{ backgroundColor: `${colors.warning}20`, color: colors.warning }}
                >
                  MIXED
                </span>
              )}
            </div>
            <div className={styles.diagnosisDetails}>
              <div className={styles.diagnosisRow}>
                <span style={{ color: colors.textSecondary }}>Type:</span>
                <span>{result.primaryType.charAt(0).toUpperCase() + result.primaryType.slice(1)}</span>
              </div>
              <div className={styles.diagnosisRow}>
                <span style={{ color: colors.textSecondary }}>Status:</span>
                <span
                  style={{
                    color:
                      result.status === 'acidosis'
                        ? colors.error
                        : result.status === 'alkalosis'
                        ? colors.secondary
                        : colors.success,
                  }}
                >
                  {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
                </span>
              </div>
              <div className={styles.diagnosisRow}>
                <span style={{ color: colors.textSecondary }}>Secondary Response:</span>
                <span>
                  {result.secondaryResponse === 'n/a'
                    ? 'N/A'
                    : result.secondaryResponse.charAt(0).toUpperCase() + result.secondaryResponse.slice(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
