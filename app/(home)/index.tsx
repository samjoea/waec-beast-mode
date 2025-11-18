import { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import DailyButton from './daily-button';
import { api } from '@/services/api';
import { useFocusEffect } from 'expo-router';
import React from 'react';
import { useAuthStore } from '@/stores/authStore';

type UserData = {
  name: string;
  streak: number;
  daily_set_completed: boolean;
};

export default function HomeScreen() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const session = useAuthStore((state) => state.session);

  const fetchUserData = async () => {
    try {
      if (!session) throw new Error('Not authenticated');
      const data = await api.get('/user/me/dashboard');
      setUserData(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when the screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      setLoading(true);
      fetchUserData();
    }, [session]) // Rerun if session changes
  );

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" />;
  }

  if (error || !userData) {
    return <Text style={styles.centered}>{error || 'Could not load user data.'}</Text>;
  }

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchUserData} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {userData.name}!</Text>
        <View style={styles.streakContainer}>
          <Text style={styles.streakNumber}>{userData.streak}</Text>
          <Text style={styles.streakEmoji}>🔥</Text>
        </View>
      </View>
      <View style={styles.content}>
        <DailyButton completed={userData.daily_set_completed} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  streakNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginRight: 5,
  },
  streakEmoji: {
    fontSize: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
