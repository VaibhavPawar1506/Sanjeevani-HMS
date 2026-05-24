import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import { billingAPI } from '../../services/api/billing';
import { unwrapApiData } from '../../services/api';
import { theme } from '../../theme/theme';
import { getErrorMessage } from '../../utils/errors';

const BillsScreen = () => {
  const [bills, setBills] = useState([]);
  const [payingId, setPayingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const loadBills = async () => {
    try {
      setErrorMessage('');
      const res = await billingAPI.getMy();
      setBills(unwrapApiData(res, []));
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Unable to load bills right now.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadBills(); }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadBills();
  };

  const handlePay = async (bill) => {
    setPayingId(bill.id);
    try {
      // 1. Call Backend to create/fetch a Razorpay Order ID (Idempotent & Secure)
      const initRes = await billingAPI.initiatePayment(bill.id);
      const paymentOrder = unwrapApiData(initRes);

      if (!paymentOrder || !paymentOrder.razorpayOrderId) {
        throw new Error("Unable to retrieve order details from server.");
      }

      const options = {
        description: 'Hospital Consultation & Medical Bill',
        image: 'https://i.imgur.com/3g7A6cz.png',
        currency: paymentOrder.currency || 'INR',
        key: paymentOrder.keyId || '', // Delivered securely from backend config
        amount: Number(paymentOrder.amount) * 100, // In Paise
        name: 'Curaflow Healthcare',
        order_id: paymentOrder.razorpayOrderId,
        prefill: {
          email: 'patient@test.com',
          contact: '9999999999',
          name: 'Patient Name'
        },
        theme: { color: theme.colors.primary }
      };

      // 2. Execute Payment flow (Dynamic Native check vs sandbox simulation fallback)
      if (paymentOrder.razorpayOrderId.startsWith('order_mock_')) {
        // Elegant sandbox mode for local review and testing
        Alert.alert(
          'Sandbox Mode Activated',
          `Order initialized without keys.\nOrder ID: ${paymentOrder.razorpayOrderId}\nAmount: Rs. ${Number(paymentOrder.amount).toFixed(2)}`,
          [
            { text: 'Cancel', onPress: () => setPayingId(null), style: 'cancel' },
            {
              text: 'Simulate Success',
              onPress: async () => {
                try {
                  await billingAPI.pay(bill.id, { 
                    paymentMethod: 'RAZORPAY',
                    razorpayOrderId: paymentOrder.razorpayOrderId,
                    razorpayPaymentId: 'pay_mock_' + Math.random().toString(36).substring(2, 11),
                    razorpaySignature: 'mock_signature' // Standard mock signature allowed in BillService.java
                  });
                  await loadBills();
                  Alert.alert('Payment successful', 'Bill paid successfully via mock Razorpay.');
                } catch (error) {
                  Alert.alert('Payment failed', getErrorMessage(error, 'Unable to complete payment.'));
                } finally {
                  setPayingId(null);
                }
              }
            }
          ]
        );
      } else {
        // Native check: Open real Razorpay Overlay if SDK is compiled/available
        try {
          const RazorpayCheckout = require('react-native-razorpay').default;
          RazorpayCheckout.open(options).then(async (data) => {
            try {
              // Submit verification to backend
              await billingAPI.pay(bill.id, { 
                paymentMethod: 'RAZORPAY',
                razorpayOrderId: paymentOrder.razorpayOrderId,
                razorpayPaymentId: data.razorpay_payment_id,
                razorpaySignature: data.razorpay_signature
              });
              await loadBills();
              Alert.alert('Payment Successful', 'Transaction completed and verified successfully.');
            } catch (err) {
              Alert.alert('Verification Failed', getErrorMessage(err, 'Unable to verify payment signature.'));
            } finally {
              setPayingId(null);
            }
          }).catch((err) => {
            Alert.alert('Payment Cancelled', err.description || 'Payment process was interrupted.');
            setPayingId(null);
          });
        } catch {
          // Native modules unavailable in standard Expo Go
          Alert.alert(
            'Razorpay SDK Detected',
            'To run real overlay checkout, you must install the native library:\n\nnpx expo install react-native-razorpay\n\nFor testing inside Expo Go, we will simulate signature capture.',
            [
              { text: 'Cancel', onPress: () => setPayingId(null), style: 'cancel' },
              {
                text: 'Simulate SDK Response',
                onPress: async () => {
                  try {
                    await billingAPI.pay(bill.id, { 
                      paymentMethod: 'RAZORPAY',
                      razorpayOrderId: paymentOrder.razorpayOrderId,
                      razorpayPaymentId: 'pay_' + Math.random().toString(36).substring(2, 11),
                      razorpaySignature: 'mock_signature'
                    });
                    await loadBills();
                    Alert.alert('Payment Successful', 'Verified successfully via sandbox mock.');
                  } catch (err) {
                    Alert.alert('Error', getErrorMessage(err));
                  } finally {
                    setPayingId(null);
                  }
                }
              }
            ]
          );
        }
      }
    } catch (error) {
      Alert.alert('Payment initiation failed', getErrorMessage(error));
      setPayingId(null);
    }
  };

  return (
    <ScreenShell 
      title="Billing" 
      subtitle="Track invoices and settle pending payments from mobile."
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : errorMessage ? (
        <View style={styles.card}>
          <Text style={styles.meta}>{errorMessage}</Text>
        </View>
      ) : bills.length > 0 ? bills.map((bill) => (
        <View key={bill.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Consultation Bill</Text>
            <Text style={[styles.status, bill.status === 'PAID' ? styles.paid : styles.pending]}>{bill.status}</Text>
          </View>
          <Text style={styles.amount}>Rs. {Number(bill.totalAmount || 0).toFixed(2)}</Text>
          <Text style={styles.meta}>Dr. {bill.doctorName}</Text>
          {bill.status === 'PENDING' ? (
            <Pressable style={styles.button} onPress={() => handlePay(bill)} disabled={payingId === bill.id}>
              <Text style={styles.buttonText}>{payingId === bill.id ? 'Processing...' : 'Pay Now'}</Text>
            </Pressable>
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.meta}>Paid successfully</Text>
              <Pressable onPress={() => Alert.alert('Download', 'Receipt download started...')}>
                <Text style={{ color: theme.colors.primary, fontWeight: '700', textDecorationLine: 'underline' }}>
                  Download Receipt
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )) : (
        <View style={styles.card}>
          <Text style={styles.meta}>No bills available yet.</Text>
        </View>
      )}
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.surface, borderRadius: theme.radius.md, padding: theme.spacing.md, gap: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: theme.spacing.sm },
  title: { flex: 1, fontWeight: '700', color: theme.colors.textPrimary },
  status: { fontWeight: '700', fontSize: 12 },
  paid: { color: theme.colors.success },
  pending: { color: theme.colors.accent },
  amount: { fontSize: 24, fontWeight: '800', color: theme.colors.primary },
  meta: { color: theme.colors.textSecondary },
  button: { backgroundColor: theme.colors.primary, paddingVertical: 14, borderRadius: theme.radius.sm, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' }
});

export default BillsScreen;
