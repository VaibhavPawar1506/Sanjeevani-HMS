import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Heart, HeartPulse, Pill, ShieldPlus, ShoppingBag, Syringe } from 'lucide-react-native';
import { useCart } from '../../context/CartContext';
import { useCommerce } from '../../context/CommerceContext';
import { getProductDiscountPercent } from '../../data/pharmacyCatalog';
import { theme } from '../../theme/theme';
import { formatRupees } from '../../utils/currency';

const getProductIcon = (image, size = 72) => {
  if (image === 'injection') return <Syringe color={theme.colors.primary} size={size} />;
  if (image === 'device') return <HeartPulse color={theme.colors.primary} size={size} />;
  if (image === 'kit') return <ShieldPlus color={theme.colors.primary} size={size} />;
  return <Pill color={theme.colors.primary} size={size} />;
};

const PharmacyDetailScreen = ({ route, navigation }) => {
  const { product } = route.params || {};
  const { addToCart, totalItems } = useCart();
  const { toggleWishlist, isWishlisted } = useCommerce();
  const [quantity, setQuantity] = useState(1);

  const discountPercent = useMemo(() => getProductDiscountPercent(product), [product]);

  if (!product) {
    navigation.goBack();
    return null;
  }

  const handleBuy = () => {
    addToCart(product, quantity);
    Alert.alert('Added to cart', 'Checkout requires backend pharmacy order APIs before it can be enabled.');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.colors.textPrimary} size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Medicine Details</Text>
        <Pressable style={styles.cartPill} onPress={() => Alert.alert('Cart', 'Checkout requires backend pharmacy order APIs before it can be enabled.')}>
          <Text style={styles.cartPillText}>{totalItems} items</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.imagePlaceholder}>
          {getProductIcon(product.image)}
        </View>

        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productType}>{product.genericName || product.manufacturer || product.category || 'Medicine'}</Text>
          </View>
          <Pressable style={styles.wishlistButton} onPress={() => toggleWishlist(product.id)}>
            <Heart
              color={isWishlisted(product.id) ? theme.colors.danger : theme.colors.textSecondary}
              fill={isWishlisted(product.id) ? theme.colors.danger : 'transparent'}
              size={22}
            />
          </Pressable>
        </View>

        <View style={styles.priceCard}>
          <View>
            <Text style={styles.priceBig}>{formatRupees(product.price * quantity)}</Text>
            <View style={styles.priceMetaRow}>
              <Text style={styles.mrpText}>{formatRupees((product.mrp || product.price) * quantity)}</Text>
              <Text style={styles.discountText}>{discountPercent}% off</Text>
            </View>
          </View>

          <View style={styles.quantityPicker}>
            <Pressable style={styles.quantityBtn} onPress={() => setQuantity((value) => Math.max(1, value - 1))}>
              <Text style={styles.quantityBtnText}>-</Text>
            </Pressable>
            <Text style={styles.quantityValue}>{quantity}</Text>
            <Pressable style={styles.quantityBtn} onPress={() => setQuantity((value) => value + 1)}>
              <Text style={styles.quantityBtnText}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Medicine Details</Text>
          <Text style={styles.infoText}>{product.description || 'No description provided.'}</Text>
          <Text style={styles.infoMeta}>Category: {product.category}</Text>
          <Text style={styles.infoMeta}>Prescription: {product.prescriptionRequired ? 'Required' : 'Not required'}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Why this helps Phase 3</Text>
          <Text style={styles.infoText}>
            This product can be saved to wishlist, added in multiple quantities, tracked as an order, and used for refill suggestions later.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.secondaryBtn} onPress={() => addToCart(product, quantity)}>
          <Text style={styles.secondaryBtnText}>Add to Cart</Text>
        </Pressable>
        <Pressable style={styles.primaryBtn} onPress={handleBuy}>
          <ShoppingBag color="#fff" size={18} />
          <Text style={styles.primaryBtnText}>Buy Now</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  iconButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  cartPill: {
    backgroundColor: '#EEF6FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999
  },
  cartPillText: { color: theme.colors.primary, fontWeight: '800', fontSize: 12 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 24 },
  imagePlaceholder: {
    width: '100%',
    height: 260,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24
  },
  titleRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 18 },
  productName: { fontSize: 24, fontWeight: '800', color: theme.colors.textPrimary },
  productType: { marginTop: 4, fontSize: 14, color: theme.colors.textSecondary },
  wishlistButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center'
  },
  priceCard: {
    borderRadius: theme.radius.md,
    backgroundColor: '#EEF6FF',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18
  },
  priceBig: { fontSize: 28, fontWeight: '800', color: theme.colors.textPrimary },
  priceMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  mrpText: { color: theme.colors.textSecondary, textDecorationLine: 'line-through' },
  discountText: { color: '#16A34A', fontWeight: '700' },
  quantityPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999
  },
  quantityBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E7F0FF',
    justifyContent: 'center',
    alignItems: 'center'
  },
  quantityBtnText: { color: theme.colors.primary, fontWeight: '800', fontSize: 16 },
  quantityValue: { minWidth: 18, textAlign: 'center', fontWeight: '800', color: theme.colors.textPrimary },
  infoCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: 16,
    marginBottom: 14
  },
  infoTitle: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 8 },
  infoText: { lineHeight: 22, color: theme.colors.textSecondary },
  infoMeta: { marginTop: 8, color: theme.colors.textPrimary, fontWeight: '600' },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    flexDirection: 'row',
    gap: 12
  },
  secondaryBtn: {
    flex: 1,
    height: 54,
    backgroundColor: '#EEF6FF',
    borderRadius: theme.radius.pill,
    justifyContent: 'center',
    alignItems: 'center'
  },
  secondaryBtnText: { color: theme.colors.primary, fontWeight: '800', fontSize: 15 },
  primaryBtn: {
    flex: 1.2,
    height: 54,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' }
});

export default PharmacyDetailScreen;
