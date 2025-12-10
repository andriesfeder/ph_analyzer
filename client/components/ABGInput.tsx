import React from "react";
import { View, TextInput, StyleSheet, Platform } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Fonts } from "@/constants/theme";
import { NORMAL_RANGES, getValueStatus } from "@/lib/abg-analyzer";
import { Feather } from "@expo/vector-icons";

interface ABGInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  unit: string;
  normalRange: string;
  paramKey: "pH" | "paCO2" | "hco3" | "paO2" | "sodium" | "chloride" | "albumin";
  error?: string;
  placeholder?: string;
  optional?: boolean;
}

export function ABGInput({
  label,
  value,
  onChangeText,
  unit,
  normalRange,
  paramKey,
  error,
  placeholder,
  optional = false,
}: ABGInputProps) {
  const { theme } = useTheme();

  const numericValue = parseFloat(value);
  const hasValue = value.length > 0 && !isNaN(numericValue);
  const valueStatus = hasValue ? getValueStatus(numericValue, paramKey) : "normal";

  const getBorderColor = () => {
    if (error) return theme.error;
    if (!hasValue) return theme.border;
    if (valueStatus === "normal") return theme.success;
    return theme.warning;
  };

  const getStatusIcon = () => {
    if (!hasValue) return null;
    if (valueStatus === "normal") {
      return <Feather name="check-circle" size={18} color={theme.success} />;
    }
    return <Feather name="alert-circle" size={18} color={theme.warning} />;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.inputBackground, borderColor: getBorderColor() }]}>
      <View style={styles.header}>
        <View style={styles.labelRow}>
          <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
            {label}
          </ThemedText>
          {optional ? (
            <ThemedText type="small" style={[styles.optionalTag, { color: theme.textSecondary }]}>
              Optional
            </ThemedText>
          ) : null}
        </View>
        {getStatusIcon()}
      </View>
      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            {
              color: theme.text,
              fontFamily: Fonts?.mono,
            },
          ]}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder={placeholder || "0.0"}
          placeholderTextColor={theme.textSecondary}
          returnKeyType="done"
        />
        <ThemedText type="small" style={[styles.unit, { color: theme.textSecondary }]}>
          {unit}
        </ThemedText>
      </View>
      <View style={styles.rangeRow}>
        <ThemedText type="small" style={[styles.range, { color: theme.textSecondary }]}>
          Normal: {normalRange}
        </ThemedText>
      </View>
      {error ? (
        <ThemedText type="small" style={[styles.error, { color: theme.error }]}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  label: {
    fontWeight: "500",
  },
  optionalTag: {
    fontSize: 11,
    opacity: 0.6,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  input: {
    fontSize: 24,
    fontWeight: "500",
    flex: 1,
    paddingVertical: Spacing.xs,
    ...Platform.select({
      web: {
        outlineStyle: "none",
      },
    }),
  },
  unit: {
    marginLeft: Spacing.sm,
  },
  rangeRow: {
    marginTop: Spacing.xs,
  },
  range: {
    opacity: 0.7,
  },
  error: {
    marginTop: Spacing.xs,
  },
});
