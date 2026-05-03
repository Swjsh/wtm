import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from './types';
import { ProfileSetupScreen } from '@/screens/onboarding/ProfileSetupScreen';
import { InterestTagsScreen } from '@/screens/onboarding/InterestTagsScreen';
import { BioScreen } from '@/screens/onboarding/BioScreen';
import { PhotoScreen } from '@/screens/onboarding/PhotoScreen';
import { GroupSizeScreen } from '@/screens/onboarding/GroupSizeScreen';
import { ConsequenceRulesScreen } from '@/screens/onboarding/ConsequenceRulesScreen';
import { LocationPermissionScreen } from '@/screens/onboarding/LocationPermissionScreen';
import { PushPermissionScreen } from '@/screens/onboarding/PushPermissionScreen';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export function OnboardingNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false, // prevent swiping back to skip required steps
      }}
    >
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="InterestTags" component={InterestTagsScreen} />
      <Stack.Screen name="Bio" component={BioScreen} />
      <Stack.Screen name="Photo" component={PhotoScreen} />
      <Stack.Screen name="GroupSize" component={GroupSizeScreen} />
      <Stack.Screen name="ConsequenceRules" component={ConsequenceRulesScreen} />
      <Stack.Screen name="LocationPermission" component={LocationPermissionScreen} />
      <Stack.Screen name="PushPermission" component={PushPermissionScreen} />
    </Stack.Navigator>
  );
}
