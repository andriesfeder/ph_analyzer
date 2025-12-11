import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Pressable, Share, Platform, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { StatusBadge } from "@/components/StatusBadge";
import { ResultCard } from "@/components/ResultCard";
import { useTheme } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { Spacing, BorderRadius, Shadows, Fonts } from "@/constants/theme";
import { NORMAL_RANGES, getValueStatus, ANION_GAP_NORMAL, generateEMRText, FormulaMetadata } from "@/lib/abg-analyzer";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getLearnerMode } from "@/lib/storage";

type ResultsRouteProp = RouteProp<RootStackParamList, "Results">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Results">;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ResultsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ResultsRouteProp>();
  const { result } = route.params;
  const { maxContentWidth, containerPadding } = useResponsive();
  const [learnerMode, setLearnerMode] = useState(false);

  useEffect(() => {
    getLearnerMode().then(setLearnerMode);
  }, []);

  const buttonScale = useSharedValue(1);
  const exportButtonScale = useSharedValue(1);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const animatedExportButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: exportButtonScale.value }],
  }));

  const handlePressIn = () => {
    buttonScale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handleExportPressIn = () => {
    exportButtonScale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handleExportPressOut = () => {
    exportButtonScale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handleExportEMR = async () => {
    const emrText = generateEMRText(result);
    
    try {
      await Clipboard.setStringAsync(emrText);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      if (Platform.OS === "web") {
        alert("Results copied to clipboard for EMR");
      } else {
        Alert.alert(
          "Copied to Clipboard",
          "ABG analysis results have been copied and are ready to paste into your EMR.",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      console.error("Copy error:", error);
      if (Platform.OS === "web") {
        alert("Failed to copy. Please try again.");
      } else {
        Alert.alert("Error", "Failed to copy results. Please try again.");
      }
    }
  };

  const handleShare = async () => {
    const emrText = generateEMRText(result);

    try {
      await Share.share({ message: emrText });
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (error) {
      console.error("Share error:", error);
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={handleShare} hitSlop={12}>
          <Feather name="share-2" size={22} color={theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, theme.text]);

  const getStatusColor = () => {
    switch (result.status) {
      case "acidosis":
        return theme.error;
      case "alkalosis":
        return theme.secondary;
      default:
        return theme.success;
    }
  };

  const getCompensationText = () => {
    switch (result.compensation) {
      case "none":
        return "No compensation";
      case "partial":
        return "Partial compensation";
      case "complete":
        return "Complete compensation";
      default:
        return "N/A";
    }
  };

  const handleNewCalculation = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.goBack();
  };

  const renderValueRow = (label: string, value: number, unit: string, paramKey: "pH" | "paCO2" | "hco3" | "paO2" | "sodium" | "chloride" | "albumin") => {
    const status = getValueStatus(value, paramKey);

    return (
      <View style={styles.valueRow}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {label}
        </ThemedText>
        <View style={styles.valueContainer}>
          <ThemedText style={[styles.valueText, { fontFamily: Fonts?.mono }]}>
            {value}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {unit}
          </ThemedText>
          {status !== "normal" ? (
            <Feather
              name="alert-circle"
              size={16}
              color={theme.warning}
              style={{ marginLeft: Spacing.xs }}
            />
          ) : (
            <Feather
              name="check-circle"
              size={16}
              color={theme.success}
              style={{ marginLeft: Spacing.xs }}
            />
          )}
        </View>
      </View>
    );
  };

  const contentStyle = maxContentWidth ? { 
    maxWidth: maxContentWidth, 
    width: "100%" as const,
    alignSelf: "center" as const,
  } : {};

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Spacing.xl,
            paddingBottom: insets.bottom + Spacing.buttonHeight * 2 + Spacing["4xl"] + Spacing.lg,
            paddingHorizontal: containerPadding,
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={contentStyle}>
        <View style={[styles.primaryCard, { backgroundColor: theme.backgroundDefault }]}>
          <StatusBadge
            status={result.isMixed ? "mixed" : result.status}
            text={result.isMixed ? "Mixed Disorder" : result.status.toUpperCase()}
            size="large"
          />
          <ThemedText type="h2" style={styles.disorderTitle}>
            {result.primaryDisorder}
          </ThemedText>
          <View style={styles.phRow}>
            <View style={styles.phContainer}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                pH
              </ThemedText>
              <ThemedText style={[styles.phValue, { color: getStatusColor(), fontFamily: Fonts?.mono }]}>
                {result.pH.toFixed(2)}
              </ThemedText>
            </View>
            <Feather
              name={result.status === "acidosis" ? "arrow-down" : result.status === "alkalosis" ? "arrow-up" : "minus"}
              size={28}
              color={getStatusColor()}
            />
          </View>
        </View>

        <ResultCard title="Primary Disorder" accentColor={getStatusColor()}>
          <View style={styles.resultRow}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Type
            </ThemedText>
            <StatusBadge
              status={result.primaryType === "respiratory" ? "info" : result.primaryType === "metabolic" ? "warning" : "normal"}
              text={result.primaryType.charAt(0).toUpperCase() + result.primaryType.slice(1)}
            />
          </View>
        </ResultCard>

        <ResultCard title="Compensation Status" accentColor={theme.secondary}>
          <View style={styles.resultRow}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Status
            </ThemedText>
            <ThemedText type="body" style={{ fontWeight: "500" }}>
              {getCompensationText()}
            </ThemedText>
          </View>
        </ResultCard>

        <ResultCard title="Input Values" accentColor={theme.primary}>
          {renderValueRow("pH", result.pH, "", "pH")}
          {renderValueRow("PaCO2", result.paCO2, "mmHg", "paCO2")}
          {renderValueRow("HCO3", result.hco3, "mEq/L", "hco3")}
          {renderValueRow("PaO2", result.paO2, "mmHg", "paO2")}
          {result.sodium ? renderValueRow("Sodium", result.sodium, "mEq/L", "sodium") : null}
          {result.chloride ? renderValueRow("Chloride", result.chloride, "mEq/L", "chloride") : null}
        </ResultCard>

        {result.anionGap ? (
          <ResultCard
            title="Anion Gap Analysis"
            accentColor={result.anionGap.isElevated ? theme.error : theme.success}
          >
            <View style={styles.anionGapHeader}>
              <View style={styles.anionGapValue}>
                <ThemedText style={[styles.agNumber, { fontFamily: Fonts?.mono, color: result.anionGap.isElevated ? theme.error : theme.success }]}>
                  {result.anionGap.correctedAnionGap.toFixed(1)}
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  mEq/L
                </ThemedText>
              </View>
              <StatusBadge
                status={result.anionGap.isElevated ? "warning" : "normal"}
                text={result.anionGap.isElevated ? "ELEVATED" : "NORMAL"}
              />
            </View>
            <View style={styles.agRange}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Normal range: {ANION_GAP_NORMAL.min}-{ANION_GAP_NORMAL.max} mEq/L
              </ThemedText>
            </View>
            <ThemedText type="body" style={styles.agInterpretation}>
              {result.anionGap.interpretation}
            </ThemedText>
            {result.anionGap.isElevated ? (
              <View style={styles.causesList}>
                <ThemedText type="small" style={[styles.causesHeader, { color: theme.primary }]}>
                  Consider:
                </ThemedText>
                {result.anionGap.causes.map((cause, index) => (
                  <View key={index} style={styles.causeItem}>
                    <View style={[styles.causeBullet, { backgroundColor: theme.primary }]} />
                    <ThemedText type="small">{cause}</ThemedText>
                  </View>
                ))}
              </View>
            ) : null}
          </ResultCard>
        ) : null}

        {result.deltaRatio ? (
          <ResultCard title="Delta-Delta Ratio" accentColor={theme.secondary}>
            <View style={styles.deltaRatioRow}>
              <View style={styles.deltaItem}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Delta Gap
                </ThemedText>
                <ThemedText style={{ fontFamily: Fonts?.mono, fontWeight: "500" }}>
                  {result.deltaRatio.deltaGap.toFixed(1)}
                </ThemedText>
              </View>
              <View style={styles.deltaItem}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Delta HCO3
                </ThemedText>
                <ThemedText style={{ fontFamily: Fonts?.mono, fontWeight: "500" }}>
                  {result.deltaRatio.deltaHCO3.toFixed(1)}
                </ThemedText>
              </View>
              <View style={styles.deltaItem}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Ratio
                </ThemedText>
                <ThemedText style={{ fontFamily: Fonts?.mono, fontWeight: "600", color: theme.primary }}>
                  {result.deltaRatio.ratio.toFixed(2)}
                </ThemedText>
              </View>
            </View>
            <ThemedText type="body" style={styles.deltaInterpretation}>
              {result.deltaRatio.interpretation}
            </ThemedText>
            {result.deltaRatio.additionalDisorder ? (
              <View style={[styles.additionalDisorder, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="alert-triangle" size={16} color={theme.warning} />
                <ThemedText type="small" style={{ flex: 1 }}>
                  {result.deltaRatio.additionalDisorder}
                </ThemedText>
              </View>
            ) : null}
          </ResultCard>
        ) : null}

        <ResultCard title="Clinical Interpretation" accentColor={theme.success}>
          <ThemedText type="body" style={styles.interpretation}>
            {result.interpretation}
          </ThemedText>
        </ResultCard>

        {learnerMode && result.formulas && result.formulas.length > 0 ? (
          <ResultCard title="Formulas Used" accentColor={theme.secondary}>
            <View style={styles.formulasContainer}>
              {result.formulas.map((formula, index) => (
                <View key={index} style={[styles.formulaItem, { borderBottomColor: theme.border }]}>
                  <ThemedText type="body" style={styles.formulaLabel}>
                    {formula.label}
                  </ThemedText>
                  <View style={[styles.formulaExpression, { backgroundColor: theme.backgroundSecondary }]}>
                    <ThemedText type="small" style={{ fontFamily: Fonts?.mono }}>
                      {formula.expression}
                    </ThemedText>
                  </View>
                  <View style={styles.formulaResultRow}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      Result:
                    </ThemedText>
                    <ThemedText type="body" style={{ fontWeight: "600", fontFamily: Fonts?.mono }}>
                      {formula.result}
                    </ThemedText>
                  </View>
                  <ThemedText type="small" style={{ color: theme.textSecondary, fontStyle: "italic" }}>
                    {formula.context}
                  </ThemedText>
                </View>
              ))}
            </View>
          </ResultCard>
        ) : null}
        </View>
      </ScrollView>

      <View style={[
        styles.buttonContainer, 
        { 
          bottom: insets.bottom + Spacing.xl,
          paddingHorizontal: containerPadding,
        }
      ]}>
        <View style={contentStyle}>
        <AnimatedPressable
          onPress={handleExportEMR}
          onPressIn={handleExportPressIn}
          onPressOut={handleExportPressOut}
          style={[
            styles.exportButton,
            {
              backgroundColor: theme.backgroundDefault,
              borderColor: theme.primary,
            },
            animatedExportButtonStyle,
          ]}
        >
          <Feather name="clipboard" size={20} color={theme.primary} style={{ marginRight: Spacing.sm }} />
          <ThemedText
            type="body"
            style={[styles.exportButtonText, { color: theme.primary }]}
          >
            Export for EMR
          </ThemedText>
        </AnimatedPressable>

        <AnimatedPressable
          onPress={handleNewCalculation}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.newCalcButton,
            {
              backgroundColor: theme.primary,
            },
            animatedButtonStyle,
          ]}
        >
          <Feather name="plus" size={20} color="#FFFFFF" style={{ marginRight: Spacing.sm }} />
          <ThemedText
            type="body"
            style={styles.newCalcButtonText}
          >
            New Calculation
          </ThemedText>
        </AnimatedPressable>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  primaryCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  disorderTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  phRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  phContainer: {
    gap: Spacing.xs,
  },
  phValue: {
    fontSize: 36,
    fontWeight: "700",
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  valueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(128, 128, 128, 0.2)",
  },
  valueContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  valueText: {
    fontSize: 18,
    fontWeight: "500",
  },
  interpretation: {
    lineHeight: 24,
  },
  anionGapHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  anionGapValue: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: Spacing.xs,
  },
  agNumber: {
    fontSize: 28,
    fontWeight: "700",
  },
  agRange: {
    marginBottom: Spacing.md,
  },
  agInterpretation: {
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  causesList: {
    gap: Spacing.sm,
  },
  causesHeader: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  causeItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  causeBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  deltaRatioRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  deltaItem: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  deltaInterpretation: {
    lineHeight: 22,
  },
  additionalDisorder: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  buttonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    gap: Spacing.md,
    alignItems: "center",
  },
  exportButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  exportButtonText: {
    fontWeight: "600",
    fontSize: 17,
  },
  newCalcButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.button,
  },
  newCalcButtonText: {
    fontWeight: "600",
    fontSize: 17,
    color: "#FFFFFF",
  },
  formulasContainer: {
    gap: Spacing.lg,
  },
  formulaItem: {
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.sm,
  },
  formulaLabel: {
    fontWeight: "600",
  },
  formulaExpression: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  formulaResultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
});
