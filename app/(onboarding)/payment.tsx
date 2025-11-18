import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';

// Pricing from project spec
const PRICE = '299.00'; // Early bird price

export default function Payment() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handlePayment = async () => {
    if (loading) return;
    setLoading(true);

    // --- Hubtel Integration Placeholder ---
    // 1. Make a request to your backend (Bun/Elysia) to create a payment session with Hubtel.
    // 2. Your backend returns a Hubtel checkout URL.
    // 3. Open this URL in a WebView (e.g., using react-native-webview).
    // 4. Hubtel processes the payment and sends a webhook to your backend.
    // 5. Your backend verifies the webhook, and if successful, updates the user's 'paid' status.
    //
    // For now, we will simulate a successful payment directly.
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found. Please log in again.');

      const { error } = await supabase
        .from('users')
        .update({ paid: true, payment_ref: 'simulated_payment_ref' })
        .eq('id', user.id);

      if (error) throw error;

      Alert.alert(
        'Payment Successful!',
        'Welcome to WAEC Beast Mode. Your daily quizzes will start tomorrow morning.'
      );
      
      // Navigate to the main home screen
      router.replace('/(home)');

    } catch (error: any) {
      Alert.alert('Error', error.message || 'Payment simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.price}>GH₵ {PRICE}</Text>
      <Text style={styles.description}>One-time payment for full access until WASSCE 2026.</Text>
      
      <TouchableOpacity style={styles.button} onPress={handlePayment} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Processing...' : 'Pay Now'}</Text>
      </TouchableOpacity>

      <Text style={styles.secureNote}>
        Secure payment powered by Hubtel.
      </Text>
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
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: '#28a745', // Green for payment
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
  secureNote: {
    marginTop: 20,
    fontSize: 12,
    color: '#888',
  }
});
