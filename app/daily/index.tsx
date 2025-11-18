import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000'; // Assuming backend runs on port 3000
const QUIZ_DURATION_SECONDS = 15 * 60; // 15 minutes

export default function DailyQuizScreen() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [dailySetId, setDailySetId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({});
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION_SECONDS);
  const [quizEnded, setQuizEnded] = useState(false);
  const router = useRouter();

  const handleSubmitRef = useRef(handleSubmit);
  useEffect(() => {
    handleSubmitRef.current = handleSubmit;
  }, [handleSubmit]);

  useEffect(() => {
    const fetchDailyQuestions = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          Alert.alert('Authentication Error', 'Please log in again.');
          router.replace('/(auth)');
          return;
        }

        const response = await fetch(`${BACKEND_URL}/daily/generate`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch daily questions.');
        }

        setQuestions(data.questions);
        setDailySetId(data.dailySetId);
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to load daily questions.');
        console.error('Error fetching daily questions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDailyQuestions();
  }, []);

  useEffect(() => {
    if (loading || quizEnded) return;

    const timer = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          clearInterval(timer);
          setQuizEnded(true);
          handleSubmitRef.current();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, quizEnded]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleSelectAnswer = (questionId: number, answer: string) => {
    if (quizEnded) return;
    setUserAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (quizEnded) return;
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (quizEnded) return;
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (quizEnded && !submitting) return;
    setQuizEnded(true);
    setSubmitting(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await fetch(`${BACKEND_URL}/daily/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dailySetId,
          answers: userAnswers,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to submit answers.');

      router.replace({
        pathname: '/daily/results',
        params: { score: result.score, total: questions.length },
      });

    } catch (error: any) {
      Alert.alert('Submission Error', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" />;
  }

  if (questions.length === 0) {
    return <Text style={styles.centered}>No questions available today.</Text>;
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.questionCounter}>Question {currentQuestionIndex + 1} of {questions.length}</Text>
        <Text style={styles.timer}>{formatTime(timeLeft)}</Text>
      </View>

      <View style={styles.questionContainer}>
        <Text style={styles.questionText}>{currentQuestion.question_text}</Text>
      </View>

      <View style={styles.optionsContainer}>
        {Object.entries(currentQuestion.options).map(([key, value]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.optionButton,
              userAnswers[currentQuestion.id] === key && styles.selectedOption
            ]}
            onPress={() => handleSelectAnswer(currentQuestion.id, key)}
            disabled={quizEnded}
          >
            <Text style={styles.optionText}>{key}. {value as string}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.navigationContainer}>
        <TouchableOpacity style={styles.navButton} onPress={handlePrev} disabled={currentQuestionIndex === 0 || quizEnded}>
          <Text style={styles.navButtonText}>Previous</Text>
        </TouchableOpacity>
        {currentQuestionIndex === questions.length - 1 ? (
          <TouchableOpacity style={[styles.navButton, styles.submitButton]} onPress={handleSubmit} disabled={quizEnded || submitting}>
            <Text style={styles.navButtonText}>{submitting ? 'Submitting...' : (quizEnded ? 'Submitted' : 'Submit')}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.navButton} onPress={handleNext} disabled={quizEnded}>
            <Text style={styles.navButtonText}>Next</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#fff', padding: 15 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  questionCounter: { fontSize: 16, fontWeight: 'bold' },
  timer: { fontSize: 16, fontWeight: 'bold', color: '#d9534f' },
  questionContainer: { marginBottom: 20, padding: 15, backgroundColor: '#f0f2f5', borderRadius: 8 },
  questionText: { fontSize: 18 },
  optionsContainer: { marginBottom: 20 },
  optionButton: { backgroundColor: '#f0f0f0', padding: 15, borderRadius: 8, marginBottom: 10 },
  selectedOption: { backgroundColor: '#007AFF' },
  optionText: { fontSize: 16 },
  navigationContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  navButton: { padding: 15, borderRadius: 8, backgroundColor: '#007AFF', minWidth: 100, alignItems: 'center' },
  navButtonText: { color: '#fff', fontWeight: 'bold' },
  submitButton: { backgroundColor: '#28a745' },
});
