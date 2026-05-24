import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Heart, Smile, Calendar, Shield, Sparkles, Apple, Brain, Activity } from 'lucide-react-native';
import ScreenShell from '../../components/ScreenShell';
import AppCard from '../../components/ui/AppCard';
import AppButton from '../../components/ui/AppButton';
import { theme } from '../../theme/theme';
import { wellnessAPI } from '../../services/api/wellness';
import { unwrapApiData } from '../../services/api';

const WellnessScreen = () => {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);

  const fetchPlan = async () => {
    setLoading(true);
    try {
      const res = await wellnessAPI.getPlan();
      setPlan(unwrapApiData(res));
    } catch (err) {
      Alert.alert("Error", "Could not fetch AI Wellness Plan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const healthTips = plan?.healthTips?.map((tip, idx) => ({
    id: idx,
    title: `Tip #${idx + 1}`,
    desc: tip,
    icon: idx % 2 === 0 ? Apple : Brain,
    color: idx % 2 === 0 ? '#10B981' : '#6366F1'
  })) || [];

  return (
    <ScreenShell 
      title="AI Wellness" 
      subtitle="Personalized health plan based on your medical records."
    >
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Gemini AI is analyzing your records...</Text>
        </View>
      ) : plan ? (
        <>
          {/* Health Score */}
          <AppCard style={styles.scoreCard}>
            <View style={styles.scoreHeader}>
              <Text style={styles.scoreTitle}>Health Score</Text>
              <Smile color="#10B981" size={24} />
            </View>
            <Text style={styles.scoreNumber}>{plan.healthScore}</Text>
            <Text style={styles.scoreLabel}>
              {plan.healthScore >= 80 ? 'Excellent' : plan.healthScore >= 60 ? 'Good' : 'Needs Attention'}
            </Text>
            <AppButton 
              title="Regenerate Plan" 
              variant="secondary"
              onPress={fetchPlan}
              style={styles.scoreButton}
            />
          </AppCard>

          {/* Health Tips */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Daily Health Tips</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tipsList}>
              {healthTips.map((tip) => {
                const Icon = tip.icon;
                return (
                  <AppCard key={tip.id} style={styles.tipCard}>
                    <View style={[styles.iconWrap, { backgroundColor: tip.color + '20' }]}>
                      <Icon color={tip.color} size={20} />
                    </View>
                    <Text style={styles.tipTitle}>{tip.title}</Text>
                    <Text style={styles.tipDesc}>{tip.desc}</Text>
                  </AppCard>
                );
              })}
            </ScrollView>
          </View>

          {/* Diet & Exercise */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personalized Routine</Text>
            
            <AppCard style={styles.routineCard}>
              <View style={styles.routineHeader}>
                <Apple color="#F59E0B" size={20} />
                <Text style={styles.routineTitle}>Diet Plan</Text>
              </View>
              <Text style={styles.routineText}>{plan.dietPlan}</Text>
            </AppCard>
            
            <AppCard style={styles.routineCard}>
              <View style={styles.routineHeader}>
                <Activity color="#6366F1" size={20} />
                <Text style={styles.routineTitle}>Exercise Routine</Text>
              </View>
              <Text style={styles.routineText}>{plan.exerciseRoutine}</Text>
            </AppCard>
          </View>

          <Text style={styles.disclaimer}>{plan.AI_Disclaimer}</Text>
        </>
      ) : (
        <AppCard style={styles.promoCard}>
          <Sparkles color="#6366F1" size={24} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.promoTitle}>Generate AI Plan</Text>
            <Text style={styles.promoDesc}>Tap below to build a personalized health plan.</Text>
            <AppButton title="Generate Now" onPress={fetchPlan} style={styles.promoButton} />
          </View>
        </AppCard>
      )}
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 100, gap: 16 },
  loadingText: { color: theme.colors.textSecondary, fontWeight: '600' },
  scoreCard: { backgroundColor: '#EEF2FF', padding: 20, alignItems: 'center', gap: 8, borderRadius: theme.radius.md, borderWidth: 1, borderColor: 'rgba(99, 102, 241, 0.12)' },
  scoreHeader: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center' },
  scoreTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textSecondary },
  scoreNumber: { fontSize: 48, fontWeight: '800', color: theme.colors.primary },
  scoreLabel: { fontSize: 18, fontWeight: '700', color: theme.colors.success },
  scoreButton: { marginTop: 10, width: '100%' },
  section: { gap: 12, marginBottom: 10, marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  tipsList: { gap: 12, paddingBottom: 4 },
  tipCard: { width: 200, padding: 16, gap: 8 },
  iconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  tipTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.textPrimary },
  tipDesc: { fontSize: 12, color: theme.colors.textSecondary, lineHeight: 16 },
  routineCard: { padding: 16, gap: 8 },
  routineHeader: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  routineTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  routineText: { fontSize: 14, color: theme.colors.textSecondary, lineHeight: 20 },
  promoCard: { flexDirection: 'row', padding: 16, gap: 14, alignItems: 'flex-start' },
  promoTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  promoDesc: { fontSize: 12, color: theme.colors.textSecondary, lineHeight: 16 },
  promoButton: { marginTop: 6, alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, height: 'auto' },
  disclaimer: { fontSize: 11, color: theme.colors.textMuted, textAlign: 'center', marginTop: 10 }
});

export default WellnessScreen;
