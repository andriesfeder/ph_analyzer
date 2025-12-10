import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface ResultCardProps {
  title: string;
  children: React.ReactNode;
  accentColor?: string;
}

export function ResultCard({ title, children, accentColor }: ResultCardProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderLeftColor: accentColor || theme.primary,
        },
      ]}
    >
      <ThemedText type="h4" style={styles.title}>
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 4,
    marginBottom: Spacing.md,
  },
  title: {
    marginBottom: Spacing.sm,
  },
});
