import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Linking, Pressable, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Constants from "expo-constants";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getLearnerMode, setLearnerMode } from "@/lib/storage";

interface SettingsRowProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}

function SettingsRow({ icon, title, subtitle, onPress, rightElement }: SettingsRowProps) {
  const { theme } = useTheme();

  const content = (
    <View style={[styles.row, { borderBottomColor: theme.border }]}>
      <View style={[styles.iconContainer, { backgroundColor: theme.primary + "1A" }]}>
        <Feather name={icon} size={18} color={theme.primary} />
      </View>
      <View style={styles.rowContent}>
        <ThemedText type="body">{title}</ThemedText>
        {subtitle ? (
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {rightElement || (onPress ? (
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      ) : null)}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
        {content}
      </Pressable>
    );
  }

  return content;
}

export default function SettingsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const appVersion = Constants.expoConfig?.version || "1.0.0";
  const [learnerModeEnabled, setLearnerModeEnabled] = useState(false);

  useEffect(() => {
    getLearnerMode().then(setLearnerModeEnabled);
  }, []);

  const handleLearnerModeToggle = async (value: boolean) => {
    setLearnerModeEnabled(value);
    await setLearnerMode(value);
  };

  const handleEmailSupport = () => {
    Linking.openURL("mailto:support@abganalyzer.app?subject=ABG Analyzer Feedback");
  };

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
          <ThemedText type="small" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            DISPLAY MODE
          </ThemedText>
          <SettingsRow
            icon="book-open"
            title="Learner Mode"
            subtitle={learnerModeEnabled ? "Show formulas in results" : "Hide formulas in results"}
            rightElement={
              <Switch
                value={learnerModeEnabled}
                onValueChange={handleLearnerModeToggle}
                trackColor={{ false: theme.border, true: theme.primary + "80" }}
                thumbColor={learnerModeEnabled ? theme.primary : theme.textSecondary}
              />
            }
          />
        </View>

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="small" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            ABOUT
          </ThemedText>
          <SettingsRow
            icon="info"
            title="Version"
            rightElement={
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {appVersion}
              </ThemedText>
            }
          />
          <SettingsRow
            icon="mail"
            title="Send Feedback"
            subtitle="Questions or suggestions"
            onPress={handleEmailSupport}
          />
        </View>

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="small" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            MEDICAL DISCLAIMER
          </ThemedText>
          <View style={styles.disclaimerContent}>
            <ThemedText type="small" style={[styles.disclaimerText, { color: theme.textSecondary }]}>
              ABG Analyzer is intended for educational and informational purposes only. It is designed as a clinical decision support tool and should not be used as the sole basis for medical decisions.
            </ThemedText>
            <ThemedText type="small" style={[styles.disclaimerText, { color: theme.textSecondary, marginTop: Spacing.md }]}>
              Always correlate arterial blood gas results with the patient's clinical presentation, history, and other diagnostic findings. Treatment decisions should be made by qualified healthcare professionals.
            </ThemedText>
            <ThemedText type="small" style={[styles.disclaimerText, { color: theme.textSecondary, marginTop: Spacing.md }]}>
              This app is not a substitute for professional medical advice, diagnosis, or treatment. If you have concerns about a patient's condition, consult with appropriate medical specialists.
            </ThemedText>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="small" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            REFERENCES
          </ThemedText>
          <View style={styles.referenceContent}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Acid-base analysis algorithms based on standard clinical guidelines including:
            </ThemedText>
            <View style={styles.referenceList}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {"\u2022"} Winter's Formula for metabolic acidosis
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {"\u2022"} Standard compensation equations
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {"\u2022"} Clinical interpretation guidelines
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
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  sectionTitle: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  rowContent: {
    flex: 1,
    gap: 2,
  },
  disclaimerContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  disclaimerText: {
    lineHeight: 20,
  },
  referenceContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  referenceList: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
});
