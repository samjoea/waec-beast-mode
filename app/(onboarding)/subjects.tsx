import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';

interface Subject {
  id: string;
  name: string;
  category: 'Core' | 'Elective';
}

export default function SelectSubjects() {
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
  const [coreSubjects, setCoreSubjects] = useState<Subject[]>([]);
  const [electiveSubjects, setElectiveSubjects] = useState<Subject[]>([]);
  const [selectedElectiveIds, setSelectedElectiveIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.replace('/(auth)');
          return;
        }

        // Fetch all subjects
        const { data: subjectsData, error: subjectsError } = await supabase
          .from('subjects')
          .select('*')
          .order('name', { ascending: true });

        if (subjectsError) throw subjectsError;
        setAllSubjects(subjectsData || []);
        setCoreSubjects(subjectsData?.filter(s => s.category === 'Core') || []);
        setElectiveSubjects(subjectsData?.filter(s => s.category === 'Elective') || []);

        // Fetch user's previously selected subjects
        const { data: userSelectedSubjects, error: userSubjectsError } = await supabase
          .from('user_subjects')
          .select('subject_id')
          .eq('user_id', user.id);

        if (userSubjectsError) throw userSubjectsError;
        setSelectedElectiveIds(userSelectedSubjects?.map(s => s.subject_id) || []);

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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found. Please log in again.');

      // Get IDs of core subjects
      const coreSubjectIds = coreSubjects.map(s => s.id);
      const finalSelectedSubjectIds = [...coreSubjectIds, ...selectedElectiveIds];

      // Delete existing user_subjects entries
      const { error: deleteError } = await supabase
        .from('user_subjects')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      // Insert new user_subjects entries
      const userSubjectInserts = finalSelectedSubjectIds.map(subject_id => ({
        user_id: user.id,
        subject_id: subject_id,
      }));

      const { error: insertError } = await supabase
        .from('user_subjects')
        .insert(userSubjectInserts);

      if (insertError) throw insertError;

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
