import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Fonts } from "@/constants/theme";

interface ReferenceRowProps {
  parameter: string;
  normalRange: string;
  unit: string;
}

function ReferenceRow({ parameter, normalRange, unit }: ReferenceRowProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.tableRow, { borderBottomColor: theme.border }]}>
      <ThemedText type="body" style={styles.parameterCell}>
        {parameter}
      </ThemedText>
      <ThemedText style={[styles.rangeCell, { fontFamily: Fonts?.mono }]}>
        {normalRange}
      </ThemedText>
      <ThemedText type="small" style={[styles.unitCell, { color: theme.textSecondary }]}>
        {unit}
      </ThemedText>
    </View>
  );
}

interface InterpretationRowProps {
  condition: string;
  ph: string;
  paco2: string;
  hco3: string;
}

function InterpretationRow({ condition, ph, paco2, hco3 }: InterpretationRowProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.interpretRow, { borderBottomColor: theme.border }]}>
      <ThemedText type="small" style={styles.conditionCell}>
        {condition}
      </ThemedText>
      <ThemedText type="small" style={[styles.interpretCell, { fontFamily: Fonts?.mono }]}>
        {ph}
      </ThemedText>
      <ThemedText type="small" style={[styles.interpretCell, { fontFamily: Fonts?.mono }]}>
        {paco2}
      </ThemedText>
      <ThemedText type="small" style={[styles.interpretCell, { fontFamily: Fonts?.mono }]}>
        {hco3}
      </ThemedText>
    </View>
  );
}

export default function ReferenceScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.sectionHeader}>
            <Feather name="activity" size={20} color={theme.primary} />
            <ThemedText type="h4">Normal ABG Ranges</ThemedText>
          </View>
          <View style={styles.table}>
            <View style={[styles.tableHeader, { borderBottomColor: theme.border }]}>
              <ThemedText type="small" style={[styles.parameterCell, { color: theme.textSecondary }]}>
                Parameter
              </ThemedText>
              <ThemedText type="small" style={[styles.rangeCell, { color: theme.textSecondary }]}>
                Normal
              </ThemedText>
              <ThemedText type="small" style={[styles.unitCell, { color: theme.textSecondary }]}>
                Unit
              </ThemedText>
            </View>
            <ReferenceRow parameter="pH" normalRange="7.35 - 7.45" unit="" />
            <ReferenceRow parameter="PaCO2" normalRange="35 - 45" unit="mmHg" />
            <ReferenceRow parameter="HCO3" normalRange="22 - 26" unit="mEq/L" />
            <ReferenceRow parameter="PaO2" normalRange="80 - 100" unit="mmHg" />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.sectionHeader}>
            <Feather name="git-branch" size={20} color={theme.primary} />
            <ThemedText type="h4">Interpretation Guide</ThemedText>
          </View>
          <View style={styles.table}>
            <View style={[styles.interpretHeader, { borderBottomColor: theme.border }]}>
              <ThemedText type="small" style={[styles.conditionCell, { color: theme.textSecondary }]}>
                Condition
              </ThemedText>
              <ThemedText type="small" style={[styles.interpretCell, { color: theme.textSecondary }]}>
                pH
              </ThemedText>
              <ThemedText type="small" style={[styles.interpretCell, { color: theme.textSecondary }]}>
                CO2
              </ThemedText>
              <ThemedText type="small" style={[styles.interpretCell, { color: theme.textSecondary }]}>
                HCO3
              </ThemedText>
            </View>
            <InterpretationRow condition="Resp. Acidosis" ph="Low" paco2="High" hco3="N/High" />
            <InterpretationRow condition="Resp. Alkalosis" ph="High" paco2="Low" hco3="N/Low" />
            <InterpretationRow condition="Met. Acidosis" ph="Low" paco2="N/Low" hco3="Low" />
            <InterpretationRow condition="Met. Alkalosis" ph="High" paco2="N/High" hco3="High" />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.sectionHeader}>
            <Feather name="zap" size={20} color={theme.primary} />
            <ThemedText type="h4">Compensation Formulas</ThemedText>
          </View>
          <View style={styles.formulaList}>
            <View style={styles.formulaItem}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                Metabolic Acidosis (Winter's Formula)
              </ThemedText>
              <ThemedText style={[styles.formula, { fontFamily: Fonts?.mono, color: theme.textSecondary }]}>
                Expected PaCO2 = 1.5 x HCO3 + 8
              </ThemedText>
            </View>
            <View style={styles.formulaItem}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                Metabolic Alkalosis
              </ThemedText>
              <ThemedText style={[styles.formula, { fontFamily: Fonts?.mono, color: theme.textSecondary }]}>
                Expected PaCO2 = 40 + 0.7 x (HCO3 - 24)
              </ThemedText>
            </View>
            <View style={styles.formulaItem}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                Chronic Respiratory Acidosis
              </ThemedText>
              <ThemedText style={[styles.formula, { fontFamily: Fonts?.mono, color: theme.textSecondary }]}>
                Expected HCO3 = 24 + 0.35 x (PaCO2 - 40)
              </ThemedText>
            </View>
            <View style={styles.formulaItem}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                Chronic Respiratory Alkalosis
              </ThemedText>
              <ThemedText style={[styles.formula, { fontFamily: Fonts?.mono, color: theme.textSecondary }]}>
                Expected HCO3 = 24 - 0.5 x (40 - PaCO2)
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.sectionHeader}>
            <Feather name="list" size={20} color={theme.primary} />
            <ThemedText type="h4">Common Causes</ThemedText>
          </View>
          <View style={styles.causesList}>
            <View style={styles.causeItem}>
              <ThemedText type="body" style={[styles.causeTitle, { color: theme.error }]}>
                Respiratory Acidosis
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                COPD, asthma, pneumonia, opioid overdose, neuromuscular disease
              </ThemedText>
            </View>
            <View style={styles.causeItem}>
              <ThemedText type="body" style={[styles.causeTitle, { color: theme.secondary }]}>
                Respiratory Alkalosis
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Hyperventilation, anxiety, pulmonary embolism, early sepsis, high altitude
              </ThemedText>
            </View>
            <View style={styles.causeItem}>
              <ThemedText type="body" style={[styles.causeTitle, { color: theme.error }]}>
                Metabolic Acidosis
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                DKA, lactic acidosis, renal failure, diarrhea, toxins (MUDPILES)
              </ThemedText>
            </View>
            <View style={styles.causeItem}>
              <ThemedText type="body" style={[styles.causeTitle, { color: theme.secondary }]}>
                Metabolic Alkalosis
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Vomiting, NG suction, diuretics, hypokalemia, alkali ingestion
              </ThemedText>
            </View>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  section: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  table: {
    gap: 0,
  },
  tableHeader: {
    flexDirection: "row",
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    marginBottom: Spacing.xs,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  parameterCell: {
    flex: 1,
    fontWeight: "500",
  },
  rangeCell: {
    flex: 1,
    textAlign: "center",
  },
  unitCell: {
    width: 60,
    textAlign: "right",
  },
  interpretHeader: {
    flexDirection: "row",
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    marginBottom: Spacing.xs,
  },
  interpretRow: {
    flexDirection: "row",
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  conditionCell: {
    flex: 1.5,
    fontWeight: "500",
  },
  interpretCell: {
    flex: 1,
    textAlign: "center",
  },
  formulaList: {
    gap: Spacing.lg,
  },
  formulaItem: {
    gap: Spacing.xs,
  },
  formula: {
    fontSize: 13,
  },
  causesList: {
    gap: Spacing.md,
  },
  causeItem: {
    gap: Spacing.xs,
  },
  causeTitle: {
    fontWeight: "600",
  },
});
