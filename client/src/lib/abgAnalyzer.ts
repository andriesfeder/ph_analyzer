export interface ABGValues {
  pH: number;
  paCO2: number;
  hco3: number;
  paO2: number;
  sodium?: number;
  chloride?: number;
  albumin?: number;
}

export interface AnionGapResult {
  anionGap: number;
  correctedAnionGap: number;
  isElevated: boolean;
  interpretation: string;
  causes: string[];
}

export interface DeltaRatioResult {
  deltaGap: number;
  deltaHCO3: number;
  ratio: number;
  interpretation: string;
  additionalDisorder: string | null;
}

export interface FormulaInfo {
  name: string;
  formula: string;
  calculation: string;
  result: string;
  interpretation?: string;
  isWithinExpectedRange?: boolean;
  expectedValue?: number;
  expectedMin?: number;
  expectedMax?: number;
  actualValue?: number;
}

export interface ABGResult {
  pH: number;
  paCO2: number;
  hco3: number;
  paO2: number;
  sodium?: number;
  chloride?: number;
  albumin?: number;
  primaryDisorder: string;
  primaryType: "respiratory" | "metabolic" | "normal";
  compensation: "none" | "partial" | "complete" | "n/a";
  isMixed: boolean;
  interpretation: string;
  status: "acidosis" | "alkalosis" | "normal";
  oxygenStatus: "normal" | "hypoxemia" | "severe_hypoxemia";
  anionGap?: AnionGapResult;
  deltaRatio?: DeltaRatioResult;
  formulas?: FormulaInfo[];
}

export const NORMAL_RANGES = {
  pH: { min: 7.35, max: 7.45, unit: "" },
  paCO2: { min: 35, max: 45, unit: "mmHg" },
  hco3: { min: 22, max: 26, unit: "mEq/L" },
  paO2: { min: 80, max: 100, unit: "mmHg" },
  sodium: { min: 136, max: 145, unit: "mEq/L" },
  chloride: { min: 98, max: 106, unit: "mEq/L" },
  albumin: { min: 3.5, max: 5.0, unit: "g/dL" },
};

export const ANION_GAP_NORMAL = { min: 9, max: 16 };

export function isValueNormal(value: number, param: keyof typeof NORMAL_RANGES): boolean {
  const range = NORMAL_RANGES[param];
  return value >= range.min && value <= range.max;
}

export function getValueStatus(value: number, param: keyof typeof NORMAL_RANGES): "low" | "normal" | "high" {
  const range = NORMAL_RANGES[param];
  if (value < range.min) return "low";
  if (value > range.max) return "high";
  return "normal";
}

export function calculateAnionGap(sodium: number, chloride: number, hco3: number, albumin?: number): AnionGapResult {
  const anionGap = sodium - (chloride + hco3);
  
  const correctedAnionGap = albumin !== undefined 
    ? anionGap + 2.5 * (4 - albumin)
    : anionGap;
  
  const isElevated = correctedAnionGap > ANION_GAP_NORMAL.max;
  
  let interpretation = "";
  let causes: string[] = [];
  
  if (correctedAnionGap > 20) {
    interpretation = "Severely elevated anion gap suggests significant unmeasured anions.";
    causes = [
      "Diabetic ketoacidosis (DKA)",
      "Lactic acidosis",
      "Uremia (renal failure)",
      "Toxic ingestions (methanol, ethylene glycol, salicylates)",
    ];
  } else if (correctedAnionGap > ANION_GAP_NORMAL.max) {
    interpretation = "Elevated anion gap indicates presence of unmeasured anions.";
    causes = [
      "Ketoacidosis (diabetic, alcoholic, starvation)",
      "Lactic acidosis",
      "Renal failure",
      "Toxic ingestions",
    ];
  } else if (correctedAnionGap < ANION_GAP_NORMAL.min) {
    interpretation = "Low anion gap may indicate hypoalbuminemia, hyperglobulinemia, or lithium toxicity.";
    causes = [
      "Hypoalbuminemia",
      "Multiple myeloma (IgG)",
      "Lithium toxicity",
      "Severe hyponatremia",
    ];
  } else {
    interpretation = "Normal anion gap. If metabolic acidosis is present, consider non-anion gap causes.";
    causes = [
      "Diarrhea",
      "Renal tubular acidosis",
      "Early renal failure",
      "Carbonic anhydrase inhibitors",
    ];
  }
  
  return {
    anionGap,
    correctedAnionGap,
    isElevated,
    interpretation,
    causes,
  };
}

export function calculateDeltaRatio(anionGap: number, hco3: number): DeltaRatioResult {
  const normalAnionGap = 10;
  const normalHCO3 = 24;
  
  const deltaGap = anionGap - normalAnionGap;
  const deltaHCO3 = normalHCO3 - hco3;
  
  const ratio = deltaHCO3 > 0 ? deltaGap / deltaHCO3 : 0;
  
  let interpretation = "";
  let additionalDisorder: string | null = null;
  
  if (ratio < 1) {
    interpretation = "Delta ratio < 1 suggests a concurrent non-anion gap metabolic acidosis (hyperchloremic acidosis).";
    additionalDisorder = "Non-anion gap metabolic acidosis";
  } else if (ratio >= 1 && ratio <= 2) {
    interpretation = "Delta ratio 1-2 is consistent with pure high anion gap metabolic acidosis.";
    additionalDisorder = null;
  } else if (ratio > 2) {
    interpretation = "Delta ratio > 2 suggests a concurrent metabolic alkalosis or pre-existing elevated HCO3.";
    additionalDisorder = "Concurrent metabolic alkalosis";
  }
  
  return {
    deltaGap,
    deltaHCO3,
    ratio,
    interpretation,
    additionalDisorder,
  };
}

export function analyzeABG(values: ABGValues): ABGResult {
  const { pH, paCO2, hco3, paO2, sodium, chloride, albumin } = values;

  let primaryDisorder = "";
  let primaryType: "respiratory" | "metabolic" | "normal" = "normal";
  let compensation: "none" | "partial" | "complete" | "n/a" = "n/a";
  let isMixed = false;
  let interpretation = "";
  let status: "acidosis" | "alkalosis" | "normal" = "normal";
  const formulas: FormulaInfo[] = [];

  const pHStatus = getValueStatus(pH, "pH");
  const paCO2Status = getValueStatus(paCO2, "paCO2");
  const hco3Status = getValueStatus(hco3, "hco3");

  let oxygenStatus: "normal" | "hypoxemia" | "severe_hypoxemia" = "normal";
  if (paO2 < 60) {
    oxygenStatus = "severe_hypoxemia";
  } else if (paO2 < 80) {
    oxygenStatus = "hypoxemia";
  }

  if (pHStatus === "normal" && paCO2Status === "normal" && hco3Status === "normal") {
    primaryDisorder = "Normal Acid-Base Status";
    interpretation = "All arterial blood gas values are within normal limits. The acid-base balance is normal.";
    if (oxygenStatus !== "normal") {
      interpretation += oxygenStatus === "severe_hypoxemia"
        ? " However, severe hypoxemia is present (PaO2 < 60 mmHg)."
        : " Mild hypoxemia is noted (PaO2 < 80 mmHg).";
    }
    
    return { 
      ...values, 
      primaryDisorder, 
      primaryType, 
      compensation, 
      isMixed, 
      interpretation, 
      status, 
      oxygenStatus,
    };
  }

  if (pHStatus === "low") {
    status = "acidosis";

    if (paCO2Status === "high" && hco3Status === "normal") {
      primaryDisorder = "Acute Respiratory Acidosis";
      primaryType = "respiratory";
      compensation = "none";
      interpretation = "Elevated PaCO2 with normal HCO3 indicates acute respiratory acidosis without metabolic compensation. This suggests acute hypoventilation.";
    } else if (paCO2Status === "high" && hco3Status === "high") {
      primaryDisorder = "Chronic Respiratory Acidosis";
      primaryType = "respiratory";
      const expectedHCO3 = 24 + 0.35 * (paCO2 - 40);
      const isHCO3WithinRange = hco3 >= expectedHCO3 - 2 && hco3 <= expectedHCO3 + 2;
      formulas.push({
        name: "Chronic Respiratory Acidosis Compensation",
        formula: "Expected HCO3 = 24 + 0.35 x (PaCO2 - 40)",
        calculation: `24 + 0.35 x (${paCO2} - 40) = 24 + 0.35 x ${paCO2 - 40}`,
        result: `Expected HCO3 = ${expectedHCO3.toFixed(1)} mEq/L (range: ${(expectedHCO3 - 2).toFixed(1)} - ${(expectedHCO3 + 2).toFixed(1)})`,
        interpretation: `Actual HCO3 = ${hco3} mEq/L`,
        isWithinExpectedRange: isHCO3WithinRange,
        expectedValue: expectedHCO3,
        expectedMin: expectedHCO3 - 2,
        expectedMax: expectedHCO3 + 2,
        actualValue: hco3
      });
      if (hco3 >= expectedHCO3 - 2 && hco3 <= expectedHCO3 + 2) {
        compensation = "partial";
        interpretation = "Elevated PaCO2 with appropriately elevated HCO3 suggests chronic respiratory acidosis with metabolic compensation. This indicates chronic hypoventilation (e.g., COPD, obesity hypoventilation).";
      } else if (hco3 > expectedHCO3 + 2) {
        isMixed = true;
        primaryDisorder = "Mixed Respiratory Acidosis + Metabolic Alkalosis";
        interpretation = "HCO3 is higher than expected for chronic respiratory compensation, suggesting a concurrent metabolic alkalosis.";
      }
    } else if (hco3Status === "low" && paCO2Status === "normal") {
      primaryDisorder = "Acute Metabolic Acidosis";
      primaryType = "metabolic";
      compensation = "none";
      interpretation = "Low HCO3 with normal PaCO2 indicates acute metabolic acidosis without respiratory compensation. Compensation is expected to develop within hours.";
    } else if (hco3Status === "low" && paCO2Status === "low") {
      primaryDisorder = "Metabolic Acidosis";
      primaryType = "metabolic";
      const expectedPaCO2 = 1.5 * hco3 + 8;
      const isPaCO2WithinRange = paCO2 >= expectedPaCO2 - 2 && paCO2 <= expectedPaCO2 + 2;
      formulas.push({
        name: "Winter's Formula",
        formula: "Expected PaCO2 = 1.5 x HCO3 + 8 (range +/- 2)",
        calculation: `1.5 x ${hco3} + 8 = ${(1.5 * hco3).toFixed(1)} + 8`,
        result: `Expected PaCO2 = ${expectedPaCO2.toFixed(1)} mmHg (range: ${(expectedPaCO2 - 2).toFixed(1)} - ${(expectedPaCO2 + 2).toFixed(1)})`,
        interpretation: `Actual PaCO2 = ${paCO2} mmHg`,
        isWithinExpectedRange: isPaCO2WithinRange,
        expectedValue: expectedPaCO2,
        expectedMin: expectedPaCO2 - 2,
        expectedMax: expectedPaCO2 + 2,
        actualValue: paCO2
      });
      if (paCO2 >= expectedPaCO2 - 2 && paCO2 <= expectedPaCO2 + 2) {
        compensation = "partial";
        interpretation = "Low HCO3 with appropriately low PaCO2 (Winter's formula) indicates metabolic acidosis with appropriate respiratory compensation.";
      } else if (paCO2 < expectedPaCO2 - 2) {
        isMixed = true;
        primaryDisorder = "Mixed Metabolic Acidosis + Respiratory Alkalosis";
        interpretation = "PaCO2 is lower than expected by Winter's formula, indicating a concurrent respiratory alkalosis.";
      } else {
        isMixed = true;
        primaryDisorder = "Mixed Metabolic Acidosis + Respiratory Acidosis";
        interpretation = "PaCO2 is higher than expected by Winter's formula, indicating a concurrent respiratory acidosis.";
      }
    } else if (paCO2Status === "high" && hco3Status === "low") {
      isMixed = true;
      primaryDisorder = "Mixed Respiratory + Metabolic Acidosis";
      primaryType = "metabolic";
      interpretation = "Both elevated PaCO2 and low HCO3 indicate a mixed respiratory and metabolic acidosis. This is a serious condition requiring immediate attention.";
    }
  } else if (pHStatus === "high") {
    status = "alkalosis";

    if (paCO2Status === "low" && hco3Status === "normal") {
      primaryDisorder = "Acute Respiratory Alkalosis";
      primaryType = "respiratory";
      compensation = "none";
      interpretation = "Low PaCO2 with normal HCO3 indicates acute respiratory alkalosis without metabolic compensation. This suggests acute hyperventilation.";
    } else if (paCO2Status === "low" && hco3Status === "low") {
      primaryDisorder = "Chronic Respiratory Alkalosis";
      primaryType = "respiratory";
      const expectedHCO3 = 24 - 0.5 * (40 - paCO2);
      const isHCO3WithinRange = hco3 >= expectedHCO3 - 2 && hco3 <= expectedHCO3 + 2;
      formulas.push({
        name: "Chronic Respiratory Alkalosis Compensation",
        formula: "Expected HCO3 = 24 - 0.5 x (40 - PaCO2)",
        calculation: `24 - 0.5 x (40 - ${paCO2}) = 24 - 0.5 x ${40 - paCO2}`,
        result: `Expected HCO3 = ${expectedHCO3.toFixed(1)} mEq/L (range: ${(expectedHCO3 - 2).toFixed(1)} - ${(expectedHCO3 + 2).toFixed(1)})`,
        interpretation: `Actual HCO3 = ${hco3} mEq/L`,
        isWithinExpectedRange: isHCO3WithinRange,
        expectedValue: expectedHCO3,
        expectedMin: expectedHCO3 - 2,
        expectedMax: expectedHCO3 + 2,
        actualValue: hco3
      });
      if (hco3 >= expectedHCO3 - 2 && hco3 <= expectedHCO3 + 2) {
        compensation = "partial";
        interpretation = "Low PaCO2 with appropriately low HCO3 suggests chronic respiratory alkalosis with metabolic compensation.";
      } else if (hco3 < expectedHCO3 - 2) {
        isMixed = true;
        primaryDisorder = "Mixed Respiratory Alkalosis + Metabolic Acidosis";
        interpretation = "HCO3 is lower than expected for chronic respiratory compensation, suggesting a concurrent metabolic acidosis.";
      }
    } else if (hco3Status === "high" && paCO2Status === "normal") {
      primaryDisorder = "Acute Metabolic Alkalosis";
      primaryType = "metabolic";
      compensation = "none";
      interpretation = "High HCO3 with normal PaCO2 indicates acute metabolic alkalosis without respiratory compensation. Common causes include vomiting, diuretic use, or alkali administration.";
    } else if (hco3Status === "high" && paCO2Status === "high") {
      primaryDisorder = "Metabolic Alkalosis";
      primaryType = "metabolic";
      const expectedPaCO2 = 40 + 0.7 * (hco3 - 24);
      const isPaCO2WithinRange = paCO2 >= expectedPaCO2 - 2 && paCO2 <= expectedPaCO2 + 2;
      formulas.push({
        name: "Metabolic Alkalosis Compensation",
        formula: "Expected PaCO2 = 40 + 0.7 x (HCO3 - 24)",
        calculation: `40 + 0.7 x (${hco3} - 24) = 40 + 0.7 x ${hco3 - 24}`,
        result: `Expected PaCO2 = ${expectedPaCO2.toFixed(1)} mmHg (range: ${(expectedPaCO2 - 2).toFixed(1)} - ${(expectedPaCO2 + 2).toFixed(1)})`,
        interpretation: `Actual PaCO2 = ${paCO2} mmHg`,
        isWithinExpectedRange: isPaCO2WithinRange,
        expectedValue: expectedPaCO2,
        expectedMin: expectedPaCO2 - 2,
        expectedMax: expectedPaCO2 + 2,
        actualValue: paCO2
      });
      if (paCO2 >= expectedPaCO2 - 2 && paCO2 <= expectedPaCO2 + 2) {
        compensation = "partial";
        interpretation = "High HCO3 with appropriately elevated PaCO2 indicates metabolic alkalosis with appropriate respiratory compensation.";
      } else if (paCO2 > expectedPaCO2 + 2) {
        isMixed = true;
        primaryDisorder = "Mixed Metabolic Alkalosis + Respiratory Acidosis";
        interpretation = "PaCO2 is higher than expected for metabolic compensation, indicating a concurrent respiratory acidosis.";
      } else {
        isMixed = true;
        primaryDisorder = "Mixed Metabolic Alkalosis + Respiratory Alkalosis";
        interpretation = "PaCO2 is lower than expected for metabolic compensation, indicating a concurrent respiratory alkalosis.";
      }
    } else if (paCO2Status === "low" && hco3Status === "high") {
      isMixed = true;
      primaryDisorder = "Mixed Respiratory + Metabolic Alkalosis";
      primaryType = "metabolic";
      interpretation = "Both low PaCO2 and high HCO3 indicate a mixed respiratory and metabolic alkalosis.";
    }
  } else {
    if (paCO2Status === "high" && hco3Status === "high") {
      isMixed = true;
      primaryDisorder = "Compensated Respiratory Acidosis or Mixed Disorder";
      primaryType = "respiratory";
      compensation = "complete";
      interpretation = "Normal pH with elevated PaCO2 and HCO3 suggests either fully compensated chronic respiratory acidosis or a mixed metabolic alkalosis with respiratory acidosis.";
    } else if (paCO2Status === "low" && hco3Status === "low") {
      isMixed = true;
      primaryDisorder = "Compensated Respiratory Alkalosis or Mixed Disorder";
      primaryType = "respiratory";
      compensation = "complete";
      interpretation = "Normal pH with low PaCO2 and HCO3 suggests either fully compensated chronic respiratory alkalosis or a mixed metabolic acidosis with respiratory alkalosis.";
    } else if (paCO2Status === "low" && hco3Status === "high") {
      isMixed = true;
      primaryDisorder = "Mixed Metabolic Alkalosis + Respiratory Alkalosis";
      primaryType = "metabolic";
      interpretation = "Normal pH with low PaCO2 and high HCO3 indicates a mixed metabolic alkalosis with respiratory alkalosis.";
    } else if (paCO2Status === "high" && hco3Status === "low") {
      isMixed = true;
      primaryDisorder = "Mixed Metabolic Acidosis + Respiratory Acidosis";
      primaryType = "metabolic";
      interpretation = "Normal pH with high PaCO2 and low HCO3 indicates a mixed metabolic acidosis with respiratory acidosis.";
    }
  }

  if (oxygenStatus !== "normal" && interpretation) {
    interpretation += oxygenStatus === "severe_hypoxemia"
      ? " Additionally, severe hypoxemia is present (PaO2 < 60 mmHg), requiring urgent attention."
      : " Mild hypoxemia is also noted (PaO2 < 80 mmHg).";
  }

  let anionGapResult: AnionGapResult | undefined;
  let deltaRatioResult: DeltaRatioResult | undefined;

  if (sodium !== undefined && chloride !== undefined) {
    anionGapResult = calculateAnionGap(sodium, chloride, hco3, albumin);
    
    formulas.push({
      name: "Anion Gap",
      formula: "AG = Na - (Cl + HCO3)",
      calculation: `${sodium} - (${chloride} + ${hco3}) = ${sodium} - ${chloride + hco3}`,
      result: `Anion Gap = ${anionGapResult.anionGap.toFixed(1)} mEq/L`,
      interpretation: `Normal range: ${ANION_GAP_NORMAL.min}-${ANION_GAP_NORMAL.max} mEq/L`
    });
    
    if (albumin !== undefined) {
      formulas.push({
        name: "Albumin-Corrected Anion Gap",
        formula: "Corrected AG = AG + 2.5 x (4 - Albumin)",
        calculation: `${anionGapResult.anionGap.toFixed(1)} + 2.5 x (4 - ${albumin}) = ${anionGapResult.anionGap.toFixed(1)} + ${(2.5 * (4 - albumin)).toFixed(1)}`,
        result: `Corrected AG = ${anionGapResult.correctedAnionGap.toFixed(1)} mEq/L`,
        interpretation: "Corrects for hypoalbuminemia"
      });
    }
    
    if (anionGapResult.isElevated && status === "acidosis" && primaryType === "metabolic") {
      interpretation += ` Anion gap is elevated at ${anionGapResult.correctedAnionGap.toFixed(1)} mEq/L, suggesting high anion gap metabolic acidosis.`;
      
      deltaRatioResult = calculateDeltaRatio(anionGapResult.anionGap, hco3);
      
      formulas.push({
        name: "Delta-Delta Ratio",
        formula: "Ratio = (AG - 10) / (24 - HCO3)",
        calculation: `(${anionGapResult.anionGap.toFixed(1)} - 10) / (24 - ${hco3}) = ${deltaRatioResult.deltaGap.toFixed(1)} / ${deltaRatioResult.deltaHCO3.toFixed(1)}`,
        result: `Delta Ratio = ${deltaRatioResult.ratio.toFixed(2)}`,
        interpretation: "< 1: concurrent NAGMA, 1-2: pure HAGMA, > 2: concurrent metabolic alkalosis"
      });
      
      if (deltaRatioResult.additionalDisorder) {
        interpretation += ` ${deltaRatioResult.interpretation}`;
        isMixed = true;
      }
    } else if (!anionGapResult.isElevated && status === "acidosis" && primaryType === "metabolic") {
      interpretation += ` Anion gap is normal at ${anionGapResult.correctedAnionGap.toFixed(1)} mEq/L, indicating non-anion gap (hyperchloremic) metabolic acidosis.`;
    }
  }

  return {
    ...values,
    primaryDisorder: primaryDisorder || "Unable to Classify",
    primaryType,
    compensation,
    isMixed,
    interpretation: interpretation || "Unable to determine acid-base status. Please verify input values.",
    status,
    oxygenStatus,
    anionGap: anionGapResult,
    deltaRatio: deltaRatioResult,
    formulas: formulas.length > 0 ? formulas : undefined,
  };
}

export function generateEMRText(result: ABGResult): string {
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  let emrText = `ABG ANALYSIS - ${date}
========================================

ARTERIAL BLOOD GAS VALUES:
  pH:     ${result.pH.toFixed(2)}
  PaCO2:  ${result.paCO2} mmHg
  HCO3:   ${result.hco3} mEq/L
  PaO2:   ${result.paO2} mmHg`;

  if (result.sodium !== undefined) {
    emrText += `
  Na:     ${result.sodium} mEq/L`;
  }
  if (result.chloride !== undefined) {
    emrText += `
  Cl:     ${result.chloride} mEq/L`;
  }

  emrText += `

ASSESSMENT:
  Primary Disorder: ${result.primaryDisorder}
  Type: ${result.primaryType.charAt(0).toUpperCase() + result.primaryType.slice(1)}
  Status: ${result.status.charAt(0).toUpperCase() + result.status.slice(1)}
  Compensation: ${result.compensation === "n/a" ? "N/A" : result.compensation.charAt(0).toUpperCase() + result.compensation.slice(1)}`;

  if (result.anionGap) {
    emrText += `
  Anion Gap: ${result.anionGap.correctedAnionGap.toFixed(1)} mEq/L (${result.anionGap.isElevated ? "Elevated" : "Normal"})`;
  }

  if (result.deltaRatio) {
    emrText += `
  Delta-Delta Ratio: ${result.deltaRatio.ratio.toFixed(2)}`;
  }

  if (result.oxygenStatus !== "normal") {
    emrText += `
  Oxygenation: ${result.oxygenStatus === "severe_hypoxemia" ? "Severe Hypoxemia" : "Hypoxemia"}`;
  }

  emrText += `

INTERPRETATION:
${result.interpretation}

========================================
Generated by ABG Analyzer`;

  return emrText;
}

export function validateABGValues(values: Partial<ABGValues>): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (values.pH === undefined || values.pH === null || isNaN(values.pH)) {
    errors.pH = "pH is required";
  } else if (values.pH < 6.8 || values.pH > 7.8) {
    errors.pH = "pH must be between 6.8 and 7.8";
  }

  if (values.paCO2 === undefined || values.paCO2 === null || isNaN(values.paCO2)) {
    errors.paCO2 = "PaCO2 is required";
  } else if (values.paCO2 < 10 || values.paCO2 > 150) {
    errors.paCO2 = "PaCO2 must be between 10 and 150";
  }

  if (values.hco3 === undefined || values.hco3 === null || isNaN(values.hco3)) {
    errors.hco3 = "HCO3 is required";
  } else if (values.hco3 < 1 || values.hco3 > 60) {
    errors.hco3 = "HCO3 must be between 1 and 60";
  }

  if (values.paO2 === undefined || values.paO2 === null || isNaN(values.paO2)) {
    errors.paO2 = "PaO2 is required";
  } else if (values.paO2 < 20 || values.paO2 > 600) {
    errors.paO2 = "PaO2 must be between 20 and 600";
  }

  if (values.sodium !== undefined && !isNaN(values.sodium) && (values.sodium < 100 || values.sodium > 180)) {
    errors.sodium = "Sodium must be between 100 and 180";
  }

  if (values.chloride !== undefined && !isNaN(values.chloride) && (values.chloride < 70 || values.chloride > 140)) {
    errors.chloride = "Chloride must be between 70 and 140";
  }

  if (values.albumin !== undefined && !isNaN(values.albumin) && (values.albumin < 1 || values.albumin > 6)) {
    errors.albumin = "Albumin must be between 1 and 6";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
