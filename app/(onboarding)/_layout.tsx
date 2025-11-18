import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#f8f8f8',
        },
        headerTintColor: '#333',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="programme" options={{ title: 'Select Your Programme' }} />
      <Stack.Screen name="subjects" options={{ title: 'Choose Your Subjects' }} />
      <Stack.Screen name="payment" options={{ title: 'Complete Payment' }} />
    </Stack>
  );
}
