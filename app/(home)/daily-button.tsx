import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

// This would be determined by checking if the user has already completed today's quiz.
// For now, we'll just use a prop.
type DailyButtonProps = {
  completed: boolean;
};

export default function DailyButton({ completed }: DailyButtonProps) {
  const router = useRouter();

  if (completed) {
    return (
      <View style={[styles.button, styles.completedButton]}>
        <Text style={styles.buttonText}>Quiz Completed!</Text>
        <Text style={styles.subText}>Come back tomorrow at 6 AM</Text>
      </View>
    );
  }

  const handlePress = () => {
    // The project spec mentions a separate /daily route.
    // This is not yet implemented, so we'll just log for now.
    console.log('Navigate to /daily/index.tsx');
    // router.push('/daily'); 
  };

  return (
    <TouchableOpacity style={[styles.button, styles.activeButton]} onPress={handlePress}>
      <Text style={styles.buttonText}>Start Today's Quiz</Text>
      <Text style={styles.subText}>10 Questions, 15 Minutes</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    paddingVertical: 30,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeButton: {
    backgroundColor: '#007AFF',
  },
  completedButton: {
    backgroundColor: '#34C759', // Green for completed
  },
  buttonText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  subText: {
    color: '#fff',
    fontSize: 14,
    marginTop: 5,
    opacity: 0.9,
  },
});
