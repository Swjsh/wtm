import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Welcome: undefined;
  Signup: undefined;
  AgeBlock: undefined;
};

export type OnboardingStackParamList = {
  ProfileSetup: undefined;
  InterestTags: undefined;
  Bio: undefined;
  Photo: undefined;
  GroupSize: undefined;
  ConsequenceRules: undefined;
  LocationPermission: undefined;
  PushPermission: undefined;
};

export type MainTabParamList = {
  Feed: undefined;
  Interested: undefined;
  Groups: undefined;
  Events: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};
