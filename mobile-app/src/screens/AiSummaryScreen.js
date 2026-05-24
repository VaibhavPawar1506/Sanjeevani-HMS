import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../lib/axios';

const AiSummaryScreen = ({ route }) => {
    const { consultationId } = route.params;
    const { token } = useAuth();
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchSummary = async (regenerate = false) => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/ai/consultations/${consultationId}/summary?regenerate=${regenerate}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = await response.json();
            if (response.ok) {
                setSummary(data);
            } else {
                Alert.alert("Error", data.message || "Failed to load summary");
            }
        } catch (error) {
            Alert.alert("Error", "Network error while fetching AI summary.");
        } finally {
            setLoading(false);
        }
    };

    if (!summary && !loading) {
        return (
            <View style={styles.centerContainer}>
                <TouchableOpacity style={styles.button} onPress={() => fetchSummary(false)}>
                    <Text style={styles.buttonText}>✨ Generate AI Summary</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>✨ AI Assistant Summary</Text>
                <TouchableOpacity onPress={() => fetchSummary(true)} disabled={loading}>
                    <Text style={styles.regenerateText}>{loading ? "..." : "Regenerate"}</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#6B21A8" style={styles.loader} />
            ) : summary ? (
                <View style={styles.content}>
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Patient Friendly Summary</Text>
                        <Text style={styles.cardText}>{summary.patientFriendlySummary}</Text>
                    </View>
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Disease Explanation</Text>
                        <Text style={styles.cardText}>{summary.diseaseExplanation}</Text>
                    </View>
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Medicine Instructions</Text>
                        <Text style={styles.cardText}>{summary.medicineInstructions}</Text>
                    </View>
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Precautions & Diet</Text>
                        <Text style={styles.cardText}>{summary.precautionsAndDiet}</Text>
                    </View>
                    {summary.dischargeCertificate && (
                        <View style={[styles.card, styles.dischargeCard]}>
                            <Text style={[styles.cardTitle, styles.dischargeTitle]}>Discharge Certificate</Text>
                            <Text style={styles.cardText}>{summary.dischargeCertificate}</Text>
                        </View>
                    )}
                </View>
            ) : null}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f9fafb' },
    button: { backgroundColor: '#7e22ce', padding: 15, borderRadius: 8 },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    container: { flex: 1, backgroundColor: '#f9fafb' },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: '#f3e8ff', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#581c87' },
    regenerateText: { color: '#7e22ce', fontWeight: '600' },
    loader: { marginTop: 40 },
    content: { padding: 15 },
    card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
    cardTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 5 },
    cardText: { fontSize: 14, color: '#4b5563', lineHeight: 20 },
    dischargeCard: { backgroundColor: '#eff6ff', borderColor: '#bfdbfe', borderWidth: 1 },
    dischargeTitle: { color: '#1e40af' }
});

export default AiSummaryScreen;
