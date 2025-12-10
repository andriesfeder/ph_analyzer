export interface ABGValues {
  pH: number;
  paCO2: number;
  hco3: number;
  paO2: number;
}

export interface ABGResult {
  pH: number;
  paCO2: number;
  hco3: number;
  paO2: number;
  primaryDisorder: string;
  primaryType: "respiratory" | "metabolic" | "normal";
  compensation: "none" | "partial" | "complete" | "n/a";
  isMixed: boolean;
  interpretation: string;
  status: "acidosis" | "alkalosis" | "normal";
  oxygenStatus: "normal" | "hypoxemia" | "severe_hypoxemia";
}

export const NORMAL_RANGES = {
  pH: { min: 7.35, max: 7.45, unit: "" },
  paCO2: { min: 35, max: 45, unit: "mmHg" },
  hco3: { min: 22, max: 26, unit: "mEq/L" },
  paO2: { min: 80, max: 100, unit: "mmHg" },
};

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

export function analyzeABG(values: ABGValues): ABGResult {
  const { pH, paCO2, hco3, paO2 } = values;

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
    return { ...values, primaryDisorder, primaryType, compensation, isMixed, interpretation, status, oxygenStatus };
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
        interpretation = "Low HCO3 with appropriately low PaCO2 (Winter's formula) indicates metabolic acidosis with appropriate respiratory compensation. Consider calculating anion gap.";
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

  return {
    ...values,
    primaryDisorder: primaryDisorder || "Unable to Classify",
    primaryType,
    compensation,
    isMixed,
    interpretation: interpretation || "Unable to determine acid-base status. Please verify input values.",
    status,
    oxygenStatus,
  };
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

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
