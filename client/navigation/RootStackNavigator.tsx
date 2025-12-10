import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";

import CalculatorScreen from "@/screens/CalculatorScreen";
import ResultsScreen from "@/screens/ResultsScreen";
import ReferenceScreen from "@/screens/ReferenceScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import HistoryScreen from "@/screens/HistoryScreen";
import EducationScreen from "@/screens/EducationScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { ABGResult } from "@/lib/abg-analyzer";

export type RootStackParamList = {
  Calculator: undefined;
  Results: { result: ABGResult };
  Reference: undefined;
  Settings: undefined;
  History: undefined;
  Education: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const opaqueScreenOptions = useScreenOptions({ transparent: false });
  const { theme } = useTheme();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Calculator"
        component={CalculatorScreen}
        options={({ navigation }) => ({
          headerTitle: () => <HeaderTitle />,
          headerLeft: () => (
            <HeaderButton
              onPress={() => navigation.navigate("Reference")}
              accessibilityLabel="Reference Guide"
            >
              <Feather name="info" size={22} color={theme.text} />
            </HeaderButton>
          ),
          headerRight: () => (
            <HeaderButton
              onPress={() => navigation.navigate("Settings")}
              accessibilityLabel="Settings"
            >
              <Feather name="settings" size={22} color={theme.text} />
            </HeaderButton>
          ),
        })}
      />
      <Stack.Screen
        name="Results"
        component={ResultsScreen}
        options={{
          ...opaqueScreenOptions,
          headerTitle: "Analysis Results",
        }}
      />
      <Stack.Screen
        name="Reference"
        component={ReferenceScreen}
        options={{
          presentation: "modal",
          headerTitle: "Reference Guide",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          presentation: "modal",
          headerTitle: "Settings",
        }}
      />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{
          presentation: "modal",
          headerTitle: "Analysis History",
        }}
      />
      <Stack.Screen
        name="Education"
        component={EducationScreen}
        options={{
          presentation: "modal",
          headerTitle: "Learn Acid-Base",
        }}
      />
    </Stack.Navigator>
  );
}
