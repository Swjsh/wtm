import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from './types';
import { FeedScreen } from '@/screens/main/FeedScreen';
import { InterestedScreen } from '@/screens/main/InterestedScreen';
import { GroupsScreen } from '@/screens/main/GroupsScreen';
import { EventsScreen } from '@/screens/main/EventsScreen';
import { ProfileScreen } from '@/screens/main/ProfileScreen';
import { colors } from '@/theme/tokens';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surfaceBase,
          borderTopColor: 'rgba(0,0,0,0.08)',
        },
      }}
    >
      <Tab.Screen name="Feed" component={FeedScreen} options={{ tabBarLabel: 'Explore' }} />
      <Tab.Screen name="Interested" component={InterestedScreen} options={{ tabBarLabel: 'Interested' }} />
      <Tab.Screen name="Groups" component={GroupsScreen} options={{ tabBarLabel: 'Groups' }} />
      <Tab.Screen name="Events" component={EventsScreen} options={{ tabBarLabel: 'Events' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}
