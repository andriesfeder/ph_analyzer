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

export interface DifferentialDiagnosis {
  condition: string;
  likelihood: "high" | "moderate" | "low";
  description: string;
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
  differentials: DifferentialDiagnosis[];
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

export const ANION_GAP_NORMAL = { min: 8, max: 12 };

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

export function getDifferentialDiagnosis(result: Partial<ABGResult>): DifferentialDiagnosis[] {
  const differentials: DifferentialDiagnosis[] = [];
  
  if (result.status === "acidosis" && result.primaryType === "metabolic") {
    if (result.anionGap?.isElevated) {
      differentials.push(
        { condition: "Diabetic Ketoacidosis", likelihood: "high", description: "Check glucose, ketones, insulin history" },
        { condition: "Lactic Acidosis", likelihood: "high", description: "Check lactate, perfusion status, sepsis workup" },
        { condition: "Uremic Acidosis", likelihood: "moderate", description: "Check BUN, creatinine, GFR" },
        { condition: "Toxic Ingestion", likelihood: "moderate", description: "Consider methanol, ethylene glycol, salicylate levels" }
      );
    } else {
      differentials.push(
        { condition: "Diarrhea", likelihood: "high", description: "GI fluid losses, check stool output" },
        { condition: "Renal Tubular Acidosis", likelihood: "moderate", description: "Check urine pH, potassium levels" },
        { condition: "Hyperchloremic Acidosis", likelihood: "moderate", description: "Saline infusion, carbonic anhydrase inhibitors" }
      );
    }
  } else if (result.status === "acidosis" && result.primaryType === "respiratory") {
    differentials.push(
      { condition: "COPD Exacerbation", likelihood: "high", description: "Check chest X-ray, bronchodilator response" },
      { condition: "Acute Asthma", likelihood: "moderate", description: "Check peak flow, wheezing, bronchodilator response" },
      { condition: "Opioid/Sedative Overdose", likelihood: "moderate", description: "Check pupil size, naloxone response" },
      { condition: "Neuromuscular Disease", likelihood: "low", description: "Check for weakness, respiratory muscle function" }
    );
  } else if (result.status === "alkalosis" && result.primaryType === "metabolic") {
    differentials.push(
      { condition: "Vomiting/NG Suction", likelihood: "high", description: "GI losses, check volume status" },
      { condition: "Diuretic Use", likelihood: "high", description: "Check potassium, medication history" },
      { condition: "Hypokalemia", likelihood: "moderate", description: "Check serum potassium, ECG" },
      { condition: "Hyperaldosteronism", likelihood: "low", description: "Check aldosterone, renin levels" }
    );
  } else if (result.status === "alkalosis" && result.primaryType === "respiratory") {
    differentials.push(
      { condition: "Anxiety/Hyperventilation", likelihood: "high", description: "Assess psychological state, breathing pattern" },
      { condition: "Pulmonary Embolism", likelihood: "moderate", description: "Check D-dimer, CT angiography" },
      { condition: "Early Sepsis", likelihood: "moderate", description: "Check WBC, cultures, lactate" },
      { condition: "High Altitude", likelihood: "low", description: "Check altitude, acclimatization history" }
    );
  }
  
  if (result.oxygenStatus === "severe_hypoxemia") {
    differentials.unshift(
      { condition: "Acute Respiratory Failure", likelihood: "high", description: "Urgent assessment for intubation, supplemental O2" }
    );
  }
  
  return differentials;
}

export function analyzeABG(values: ABGValues): ABGResult {
  const { pH, paCO2, hco3, paO2, sodium, chloride, albumin } = values;

  let primaryDisorder = "";
  let primaryType: "respiratory" | "metabolic" | "normal" = "normal";
  let compensation: "none" | "partial" | "complete" | "n/a" = "n/a";
  let isMixed = false;
  let interpretation = "";
  let status: "acidosis" | "alkalosis" | "normal" = "normal";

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
    
    const baseResult: ABGResult = { 
      ...values, 
      primaryDisorder, 
      primaryType, 
      compensation, 
      isMixed, 
      interpretation, 
      status, 
      oxygenStatus,
      differentials: []
    };
    baseResult.differentials = getDifferentialDiagnosis(baseResult);
    return baseResult;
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
    
    if (anionGapResult.isElevated && status === "acidosis" && primaryType === "metabolic") {
      interpretation += ` Anion gap is elevated at ${anionGapResult.correctedAnionGap.toFixed(1)} mEq/L, suggesting high anion gap metabolic acidosis.`;
      
      deltaRatioResult = calculateDeltaRatio(anionGapResult.anionGap, hco3);
      if (deltaRatioResult.additionalDisorder) {
        interpretation += ` ${deltaRatioResult.interpretation}`;
        isMixed = true;
      }
    } else if (!anionGapResult.isElevated && status === "acidosis" && primaryType === "metabolic") {
      interpretation += ` Anion gap is normal at ${anionGapResult.correctedAnionGap.toFixed(1)} mEq/L, indicating non-anion gap (hyperchloremic) metabolic acidosis.`;
    }
  }

  const result: ABGResult = {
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
    differentials: [],
  };
  
  result.differentials = getDifferentialDiagnosis(result);

  return result;
}

export function validateABGValues(values: Partial<ABGValues>): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (values.pH === undefined || values.pH === null) {
    errors.pH = "pH is required";
  } else if (values.pH < 6.8 || values.pH > 7.8) {
    errors.pH = "pH must be between 6.8 and 7.8";
  }

  if (values.paCO2 === undefined || values.paCO2 === null) {
    errors.paCO2 = "PaCO2 is required";
  } else if (values.paCO2 < 10 || values.paCO2 > 150) {
    errors.paCO2 = "PaCO2 must be between 10 and 150";
  }

  if (values.hco3 === undefined || values.hco3 === null) {
    errors.hco3 = "HCO3 is required";
  } else if (values.hco3 < 1 || values.hco3 > 60) {
    errors.hco3 = "HCO3 must be between 1 and 60";
  }

  if (values.paO2 === undefined || values.paO2 === null) {
    errors.paO2 = "PaO2 is required";
  } else if (values.paO2 < 20 || values.paO2 > 600) {
    errors.paO2 = "PaO2 must be between 20 and 600";
  }

  if (values.sodium !== undefined && (values.sodium < 100 || values.sodium > 180)) {
    errors.sodium = "Sodium must be between 100 and 180";
  }

  if (values.chloride !== undefined && (values.chloride < 70 || values.chloride > 140)) {
    errors.chloride = "Chloride must be between 70 and 140";
  }

  if (values.albumin !== undefined && (values.albumin < 1 || values.albumin > 6)) {
    errors.albumin = "Albumin must be between 1 and 6";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
