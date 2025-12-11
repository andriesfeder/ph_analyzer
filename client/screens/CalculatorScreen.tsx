import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, Pressable, Platform, ScrollView, Switch } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ABGInput } from "@/components/ABGInput";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { analyzeABG, validateABGValues } from "@/lib/abg-analyzer";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { saveAnalysis, getLearnerMode, setLearnerMode } from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Calculator">;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function CalculatorScreen() {
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { isWeb, isDesktop, isTablet, maxContentWidth, containerPadding } = useResponsive();

  const [pH, setPH] = useState("");
  const [paCO2, setPaCO2] = useState("");
  const [hco3, setHCO3] = useState("");
  const [paO2, setPaO2] = useState("");
  const [sodium, setSodium] = useState("");
  const [chloride, setChloride] = useState("");
  const [showElectrolytes, setShowElectrolytes] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [learnerMode, setLearnerModeState] = useState(false);

  useEffect(() => {
    getLearnerMode().then(setLearnerModeState);
  }, []);

  const toggleLearnerMode = useCallback(async (value: boolean) => {
    setLearnerModeState(value);
    await setLearnerMode(value);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const buttonScale = useSharedValue(1);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = () => {
    buttonScale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const clearAll = useCallback(() => {
    setPH("");
    setPaCO2("");
    setHCO3("");
    setPaO2("");
    setSodium("");
    setChloride("");
    setErrors({});
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const toggleElectrolytes = useCallback(() => {
    setShowElectrolytes((prev) => !prev);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const handleCalculate = useCallback(async () => {
    const values = {
      pH: parseFloat(pH),
      paCO2: parseFloat(paCO2),
      hco3: parseFloat(hco3),
      paO2: parseFloat(paO2),
      sodium: sodium ? parseFloat(sodium) : undefined,
      chloride: chloride ? parseFloat(chloride) : undefined,
    };

    const validation = validateABGValues(values);

    if (!validation.valid) {
      setErrors(validation.errors);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      return;
    }

    setErrors({});
    const result = analyzeABG(values);

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    await saveAnalysis(result);
    navigation.navigate("Results", { result });
  }, [pH, paCO2, hco3, paO2, sodium, chloride, navigation]);

  const hasAllValues = pH.length > 0 && paCO2.length > 0 && hco3.length > 0 && paO2.length > 0;

  const ScrollComponent = isWeb ? ScrollView : KeyboardAwareScrollViewCompat;

  const contentStyle = maxContentWidth ? { 
    maxWidth: maxContentWidth, 
    width: "100%" as const,
    alignSelf: "center" as const,
  } : {};

  return (
    <ThemedView style={styles.container}>
      <ScrollComponent
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.buttonHeight + Spacing["4xl"],
            paddingHorizontal: containerPadding,
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={contentStyle}>
          <View style={styles.header}>
            <ThemedText type="h3">Enter ABG Values</ThemedText>
            <View style={styles.headerActions}>
              <Pressable onPress={() => navigation.navigate("History")} hitSlop={12} style={styles.headerButton}>
                <Feather name="clock" size={18} color={theme.primary} />
              </Pressable>
              <Pressable onPress={clearAll} hitSlop={12}>
                <ThemedText type="small" style={{ color: theme.primary }}>
                  Clear
                </ThemedText>
              </Pressable>
            </View>
          </View>

          {(isDesktop || isTablet) ? (
            <View style={styles.inputsGrid}>
              <View style={styles.inputsGridRow}>
                <View style={styles.inputsGridItem}>
                  <ABGInput
                    label="pH"
                    value={pH}
                    onChangeText={setPH}
                    unit=""
                    normalRange="7.35 - 7.45"
                    paramKey="pH"
                    error={errors.pH}
                    placeholder="7.40"
                  />
                </View>
                <View style={styles.inputsGridItem}>
                  <ABGInput
                    label="PaCO2"
                    value={paCO2}
                    onChangeText={setPaCO2}
                    unit="mmHg"
                    normalRange="35 - 45"
                    paramKey="paCO2"
                    error={errors.paCO2}
                    placeholder="40"
                  />
                </View>
              </View>
              <View style={styles.inputsGridRow}>
                <View style={styles.inputsGridItem}>
                  <ABGInput
                    label="HCO3 (Bicarbonate)"
                    value={hco3}
                    onChangeText={setHCO3}
                    unit="mEq/L"
                    normalRange="22 - 26"
                    paramKey="hco3"
                    error={errors.hco3}
                    placeholder="24"
                  />
                </View>
                <View style={styles.inputsGridItem}>
                  <ABGInput
                    label="PaO2"
                    value={paO2}
                    onChangeText={setPaO2}
                    unit="mmHg"
                    normalRange="80 - 100"
                    paramKey="paO2"
                    error={errors.paO2}
                    placeholder="95"
                  />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.inputsContainer}>
              <ABGInput
                label="pH"
                value={pH}
                onChangeText={setPH}
                unit=""
                normalRange="7.35 - 7.45"
                paramKey="pH"
                error={errors.pH}
                placeholder="7.40"
              />
              <ABGInput
                label="PaCO2"
                value={paCO2}
                onChangeText={setPaCO2}
                unit="mmHg"
                normalRange="35 - 45"
                paramKey="paCO2"
                error={errors.paCO2}
                placeholder="40"
              />
              <ABGInput
                label="HCO3 (Bicarbonate)"
                value={hco3}
                onChangeText={setHCO3}
                unit="mEq/L"
                normalRange="22 - 26"
                paramKey="hco3"
                error={errors.hco3}
                placeholder="24"
              />
              <ABGInput
                label="PaO2"
                value={paO2}
                onChangeText={setPaO2}
                unit="mmHg"
                normalRange="80 - 100"
                paramKey="paO2"
                error={errors.paO2}
                placeholder="95"
              />
            </View>
          )}

          <Pressable
            onPress={toggleElectrolytes}
            style={[styles.electrolytesToggle, { borderColor: theme.border }]}
          >
            <View style={styles.electrolytesHeader}>
              <View style={styles.electrolytesInfo}>
                <Feather name="plus-circle" size={18} color={theme.primary} />
                <ThemedText type="body" style={{ fontWeight: "500" }}>
                  Electrolytes for Anion Gap
                </ThemedText>
              </View>
              <Feather
                name={showElectrolytes ? "chevron-up" : "chevron-down"}
                size={20}
                color={theme.textSecondary}
              />
            </View>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Add Na and Cl to calculate anion gap and delta ratio
            </ThemedText>
          </Pressable>

          {showElectrolytes ? (
            (isDesktop || isTablet) ? (
              <View style={styles.inputsGrid}>
                <View style={styles.inputsGridRow}>
                  <View style={styles.inputsGridItem}>
                    <ABGInput
                      label="Sodium (Na)"
                      value={sodium}
                      onChangeText={setSodium}
                      unit="mEq/L"
                      normalRange="136 - 145"
                      paramKey="sodium"
                      error={errors.sodium}
                      placeholder="140"
                      optional
                    />
                  </View>
                  <View style={styles.inputsGridItem}>
                    <ABGInput
                      label="Chloride (Cl)"
                      value={chloride}
                      onChangeText={setChloride}
                      unit="mEq/L"
                      normalRange="98 - 106"
                      paramKey="chloride"
                      error={errors.chloride}
                      placeholder="102"
                      optional
                    />
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.inputsContainer}>
                <ABGInput
                  label="Sodium (Na)"
                  value={sodium}
                  onChangeText={setSodium}
                  unit="mEq/L"
                  normalRange="136 - 145"
                  paramKey="sodium"
                  error={errors.sodium}
                  placeholder="140"
                  optional
                />
                <ABGInput
                  label="Chloride (Cl)"
                  value={chloride}
                  onChangeText={setChloride}
                  unit="mEq/L"
                  normalRange="98 - 106"
                  paramKey="chloride"
                  error={errors.chloride}
                  placeholder="102"
                  optional
                />
              </View>
            )
          ) : null}

          <Pressable
            onPress={() => navigation.navigate("Education")}
            style={[styles.educationLink, { backgroundColor: theme.backgroundDefault }]}
          >
            <Feather name="book-open" size={18} color={theme.primary} />
            <ThemedText type="small" style={{ color: theme.primary }}>
              Learn about acid-base physiology
            </ThemedText>
          </Pressable>

          <View style={[styles.learnerModeToggle, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={styles.learnerModeInfo}>
              <Feather name="eye" size={18} color={theme.primary} />
              <View style={styles.learnerModeText}>
                <ThemedText type="body" style={{ fontWeight: "500" }}>
                  Learner Mode
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {learnerMode ? "Show formulas in results" : "Hide formulas in results"}
                </ThemedText>
              </View>
            </View>
            <Switch
              value={learnerMode}
              onValueChange={toggleLearnerMode}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </ScrollComponent>

      <View style={[
        styles.buttonWrapper,
        { 
          bottom: insets.bottom + Spacing.xl,
          paddingHorizontal: containerPadding,
        }
      ]}>
        <AnimatedPressable
          onPress={handleCalculate}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={!hasAllValues}
          style={[
            styles.calculateButton,
            {
              backgroundColor: hasAllValues ? theme.primary : theme.backgroundSecondary,
              maxWidth: maxContentWidth,
            },
            animatedButtonStyle,
          ]}
        >
          <ThemedText
            type="body"
            style={[
              styles.calculateButtonText,
              { color: hasAllValues ? "#FFFFFF" : theme.textSecondary },
            ]}
          >
            Analyze
          </ThemedText>
        </AnimatedPressable>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  headerButton: {
    padding: Spacing.xs,
  },
  inputsContainer: {
    gap: Spacing.md,
  },
  inputsGrid: {
    gap: Spacing.md,
  },
  inputsGridRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  inputsGridItem: {
    flex: 1,
  },
  electrolytesToggle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  electrolytesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  electrolytesInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  educationLink: {
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  learnerModeToggle: {
    marginTop: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  learnerModeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  learnerModeText: {
    flex: 1,
  },
  buttonWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  calculateButton: {
    width: "100%",
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.button,
  },
  calculateButtonText: {
    fontWeight: "600",
    fontSize: 17,
  },
});
