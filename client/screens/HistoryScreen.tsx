import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, FlatList, Pressable, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Fonts } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { StoredAnalysis, getHistory, deleteAnalysis, clearHistory, formatTimestamp } from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "History">;

export default function HistoryScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const [history, setHistory] = useState<StoredAnalysis[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    const data = await getHistory();
    setHistory(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleDelete = useCallback(async (id: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    await deleteAnalysis(id);
    loadHistory();
  }, [loadHistory]);

  const handleClearAll = useCallback(() => {
    Alert.alert(
      "Clear History",
      "Are you sure you want to delete all saved analyses? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            if (Platform.OS !== "web") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            }
            await clearHistory();
            loadHistory();
          },
        },
      ]
    );
  }, [loadHistory]);

  const handleSelect = useCallback((item: StoredAnalysis) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.navigate("Results", { result: item.result });
  }, [navigation]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        history.length > 0 ? (
          <Pressable onPress={handleClearAll} hitSlop={12}>
            <ThemedText type="small" style={{ color: theme.error }}>
              Clear All
            </ThemedText>
          </Pressable>
        ) : null,
    });
  }, [navigation, theme.error, history.length, handleClearAll]);

  const renderItem = ({ item }: { item: StoredAnalysis }) => (
    <Pressable
      onPress={() => handleSelect(item)}
      style={[styles.historyItem, { backgroundColor: theme.backgroundDefault }]}
    >
      <View style={styles.itemHeader}>
        <StatusBadge
          status={item.result.isMixed ? "mixed" : item.result.status}
          text={item.result.status.toUpperCase()}
          size="small"
        />
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {formatTimestamp(item.timestamp)}
        </ThemedText>
      </View>
      <ThemedText type="body" style={styles.disorderText} numberOfLines={1}>
        {item.result.primaryDisorder}
      </ThemedText>
      <View style={styles.valuesRow}>
        <View style={styles.valueItem}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            pH
          </ThemedText>
          <ThemedText style={{ fontFamily: Fonts?.mono }}>
            {item.result.pH.toFixed(2)}
          </ThemedText>
        </View>
        <View style={styles.valueItem}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            PaCO2
          </ThemedText>
          <ThemedText style={{ fontFamily: Fonts?.mono }}>
            {item.result.paCO2}
          </ThemedText>
        </View>
        <View style={styles.valueItem}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            HCO3
          </ThemedText>
          <ThemedText style={{ fontFamily: Fonts?.mono }}>
            {item.result.hco3}
          </ThemedText>
        </View>
        {item.result.anionGap ? (
          <View style={styles.valueItem}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              AG
            </ThemedText>
            <ThemedText style={{ fontFamily: Fonts?.mono }}>
              {item.result.anionGap.correctedAnionGap.toFixed(0)}
            </ThemedText>
          </View>
        ) : null}
      </View>
      <View style={styles.itemActions}>
        <Pressable
          onPress={() => handleDelete(item.id)}
          hitSlop={8}
          style={styles.deleteButton}
        >
          <Feather name="trash-2" size={16} color={theme.error} />
        </Pressable>
        <Feather name="chevron-right" size={18} color={theme.textSecondary} />
      </View>
    </Pressable>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="clock" size={48} color={theme.textSecondary} />
      <ThemedText type="h3" style={[styles.emptyTitle, { color: theme.textSecondary }]}>
        No History Yet
      </ThemedText>
      <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center" }}>
        Your ABG analyses will appear here for easy reference and comparison
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={loading ? null : renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
          history.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.lg,
  },
  emptyList: {
    flex: 1,
  },
  historyItem: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  disorderText: {
    fontWeight: "500",
    marginBottom: Spacing.md,
  },
  valuesRow: {
    flexDirection: "row",
    gap: Spacing.xl,
  },
  valueItem: {
    gap: Spacing.xs,
  },
  itemActions: {
    position: "absolute",
    right: Spacing.lg,
    bottom: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  deleteButton: {
    padding: Spacing.xs,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    marginTop: Spacing.md,
  },
});
