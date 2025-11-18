import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/services/api';

interface Subject {
  id: string;
  name: string;
  category: 'Core' | 'Elective';
}

export default function SelectSubjects() {
  const [coreSubjects, setCoreSubjects] = useState<Subject[]>([]);
  const [electiveSubjects, setElectiveSubjects] = useState<Subject[]>([]);
  const [selectedElectiveIds, setSelectedElectiveIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        // Fetch all subjects and user's selected subjects concurrently
        const [allSubjectsData, userSelectedIds] = await Promise.all([
          api.get('/user/subjects'),
          api.get('/user/me/subjects')
        ]);

        const allSubjects: Subject[] = allSubjectsData || [];
        setCoreSubjects(allSubjects.filter(s => s.category === 'Core'));
        setElectiveSubjects(allSubjects.filter(s => s.category === 'Elective'));
        setSelectedElectiveIds(userSelectedIds || []);

      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to load subjects.');
        console.error('Error fetching subjects:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  const toggleElective = (subjectId: string) => {
    setSelectedElectiveIds(prev =>
      prev.includes(subjectId)
        ? prev.filter(id => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleContinue = async () => {
    if (selectedElectiveIds.length < 3) {
      Alert.alert('Select Subjects', 'Please choose at least 3 elective subjects.');
      return;
    }
    if (saving) return;
    setSaving(true);

    try {
      const coreSubjectIds = coreSubjects.map(s => s.id);
      const finalSelectedSubjectIds = [...coreSubjectIds, ...selectedElectiveIds];

      await api.put('/user/me/subjects', { subjectIds: finalSelectedSubjectIds });

      router.push('/(onboarding)/payment');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save subjects.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" />;
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <Text style={styles.sectionTitle}>Core Subjects (Fixed)</Text>
        <View style={styles.subjectsGrid}>
          {coreSubjects.map(subject => (
            <View key={subject.id} style={[styles.subjectChip, styles.coreChip]}>
              <Text style={styles.chipText}>{subject.name}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Elective Subjects (Choose at least 3)</Text>
        <View style={styles.subjectsGrid}>
          {electiveSubjects.map(subject => (
            <TouchableOpacity
              key={subject.id}
              style={[styles.subjectChip, selectedElectiveIds.includes(subject.id) && styles.selectedChip]}
              onPress={() => toggleElective(subject.id)}
            >
              <Text style={styles.chipText}>{subject.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <TouchableOpacity style={styles.button} onPress={handleContinue} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Continue'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: { flex: 1, backgroundColor: '#fff' },
  subjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginLeft: 15,
    marginBottom: 10,
  },
  subjectChip: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    margin: 5,
  },
  coreChip: {
    backgroundColor: '#e0e0e0',
  },
  selectedChip: {
    backgroundColor: '#007AFF',
  },
  chipText: {
    fontSize: 14,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    margin: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
