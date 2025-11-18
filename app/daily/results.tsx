import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router'; // Import useLocalSearchParams

export default function ResultsScreen() {
  const router = useRouter();
  const { score, total } = useLocalSearchParams<{ score: string; total: string }>(); // Get params

  const parsedScore = parseInt(score || '0', 10);
  const parsedTotal = parseInt(total || '10', 10);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quiz Complete!</Text>
      <Text style={styles.scoreText}>You scored</Text>
      <Text style={styles.score}>
        {parsedScore} / {parsedTotal}
      </Text>
      <Text style={styles.message}>
        {parsedScore > (parsedTotal * 0.7) ? 'Excellent work! 🔥' : 'Good effort! Keep practicing.'}
      </Text>
      <TouchableOpacity style={styles.button} onPress={() => router.replace('/(home)')}>
        <Text style={styles.buttonText}>Back to Home</Text>
      </TouchableOpacity>
      <Text style={styles.footer}>Solutions will be available at 8 PM.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 20,
    color: '#666',
  },
  score: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#007AFF',
    marginVertical: 10,
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    width: '100%',
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    marginTop: 30,
    fontSize: 14,
    color: '#888',
  },
});
