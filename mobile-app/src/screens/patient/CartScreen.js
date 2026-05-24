import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Trash2, Plus, Minus, ShoppingBag, MapPin } from 'lucide-react-native';
import { useCart } from '../../context/CartContext';
import { theme } from '../../theme/theme';
import { formatRupees } from '../../utils/currency';
import AppButton from '../../components/ui/AppButton';
import AppCard from '../../components/ui/AppCard';

import { pharmacyAPI } from '../../services/api/pharmacy';
import { unwrapApiData } from '../../services/api';

const CartScreen = ({ navigation }) => {
  const { items: cartItems = [], updateQuantity, removeFromCart, totalItems, subtotal, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD or Online
  const [loading, setLoading] = useState(false);

  const deliveryFee = subtotal > 99 ? 0 : 40;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter a delivery address.');
      return;
    }
    
    setLoading(true);
    try {
      const orderData = {
        address: address,
        paymentMethod: paymentMethod,
        items: cartItems.map(item => ({
          medicineId: item.product.id,
          quantity: item.quantity
        }))
      };

      const res = await pharmacyAPI.createOrder(orderData);
      const createdOrder = unwrapApiData(res);

      if (paymentMethod === 'ONLINE') {
        const initRes = await pharmacyAPI.initiatePayment(createdOrder.id);
        const paymentOrder = unwrapApiData(initRes);

        const options = {
          description: 'Pharmacy Order',
          image: 'https://i.imgur.com/3g7A6cz.png',
          currency: paymentOrder.currency || 'INR',
          key: paymentOrder.keyId || '',
          amount: Number(paymentOrder.amount) * 100,
          name: 'Curaflow Pharmacy',
          order_id: paymentOrder.razorpayOrderId,
          prefill: { email: 'patient@test.com', contact: '9999999999', name: 'Patient' },
          theme: { color: theme.colors.primary }
        };

        if (paymentOrder.razorpayOrderId.startsWith('order_mock_')) {
          Alert.alert('Sandbox Mode Activated', `Order initialized without keys.\nAmount: Rs. ${Number(paymentOrder.amount).toFixed(2)}`, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Simulate Success',
              onPress: async () => {
                try {
                  await pharmacyAPI.verifyPayment(createdOrder.id, {
                    razorpayPaymentId: 'pay_mock_' + Math.random().toString(36).substring(2, 11),
                    razorpaySignature: 'mock_signature'
                  });
                  Alert.alert('Order Placed', 'Payment successful via sandbox Razorpay!', [
                    { text: 'OK', onPress: () => { clearCart(); navigation.navigate('PatientHome'); } }
                  ]);
                } catch (error) {
                  Alert.alert('Payment failed', 'Verification failed.');
                }
              }
            }
          ]);
        } else {
          try {
            const RazorpayCheckout = require('react-native-razorpay').default;
            RazorpayCheckout.open(options).then(async (data) => {
              try {
                await pharmacyAPI.verifyPayment(createdOrder.id, {
                  razorpayPaymentId: data.razorpay_payment_id,
                  razorpaySignature: data.razorpay_signature
                });
                Alert.alert('Order Placed', 'Payment successful via Razorpay!', [
                  { text: 'OK', onPress: () => { clearCart(); navigation.navigate('PatientHome'); } }
                ]);
              } catch (err) {
                Alert.alert('Verification Failed', 'Unable to verify payment signature. Please contact support if amount was deducted.');
              }
            }).catch((err) => {
              // Better error handling for payment cancellation/failure
              let errorMessage = 'Payment was cancelled or failed.';
              
              if (err.description) {
                errorMessage = err.description;
              } else if (err.code) {
                // Handle specific Razorpay error codes
                switch (err.code) {
                  case 0:
                    errorMessage = 'Payment was cancelled by you.';
                    break;
                  case 1:
                    errorMessage = 'Payment failed. Please try again.';
                    break;
                  case 2:
                    errorMessage = 'Network error. Please check your connection and try again.';
                    break;
                  default:
                    errorMessage = `Payment failed (Error code: ${err.code}). Please try again.`;
                }
              } else if (err.reason) {
                errorMessage = err.reason;
              }
              
              Alert.alert('Payment Cancelled', errorMessage, [
                { text: 'OK', style: 'cancel' }
              ]);
            });
          } catch {
            Alert.alert('Razorpay SDK Detected', 'Simulating success for Expo Go.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Simulate SDK Response',
                onPress: async () => {
                  try {
                    await pharmacyAPI.verifyPayment(createdOrder.id, {
                      razorpayPaymentId: 'pay_' + Math.random().toString(36).substring(2, 11),
                      razorpaySignature: 'mock_signature'
                    });
                    Alert.alert('Order Placed', 'Verified via sandbox.', [
                      { text: 'OK', onPress: () => { clearCart(); navigation.navigate('PatientHome'); } }
                    ]);
                  } catch (err) {
                    Alert.alert('Error', 'Unable to verify payment.');
                  }
                }
              }
            ]);
          }
        }
      } else {
        Alert.alert('Order Placed', `Your order has been placed (COD)! Delivery to: ${address}`, [
          { text: 'OK', onPress: () => { clearCart(); navigation.navigate('PatientHome'); } }
        ]);
      }
    } catch (error) {
      Alert.alert('Checkout Failed', error.response?.data?.message || 'Unable to place order.');
    } finally {
      setLoading(false);
    }
  };

  const renderCartItem = ({ item }) => (
    <AppCard style={styles.itemCard}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.product.name}</Text>
        <Text style={styles.itemMeta}>{item.product.manufacturer || 'Medicine'}</Text>
        <Text style={styles.itemPrice}>{formatRupees(item.product.price)}</Text>
      </View>
      <View style={styles.quantityContainer}>
        <Pressable 
          style={styles.quantityButton} 
          onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
        >
          <Minus size={16} color={theme.colors.textPrimary} />
        </Pressable>
        <Text style={styles.quantityText}>{item.quantity}</Text>
        <Pressable 
          style={styles.quantityButton} 
          onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
        >
          <Plus size={16} color={theme.colors.textPrimary} />
        </Pressable>
        <Pressable style={styles.deleteButton} onPress={() => removeFromCart(item.product.id)}>
          <Trash2 size={16} color={theme.colors.danger} />
        </Pressable>
      </View>
    </AppCard>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.colors.textPrimary} size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>My Cart</Text>
        <View style={styles.iconButton} />
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ShoppingBag size={64} color={theme.colors.textMuted} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Add medicines from the pharmacy to order them.</Text>
          <AppButton 
            title="Go to Pharmacy" 
            onPress={() => navigation.navigate('Pharmacy')}
            style={styles.emptyButton}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Cart Items */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Items ({totalItems})</Text>
            <FlatList
              data={cartItems}
              renderItem={renderCartItem}
              keyExtractor={(item) => item.product.id.toString()}
              scrollEnabled={false}
              contentContainerStyle={styles.itemsList}
            />
          </View>

          {/* Delivery Address */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <View style={styles.inputContainer}>
              <MapPin size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your full delivery address..."
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
                placeholderTextColor={theme.colors.textMuted}
              />
            </View>
          </View>

          {/* Payment Method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <View style={styles.paymentOptions}>
              <Pressable 
                style={[styles.paymentOption, paymentMethod === 'COD' && styles.paymentOptionActive]}
                onPress={() => setPaymentMethod('COD')}
              >
                <Text style={[styles.paymentText, paymentMethod === 'COD' && styles.paymentTextActive]}>Cash on Delivery</Text>
              </Pressable>
              <Pressable 
                style={[styles.paymentOption, paymentMethod === 'ONLINE' && styles.paymentOptionActive]}
                onPress={() => setPaymentMethod('ONLINE')}
              >
                <Text style={[styles.paymentText, paymentMethod === 'ONLINE' && styles.paymentTextActive]}>Pay Online</Text>
              </Pressable>
            </View>
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <AppCard style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatRupees(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery Fee</Text>
                <Text style={styles.summaryValue}>{deliveryFee === 0 ? 'Free' : formatRupees(40)}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatRupees(total)}</Text>
              </View>
            </AppCard>
          </View>

          <AppButton 
            title={`Place Order (${formatRupees(total)})`} 
            onPress={handlePlaceOrder}
            style={styles.orderButton}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  iconButton: { padding: 8, width: 40 },
  scrollContent: { padding: 16, gap: 20 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  itemsList: { gap: 10 },
  itemCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { fontSize: 15, fontWeight: '700', color: theme.colors.textPrimary },
  itemMeta: { fontSize: 12, color: theme.colors.textSecondary },
  itemPrice: { fontSize: 14, fontWeight: '700', color: theme.colors.primary },
  quantityContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quantityButton: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  quantityText: { fontSize: 14, fontWeight: '700', color: theme.colors.textPrimary, minWidth: 20, textAlign: 'center' },
  deleteButton: { marginLeft: 8 },
  inputContainer: { flexDirection: 'row', backgroundColor: '#fff', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: 12, alignItems: 'flex-start' },
  inputIcon: { marginTop: 2 },
  input: { flex: 1, marginLeft: 8, fontSize: 14, color: theme.colors.textPrimary, minHeight: 60, textAlignVertical: 'top' },
  paymentOptions: { flexDirection: 'row', gap: 12 },
  paymentOption: { flex: 1, paddingVertical: 12, borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: '#fff', alignItems: 'center' },
  paymentOptionActive: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primaryLight },
  paymentText: { fontSize: 13, fontWeight: '600', color: theme.colors.textSecondary },
  paymentTextActive: { color: theme.colors.primary, fontWeight: '700' },
  summaryCard: { padding: 16, gap: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 14, color: theme.colors.textSecondary },
  summaryValue: { fontSize: 14, fontWeight: '600', color: theme.colors.textPrimary },
  divider: { height: 1, backgroundColor: theme.colors.border, marginVertical: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  totalValue: { fontSize: 18, fontWeight: '800', color: theme.colors.primary },
  orderButton: { marginBottom: 20 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  emptySubtitle: { fontSize: 14, color: theme.colors.textSecondary, textAlign: 'center' },
  emptyButton: { marginTop: 10, width: '60%' }
});

export default CartScreen;
