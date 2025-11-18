import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/services/supabase';
import { WebView } from 'react-native-webview';

// This should ideally come from a config or the backend
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

// Pricing from project spec
const PRICE = 299.00; // Early bird price

export default function Payment() {
  const [loading, setLoading] = useState(false);
  const [showWebView, setShowWebView] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState('');
  const router = useRouter();

  const handlePayment = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found. Please log in again.');

      // Call your backend to initiate the payment
      const response = await fetch(`${API_URL}/payments/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          amount: PRICE,
          // In a real app, you'd collect this from the user
          momoPhone: user.phone, 
          network: 'MTN', // Or determine this dynamically
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to initiate payment.');
      }

      setCheckoutUrl(data.checkoutUrl);
      setShowWebView(true);

    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not start payment process.');
    } finally {
      setLoading(false);
    }
  };

  const handleWebViewNavigation = (navState: any) => {
    const { url } = navState;
    if (!url) return;

    // Check for deep link redirects
    if (url.startsWith('waecbeastmode://payment/success')) {
      setShowWebView(false);
      Alert.alert(
        'Payment Successful!',
        'Welcome to WAEC Beast Mode. Your daily quizzes will start tomorrow morning.'
      );
      router.replace('/(home)');
    }

    if (url.startsWith('waecbeastmode://payment/cancelled')) {
      setShowWebView(false);
      Alert.alert('Payment Cancelled', 'You can try again anytime.');
    }
  };

  return (
    <View style={styles.container}>
      <Modal
        visible={showWebView}
        onRequestClose={() => setShowWebView(false)}
        animationType="slide"
      >
        <WebView
          source={{ uri: checkoutUrl }}
          onNavigationStateChange={handleWebViewNavigation}
          style={{ flex: 1, marginTop: 40 }}
        />
        <TouchableOpacity onPress={() => setShowWebView(false)} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      </Modal>

      <Text style={styles.price}>GH₵ {PRICE.toFixed(2)}</Text>
      <Text style={styles.description}>One-time payment for full access until WASSCE 2026.</Text>
      
      <TouchableOpacity style={styles.button} onPress={handlePayment} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Connecting...' : 'Pay Now'}</Text>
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
    backgroundColor: '#28a745',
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
  },
  closeButton: {
    padding: 15,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  }
});
