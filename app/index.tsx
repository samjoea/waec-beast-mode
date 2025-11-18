import { Text, View } from 'react-native';
import { Redirect } from 'expo-router';

export default function Index() {
  // For now, redirect to the auth flow.
  // Later, this will check for an active session.
  return <Redirect href="/(auth)" />;
}
