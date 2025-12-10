import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Fonts } from "@/constants/theme";

interface EducationSection {
  id: string;
  title: string;
  icon: keyof typeof Feather.glyphMap;
  content: {
    heading?: string;
    text: string;
  }[];
}

const EDUCATION_CONTENT: EducationSection[] = [
  {
    id: "basics",
    title: "Acid-Base Basics",
    icon: "book",
    content: [
      {
        heading: "What is pH?",
        text: "pH measures the hydrogen ion concentration in blood. Normal arterial pH is 7.35-7.45. Values below 7.35 indicate acidemia, while values above 7.45 indicate alkalemia.",
      },
      {
        heading: "Buffer Systems",
        text: "The body maintains pH through three main systems: 1) Bicarbonate buffer system (fastest), 2) Respiratory system (minutes to hours), and 3) Renal system (hours to days).",
      },
      {
        heading: "Henderson-Hasselbalch",
        text: "pH = 6.1 + log([HCO3-] / 0.03 x PaCO2). This equation shows the relationship between pH, bicarbonate, and carbon dioxide.",
      },
    ],
  },
  {
    id: "respiratory",
    title: "Respiratory Disorders",
    icon: "wind",
    content: [
      {
        heading: "Respiratory Acidosis",
        text: "Caused by hypoventilation leading to CO2 retention. PaCO2 > 45 mmHg. Common causes: COPD, asthma, opioid overdose, neuromuscular disease, obesity hypoventilation.",
      },
      {
        heading: "Respiratory Alkalosis",
        text: "Caused by hyperventilation leading to CO2 elimination. PaCO2 < 35 mmHg. Common causes: anxiety, pain, sepsis, pulmonary embolism, high altitude, pregnancy.",
      },
      {
        heading: "Compensation",
        text: "Kidneys compensate for respiratory disorders by adjusting HCO3 retention/excretion. Acute: 1-3 mEq/L HCO3 change per 10 mmHg CO2. Chronic (3-5 days): 3-5 mEq/L per 10 mmHg CO2.",
      },
    ],
  },
  {
    id: "metabolic",
    title: "Metabolic Disorders",
    icon: "activity",
    content: [
      {
        heading: "Metabolic Acidosis",
        text: "Decreased HCO3 < 22 mEq/L. Two types: High anion gap (lactic acidosis, DKA, uremia, toxins) and Normal anion gap (diarrhea, RTA, carbonic anhydrase inhibitors).",
      },
      {
        heading: "Metabolic Alkalosis",
        text: "Increased HCO3 > 26 mEq/L. Common causes: vomiting/NG suction, diuretics, hypokalemia, excess alkali administration, contraction alkalosis.",
      },
      {
        heading: "Winter's Formula",
        text: "Expected PaCO2 = (1.5 x HCO3) + 8 (+/- 2). Used to assess if respiratory compensation is appropriate in metabolic acidosis. If actual PaCO2 differs, a mixed disorder is present.",
      },
    ],
  },
  {
    id: "anion-gap",
    title: "Anion Gap",
    icon: "plus-circle",
    content: [
      {
        heading: "Calculation",
        text: "Anion Gap = Na - (Cl + HCO3). Normal: 8-12 mEq/L. Represents unmeasured anions (albumin, phosphate, sulfate, organic acids).",
      },
      {
        heading: "MUDPILES Mnemonic",
        text: "High AG metabolic acidosis causes: Methanol, Uremia, DKA/Alcoholic ketoacidosis, Propylene glycol, Iron/Isoniazid, Lactic acidosis, Ethylene glycol, Salicylates.",
      },
      {
        heading: "Delta-Delta Ratio",
        text: "Delta Gap / Delta HCO3. Ratio < 1: concurrent non-AG acidosis. Ratio 1-2: pure AG acidosis. Ratio > 2: concurrent metabolic alkalosis or pre-existing elevated HCO3.",
      },
    ],
  },
  {
    id: "mixed",
    title: "Mixed Disorders",
    icon: "layers",
    content: [
      {
        heading: "Identification",
        text: "Mixed disorders occur when two or more primary disturbances coexist. Suspect when compensation is more or less than expected, or when values move in unexpected directions.",
      },
      {
        heading: "Common Combinations",
        text: "Respiratory acidosis + metabolic alkalosis (COPD + diuretics), Metabolic acidosis + respiratory alkalosis (sepsis), Metabolic acidosis + metabolic alkalosis (vomiting + diarrhea).",
      },
      {
        heading: "Triple Acid-Base Disorders",
        text: "Rare but possible. Example: DKA patient with vomiting who develops respiratory failure. High AG acidosis + metabolic alkalosis + respiratory acidosis.",
      },
    ],
  },
  {
    id: "clinical",
    title: "Clinical Approach",
    icon: "clipboard",
    content: [
      {
        heading: "Step-by-Step Analysis",
        text: "1) Check pH (acidemia vs alkalemia), 2) Determine primary process (CO2 or HCO3 explains pH?), 3) Calculate expected compensation, 4) Calculate anion gap, 5) If high AG, calculate delta-delta.",
      },
      {
        heading: "Oxygenation Assessment",
        text: "Always assess PaO2. Hypoxemia (PaO2 < 80 mmHg) may be present regardless of acid-base status. Severe hypoxemia (PaO2 < 60 mmHg) requires urgent intervention.",
      },
      {
        heading: "A-a Gradient",
        text: "Alveolar-arterial gradient = (FiO2 x 713) - (PaCO2/0.8) - PaO2. Normal: 5-15 mmHg. Elevated gradient suggests V/Q mismatch, shunt, or diffusion impairment.",
      },
    ],
  },
];

function ExpandableSection({ section }: { section: EducationSection }) {
  const { theme } = useTheme();
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
      <Pressable
        onPress={() => setExpanded(!expanded)}
        style={styles.sectionHeader}
      >
        <View style={styles.sectionTitleRow}>
          <Feather name={section.icon} size={20} color={theme.primary} />
          <ThemedText type="body" style={styles.sectionTitle}>
            {section.title}
          </ThemedText>
        </View>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.textSecondary}
        />
      </Pressable>
      {expanded ? (
        <View style={styles.sectionContent}>
          {section.content.map((item, index) => (
            <View key={index} style={styles.contentItem}>
              {item.heading ? (
                <ThemedText type="small" style={[styles.contentHeading, { color: theme.primary }]}>
                  {item.heading}
                </ThemedText>
              ) : null}
              <ThemedText type="body" style={styles.contentText}>
                {item.text}
              </ThemedText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function EducationScreen() {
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
        <View style={styles.intro}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Understanding acid-base physiology is essential for clinical practice. Expand each section to learn more.
          </ThemedText>
        </View>

        {EDUCATION_CONTENT.map((section) => (
          <ExpandableSection key={section.id} section={section} />
        ))}

        <View style={[styles.disclaimer, { borderColor: theme.border }]}>
          <Feather name="alert-circle" size={16} color={theme.warning} />
          <ThemedText type="small" style={{ color: theme.textSecondary, flex: 1 }}>
            This educational content is for reference only. Clinical decisions should be based on complete patient assessment and clinical judgment.
          </ThemedText>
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
  },
  intro: {
    marginBottom: Spacing.xl,
  },
  section: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontWeight: "600",
  },
  sectionContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.lg,
  },
  contentItem: {
    gap: Spacing.xs,
  },
  contentHeading: {
    fontWeight: "600",
  },
  contentText: {
    lineHeight: 22,
  },
  disclaimer: {
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    flexDirection: "row",
    gap: Spacing.sm,
    alignItems: "flex-start",
  },
});
