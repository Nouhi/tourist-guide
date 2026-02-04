import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ExploreScreen from "@/screens/ExploreScreen";
import MonumentDetailScreen from "@/screens/MonumentDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { Monument } from "@/lib/types";

export type ExploreStackParamList = {
  ExploreList: undefined;
  MonumentDetail: { monument: Monument };
};

const Stack = createNativeStackNavigator<ExploreStackParamList>();

export default function ExploreStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="ExploreList"
        options={{ headerTitle: "Explore" }}
      >
        {({ navigation }) => (
          <ExploreScreen
            onSelectMonument={(monument) =>
              navigation.navigate("MonumentDetail", { monument })
            }
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="MonumentDetail"
        options={({ route }) => ({
          headerTitle: route.params.monument.title,
        })}
      >
        {({ route, navigation }) => (
          <MonumentDetailScreen
            monument={route.params.monument}
            onClose={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
