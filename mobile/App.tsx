import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { ThemeWrapper } from '@/theme/ThemeWrapper';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/stores/auth.store';
import { colors } from '@/theme/tokens';

function AppContent() {
  const loading = useAuthStore((s) => s.loading);

  if (loading) {
    return (
      <View style={styles.splash} testID="splash-screen">
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return <RootNavigator />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <ThemeWrapper>
        <NavigationContainer>
          <StatusBar style="dark" />
          <AppContent />
        </NavigationContainer>
      </ThemeWrapper>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceBase,
  },
});
