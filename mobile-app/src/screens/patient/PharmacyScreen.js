import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  FilePlus2,
  FlaskConical,
  Heart,
  HeartPulse,
  Pill,
  Search,
  ShieldPlus,
  ShoppingBag,
  Syringe
} from 'lucide-react-native';
import { useCart } from '../../context/CartContext';
import { useCommerce } from '../../context/CommerceContext';
import { pharmacyAPI } from '../../services/api/pharmacy';
import { unwrapApiData } from '../../services/api';
import { theme } from '../../theme/theme';
import { formatRupees } from '../../utils/currency';
import { getErrorMessage } from '../../utils/errors';

const CATEGORY_META = {
  Tablets: { icon: Pill, color: '#E7F0FF' },
  Capsules: { icon: Pill, color: '#F8E8FF' },
  Syrups: { icon: FlaskConical, color: '#FFF1D6' },
  Drops: { icon: FlaskConical, color: '#E0F2FE' },
  Ointments: { icon: ShieldPlus, color: '#E7F8EE' },
  Injections: { icon: Syringe, color: '#FFE5E5' },
  Devices: { icon: HeartPulse, color: '#FFF7D6' },
  Kits: { icon: ShieldPlus, color: '#EAF2FF' },
  'First Aid': { icon: ShieldPlus, color: '#FDECEC' },
  Wellness: { icon: HeartPulse, color: '#ECFDF5' }
};

const getProductIcon = (image, size = 28) => {
  if (image === 'injection') return <Syringe color={theme.colors.primary} size={size} />;
  if (image === 'device') return <HeartPulse color={theme.colors.primary} size={size} />;
  if (image === 'kit') return <ShieldPlus color={theme.colors.primary} size={size} />;
  return <Pill color={theme.colors.primary} size={size} />;
};

const PharmacyScreen = ({ navigation }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  const { addToCart, totalItems, subtotal } = useCart();
  const { wishlistIds, toggleWishlist } = useCommerce();

  const fetchProducts = async () => {
    try {
      setErrorMessage('');
      const res = await pharmacyAPI.getAll(0, 100);
      setProducts(unwrapApiData(res, {})?.content || []);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load medicines.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!normalizedSearch) return products;
    return products.filter((product) =>
      `${product.name} ${product.genericName || ''} ${product.manufacturer || ''} ${product.category || ''} ${product.description || ''}`.toLowerCase().includes(normalizedSearch)
    );
  }, [products, normalizedSearch]);

  const renderProductCard = (product, compact = false) => {
    const wishlisted = wishlistIds.includes(product.id);

    return (
      <View key={product.id} style={[styles.productCard, compact && styles.productCardCompact]}>
        <Pressable style={styles.wishlistButton} onPress={() => toggleWishlist(product.id)}>
          <Heart
            color={wishlisted ? theme.colors.danger : theme.colors.textSecondary}
            fill={wishlisted ? theme.colors.danger : 'transparent'}
            size={18}
          />
        </Pressable>

        <Pressable onPress={() => navigation.navigate('PharmacyDetail', { product })}>
          <View style={styles.productImagePlaceholder}>{getProductIcon(product.category?.toLowerCase())}</View>
          <View style={styles.badgeRow}>
            {product.prescriptionRequired ? <Text style={styles.rxBadge}>Rx</Text> : null}
          </View>
          <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
          <Text style={styles.productMeta}>{product.manufacturer || product.genericName || 'Medicine'} | Stock: {product.stock}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>{formatRupees(product.price)}</Text>
          </View>
        </Pressable>

        <Pressable style={styles.addButton} onPress={() => addToCart(product, 1)}>
          <Text style={styles.addButtonText}>Add to Cart</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.colors.textPrimary} size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Pharmacy</Text>
        <Pressable style={styles.cartPill} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.cartPillText}>{totalItems} items</Text>
        </Pressable>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.topActions}>
          <Pressable style={styles.actionChip} onPress={() => Alert.alert('Wishlist', 'Wishlist is saved on this device.')}>
            <Heart color={theme.colors.danger} size={16} />
            <Text style={styles.actionChipText}>Wishlist {wishlistIds.length}</Text>
          </Pressable>
          <Pressable style={styles.actionChip} onPress={() => Alert.alert('Orders', 'Pharmacy order tracking requires backend order APIs.')}>
            <ShoppingBag color={theme.colors.primary} size={16} />
            <Text style={styles.actionChipText}>Orders</Text>
          </Pressable>
        </View>

        <View style={styles.searchContainer}>
          <Search color={theme.colors.textSecondary} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search medicines..."
            placeholderTextColor={theme.colors.textSecondary}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <View style={styles.heroCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Prescription and refill support</Text>
            <Text style={styles.heroText}>
              Shop medicines, keep a wishlist, track pharmacy orders, and follow refill suggestions from your prescriptions.
            </Text>
            <Pressable style={styles.heroButton} onPress={() => navigation.navigate('Reports')}>
              <Text style={styles.heroButtonText}>View Prescriptions</Text>
            </Pressable>
          </View>
          <FilePlus2 color="#93C5FD" size={54} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All Medicines</Text>
          <Text style={styles.sectionHint}>{filteredProducts.length} items</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 20 }} />
        ) : errorMessage ? (
          <Text style={{ textAlign: 'center', color: theme.colors.danger, marginTop: 20 }}>{errorMessage}</Text>
        ) : filteredProducts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No pharmacy items match your search right now.</Text>
          </View>
        ) : (
          <View style={styles.gridContainer}>
            {filteredProducts.map((product) => renderProductCard(product))}
          </View>
        )}
      </ScrollView>

      {totalItems > 0 ? (
        <View style={styles.stickyCartBar}>
          <View>
            <Text style={styles.stickyCartCount}>{totalItems} item{totalItems > 1 ? 's' : ''} in cart</Text>
            <Text style={styles.stickyCartTotal}>{formatRupees(subtotal)}</Text>
          </View>
          <Pressable style={styles.viewCartButton} onPress={() => navigation.navigate('Cart')}>
            <Text style={styles.viewCartButtonText}>View Cart</Text>
          </Pressable>
        </View>
      ) : null}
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
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D7E8FF'
  },
  cartPillText: { color: theme.colors.primary, fontWeight: '800', fontSize: 12 },
  scrollContent: { paddingBottom: 36 },
  topActions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 14 },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  actionChipText: { fontWeight: '700', color: theme.colors.textPrimary, fontSize: 12 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    height: 54,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 20
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, color: theme.colors.textPrimary },
  heroCard: {
    marginHorizontal: 16,
    marginBottom: 22,
    borderRadius: theme.radius.md,
    padding: 18,
    backgroundColor: theme.colors.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.12)'
  },
  heroTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  heroText: { marginTop: 6, color: theme.colors.textSecondary, lineHeight: 20 },
  heroButton: {
    alignSelf: 'flex-start',
    marginTop: 14,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: theme.radius.pill
  },
  heroButtonText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 14
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  sectionHint: { fontSize: 12, color: theme.colors.textSecondary, fontWeight: '600' },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20
  },
  categoryCard: { width: '18%', alignItems: 'center' },
  categoryIconWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: theme.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  categoryLabel: { fontSize: 10, fontWeight: '700', color: theme.colors.textPrimary, textAlign: 'center' },
  horizontalList: { paddingHorizontal: 16, paddingBottom: 8, gap: 12 },
  sectionBlock: { marginBottom: 6 },
  categorySectionTitle: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 16,
    justifyContent: 'space-between'
  },
  productCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: 12,
    minHeight: 240,
    position: 'relative'
  },
  productCardCompact: { width: 180, minHeight: 232 },
  wishlistButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  productImagePlaceholder: {
    width: '100%',
    height: 78,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12
  },
  badgeRow: { flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' },
  productBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E7F0FF',
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden'
  },
  rxBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden'
  },
  productName: { fontSize: 14, fontWeight: '800', color: theme.colors.textPrimary, minHeight: 38 },
  productMeta: { marginTop: 4, fontSize: 11, color: theme.colors.textSecondary, minHeight: 28 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  productPrice: { fontSize: 15, fontWeight: '800', color: theme.colors.textPrimary },
  productMrp: { fontSize: 11, color: theme.colors.textSecondary, textDecorationLine: 'line-through' },
  discountText: { marginTop: 4, fontSize: 11, color: '#16A34A', fontWeight: '700' },
  addButton: {
    marginTop: 10,
    backgroundColor: theme.colors.primary,
    paddingVertical: 9,
    borderRadius: theme.radius.sm,
    alignItems: 'center'
  },
  addButtonText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  emptyState: {
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: '#fff',
    alignItems: 'center'
  },
  emptyText: { color: theme.colors.textSecondary, textAlign: 'center' },
  stickyCartBar: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  stickyCartCount: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '600' },
  stickyCartTotal: { color: theme.colors.primary, fontSize: 16, fontWeight: '800', marginTop: 2 },
  viewCartButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: theme.radius.sm
  },
  viewCartButtonText: { color: '#fff', fontWeight: '800', fontSize: 13 }
});

export default PharmacyScreen;
