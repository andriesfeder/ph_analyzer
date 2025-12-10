import React, { useState, useCallback } from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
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

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ABGInput } from "@/components/ABGInput";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { analyzeABG, validateABGValues } from "@/lib/abg-analyzer";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Calculator">;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function CalculatorScreen() {
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();

  const [pH, setPH] = useState("");
  const [paCO2, setPaCO2] = useState("");
  const [hco3, setHCO3] = useState("");
  const [paO2, setPaO2] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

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
    setErrors({});
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const handleCalculate = useCallback(() => {
    const values = {
      pH: parseFloat(pH),
      paCO2: parseFloat(paCO2),
      hco3: parseFloat(hco3),
      paO2: parseFloat(paO2),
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

    navigation.navigate("Results", { result });
  }, [pH, paCO2, hco3, paO2, navigation]);

  const hasAllValues = pH.length > 0 && paCO2.length > 0 && hco3.length > 0 && paO2.length > 0;

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.buttonHeight + Spacing["4xl"],
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <ThemedText type="h3">Enter ABG Values</ThemedText>
          <Pressable onPress={clearAll} hitSlop={12}>
            <ThemedText type="small" style={{ color: theme.primary }}>
              Clear All
            </ThemedText>
          </Pressable>
        </View>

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
      </KeyboardAwareScrollViewCompat>

      <AnimatedPressable
        onPress={handleCalculate}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!hasAllValues}
        style={[
          styles.calculateButton,
          {
            backgroundColor: hasAllValues ? theme.primary : theme.backgroundSecondary,
            bottom: insets.bottom + Spacing.xl,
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
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  inputsContainer: {
    gap: Spacing.md,
  },
  calculateButton: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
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
