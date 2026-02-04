import React, { useState, useEffect } from "react";
import { createNativeStackNavigator, NativeStackScreenProps } from "@react-navigation/native-stack";
import { CommonActions } from "@react-navigation/native";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import OnboardingScreen from "@/screens/OnboardingScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { isOnboardingComplete } from "@/lib/storage";

export type RootStackParamList = {
  Main: undefined;
  Onboarding: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

type OnboardingProps = NativeStackScreenProps<RootStackParamList, "Onboarding">;

function OnboardingWrapper({ navigation }: OnboardingProps) {
  const handleComplete = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Main" }],
      })
    );
  };

  return <OnboardingScreen onComplete={handleComplete} />;
}

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const [isReady, setIsReady] = useState(false);
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(true);

  useEffect(() => {
    const checkOnboarding = async () => {
      const completed = await isOnboardingComplete();
      setShouldShowOnboarding(!completed);
      setIsReady(true);
    };
    checkOnboarding();
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <Stack.Navigator
      screenOptions={screenOptions}
      initialRouteName={shouldShowOnboarding ? "Onboarding" : "Main"}
    >
      <Stack.Screen
        name="Onboarding"
        component={OnboardingWrapper}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
