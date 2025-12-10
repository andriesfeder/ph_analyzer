import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface StatusBadgeProps {
  status: "acidosis" | "alkalosis" | "normal" | "mixed" | "warning" | "error" | "info";
  text: string;
  size?: "small" | "medium" | "large";
}

export function StatusBadge({ status, text, size = "medium" }: StatusBadgeProps) {
  const { theme } = useTheme();

  const getColors = () => {
    switch (status) {
      case "acidosis":
        return { bg: theme.error + "26", text: theme.error };
      case "alkalosis":
        return { bg: theme.secondary + "26", text: theme.secondary };
      case "normal":
        return { bg: theme.success + "26", text: theme.success };
      case "mixed":
        return { bg: theme.warning + "26", text: theme.warning };
      case "warning":
        return { bg: theme.warning + "26", text: theme.warning };
      case "error":
        return { bg: theme.error + "26", text: theme.error };
      case "info":
      default:
        return { bg: theme.primary + "26", text: theme.primary };
    }
  };

  const colors = getColors();

  const getPadding = () => {
    switch (size) {
      case "small":
        return { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm };
      case "large":
        return { paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl };
      default:
        return { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case "small":
        return 12;
      case "large":
        return 16;
      default:
        return 14;
    }
  };

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, getPadding()]}>
      <ThemedText
        type="small"
        style={[styles.text, { color: colors.text, fontSize: getFontSize() }]}
      >
        {text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    alignSelf: "flex-start",
  },
  text: {
    fontWeight: "600",
  },
});
