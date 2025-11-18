import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import DailyButton from './daily-button';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase';

type AppUser = {
  name: string;
  streak: number;
};

export default function HomeScreen() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error('Not authenticated');

        const { data, error } = await supabase
          .from('users')
          .select('name, streak')
          .eq('id', session.user.id)
          .single();

        if (error) throw error;
        if (data) setUser(data);

      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" />;
  }

  if (error || !user) {
    return <Text style={styles.centered}>{error || 'Could not load user data.'}</Text>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user.name || 'Student'}!</Text>
        <View style={styles.streakContainer}>
          <Text style={styles.streakNumber}>{user.streak}</Text>
          <Text style={styles.streakEmoji}>🔥</Text>
        </View>
      </View>
      <View style={styles.content}>
        <DailyButton completed={false} />
      </View>
    </View>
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
