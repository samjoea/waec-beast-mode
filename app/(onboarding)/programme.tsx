import { api } from '@/services/api';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const PROGRAMMES = ['WASSCE 2026', 'NovDec 2026', 'WASSCE 2027'];

export default function SelectProgramme() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSelectProgramme = async (programme: string) => {
    if (loading) return;
    setLoading(true);

    try {
      await api.put('/user/programme', { programme });
      router.push('/(onboarding)/subjects');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save programme.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Which exam are you preparing for?</Text>
      {PROGRAMMES.map((programme) => (
        <TouchableOpacity
          key={programme}
          style={styles.button}
          onPress={() => handleSelectProgramme(programme)}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{programme}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
