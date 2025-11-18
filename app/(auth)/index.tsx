import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function PhoneAuth() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSendOtp = async () => {
    if (loading) return;
    setLoading(true);

    const fullPhoneNumber = `+233${phone}`;
    if (!/^\+233[0-9]{9}$/.test(fullPhoneNumber)) {
        Alert.alert('Invalid Number', 'Please enter a valid 9-digit Ghana phone number.');
        setLoading(false);
        return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhoneNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP.');
      }

      Alert.alert('OTP Sent!', 'Check your messages for the verification code.');
      router.push({ pathname: '/(auth)/verify', params: { phone: fullPhoneNumber } });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>WAEC Beast Mode</Text>
      <Text style={styles.subtitle}>Enter your phone number to begin</Text>
      <View style={styles.inputContainer}>
        <Text style={styles.countryCode}>+233</Text>
        <TextInput
          style={styles.input}
          placeholder="55 123 4567"
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          value={phone}
          onChangeText={setPhone}
          maxLength={9}
        />
      </View>
      <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Sending...' : 'Send Code'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 20,
  },
  countryCode: {
    fontSize: 18,
    paddingHorizontal: 15,
    color: '#333',
  },
  input: {
    flex: 1,
    fontSize: 18,
    paddingVertical: 15,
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
});
