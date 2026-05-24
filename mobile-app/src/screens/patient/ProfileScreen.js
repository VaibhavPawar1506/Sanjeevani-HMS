import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { FileText, HeartHandshake, LogOut, ShieldCheck, Trash2, UserRound, UsersRound } from 'lucide-react-native';
import ScreenShell from '../../components/ScreenShell';
import AppButton from '../../components/ui/AppButton';
import AppCard from '../../components/ui/AppCard';
import AppInput from '../../components/ui/AppInput';
import StateView from '../../components/ui/StateView';
import patientService from '../../services/patientService';
import { familyAPI } from '../../services/api/family';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme/theme';
import { getErrorMessage } from '../../utils/errors';

const initialProfile = {
  fullName: '',
  phone: '',
  bloodGroup: '',
  address: '',
  emergencyContact: ''
};



const initialFamilyMember = {
  patientCode: '',
  relationship: 'CHILD',
  accessLevel: 'FULL'
};

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateUser, activePatient, switchActivePatient } = useAuth();
  const [profile, setProfile] = useState(initialProfile);
  const [requests, setRequests] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [familyProfiles, setFamilyProfiles] = useState([]);
  const [familyMember, setFamilyMember] = useState(initialFamilyMember);
  const [dependentForm, setDependentForm] = useState({ fullName: '', age: '', gender: 'MALE', relationship: 'CHILD', customRelationship: '' });

  const [refreshing, setRefreshing] = useState(false);
  const [screenError, setScreenError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [savingFamily, setSavingFamily] = useState(false);

  const loadProfile = async () => {
    setRefreshing(true);
    setScreenError('');
    try {
      const patientProfile = await patientService.getProfile();
      
      let accessRequests = [];
      try {
        accessRequests = await patientService.getAccessRequests();
      } catch (e) {
        console.warn('Failed to load access requests:', e);
      }

      let patientAuditLogs = [];
      try {
        patientAuditLogs = await patientService.getAuditLogs();
      } catch (e) {
        console.warn('Failed to load audit logs:', e);
      }

      let groupsRes = { data: [] };
      try {
        groupsRes = await familyAPI.getMyGroups();
      } catch (e) {
        console.warn('Failed to load family groups:', e);
      }

      setProfile({
        fullName: patientProfile.fullName || '',
        phone: patientProfile.phone || '',
        bloodGroup: patientProfile.bloodGroup || '',
        address: patientProfile.address || '',
        emergencyContact: patientProfile.emergencyContact || ''
      });
      setRequests(accessRequests || []);
      setAuditLogs(patientAuditLogs || []);

      let groups = groupsRes.data?.data || groupsRes.data || [];
      let group = null;
      if (groups.length === 0) {
        const defaultGroupName = `${patientProfile.fullName || 'My'}'s Family`;
        const createRes = await familyAPI.createGroup(defaultGroupName);
        group = createRes.data?.data || createRes.data;
      } else {
        group = groups[0];
      }
      setActiveGroup(group);

      if (group) {
        const membersRes = await familyAPI.getMembers(group.id);
        setFamilyProfiles(membersRes.data?.data || membersRes.data || []);
      }
    } catch (error) {
      console.warn('loadProfile error:', error);
      setScreenError(getErrorMessage(error, 'Unable to load your profile details.'));
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const profileCompletionItems = useMemo(
    () => [profile.fullName, profile.phone, profile.bloodGroup, profile.address, profile.emergencyContact],
    [profile]
  );
  const profileCompletion = Math.round((profileCompletionItems.filter(Boolean).length / profileCompletionItems.length) * 100);

  const profileIssues = useMemo(() => {
    const issues = {};
    if (!profile.fullName.trim()) issues.fullName = 'Full name is required.';
    if (!profile.phone.trim()) issues.phone = 'Phone number is required.';
    if (!profile.emergencyContact.trim()) issues.emergencyContact = 'Emergency contact is recommended for safer care.';
    return issues;
  }, [profile.emergencyContact, profile.fullName, profile.phone]);

  const handleSaveProfile = async () => {
    if (profileIssues.fullName || profileIssues.phone) {
      Alert.alert('Missing details', 'Please complete your full name and phone number before saving.');
      return;
    }

    setSavingProfile(true);
    try {
      const updatedProfile = await patientService.updateProfile(profile);
      await updateUser({ fullName: updatedProfile.fullName });
      Alert.alert('Profile updated', 'Your patient profile has been saved.');
      await loadProfile();
    } catch (error) {
      Alert.alert('Update failed', getErrorMessage(error, 'Unable to save your profile.'));
    } finally {
      setSavingProfile(false);
    }
  };



  const handleSaveFamilyMember = async () => {
    if (!familyMember.patientCode.trim()) {
      Alert.alert('Missing Patient Code', 'Please enter a Patient Code (e.g. PAT12345).');
      return;
    }
    if (!activeGroup) {
      Alert.alert('System error', 'Family group has not been initialized. Please pull down to refresh.');
      return;
    }

    setSavingFamily(true);
    try {
      await familyAPI.addMember(activeGroup.id, {
        patientCode: familyMember.patientCode,
        relationship: familyMember.relationship,
        accessLevel: familyMember.accessLevel
      });
      Alert.alert('Family member linked', 'Dependent profile has been connected to your family group successfully!');
      
      const membersRes = await familyAPI.getMembers(activeGroup.id);
      setFamilyProfiles(membersRes.data?.data || membersRes.data || []);
      setFamilyMember(initialFamilyMember);
    } catch (error) {
      Alert.alert('Link failed', getErrorMessage(error, 'Unable to link this patient. Please verify the Patient ID/Code.'));
    } finally {
      setSavingFamily(false);
    }
  };

  const handleCreateDependent = async () => {
    if (!dependentForm.fullName.trim()) {
      Alert.alert('Missing Name', 'Please enter full name.');
      return;
    }
    if (!activeGroup) {
      Alert.alert('System error', 'Family group has not been initialized.');
      return;
    }

    setSavingFamily(true);
    try {
      const res = await patientService.createDependent({
        fullName: dependentForm.fullName,
        age: parseInt(dependentForm.age) || null,
        gender: dependentForm.gender
      });
      
      const patientCode = res.patientCode;
      
      await familyAPI.addMember(activeGroup.id, {
        patientCode: patientCode,
        relationship: dependentForm.relationship,
        accessLevel: 'FULL',
        customRelationship: dependentForm.relationship === 'OTHER' ? dependentForm.customRelationship : null
      });
      
      Alert.alert('Success', 'Dependent profile created and linked successfully!');
      
      const membersRes = await familyAPI.getMembers(activeGroup.id);
      setFamilyProfiles(membersRes.data?.data || membersRes.data || []);
      setDependentForm({ fullName: '', age: '', gender: 'MALE', relationship: 'CHILD', customRelationship: '' });
    } catch (error) {
      Alert.alert('Failed', getErrorMessage(error, 'Unable to create dependent profile.'));
    } finally {
      setSavingFamily(false);
    }
  };

  const handleDeleteFamilyMember = () => {
    Alert.alert(
      'Sensitive Action',
      'For identity verification and records safety, unlinking family members must be done through reception or by contacting hospital support.'
    );
  };

  const profilesList = useMemo(() => {
    if (!user) return [];
    const list = [
      {
        id: user.patientId,
        fullName: user.fullName,
        patientCode: user.patientCode,
        isPrimary: true,
        relationship: 'SELF'
      }
    ];
    familyProfiles.forEach((member) => {
      if (member.patient) {
        list.push({
          id: member.patient.id,
          fullName: member.patient.user?.fullName || 'Dependent',
          patientCode: member.patient.patientCode,
          isPrimary: false,
          relationship: member.relationship
        });
      }
    });
    return list;
  }, [user, familyProfiles]);

  return (
    <ScreenShell
      title="Profile"
      subtitle="Manage personal details, dependents, consent requests, and switch profiles to view dependents."
      refreshing={refreshing}
      onRefresh={loadProfile}
      rightAction={(
        <Pressable style={styles.logoutButton} onPress={logout}>
          <LogOut color={theme.colors.danger} size={16} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      )}
    >
      {screenError ? <StateView title="Profile unavailable" message={screenError} actionLabel="Try Again" onAction={loadProfile} /> : null}

      {/* Switch Profiles Carousel Header */}
      {profilesList.length > 1 ? (
        <View style={styles.switcherContainer}>
          <Text style={styles.switcherLabel}>SWITCH ACTIVE PROFILE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.switcherScroll}>
            {profilesList.map((p) => {
              const isActive = activePatient?.id === p.id;
              return (
                <Pressable
                  key={p.id}
                  style={[styles.profileBubble, isActive && styles.profileBubbleActive]}
                  onPress={() => {
                    switchActivePatient(p);
                    Alert.alert('Profile Switched', `Active profile is now set to ${p.fullName}.`);
                  }}
                >
                  <View style={[styles.bubbleIcon, isActive && styles.bubbleIconActive]}>
                    <UserRound color={isActive ? '#fff' : theme.colors.primary} size={16} />
                  </View>
                  <View>
                    <Text style={[styles.bubbleName, isActive && styles.bubbleNameActive]}>{p.fullName}</Text>
                    <Text style={[styles.bubbleRole, isActive && styles.bubbleRoleActive]}>
                      {p.isPrimary ? 'Primary Account' : p.relationship}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <AppCard style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <UserRound color={theme.colors.primary} size={20} />
        </View>
        <View style={styles.heroBody}>
          <Text style={styles.heroTitle}>{profile.fullName || 'Complete your patient profile'}</Text>
          <Text style={styles.patientIdText}>Patient ID: {user?.patientCode || 'Not Assigned'}</Text>
          <Text style={styles.patientEmailText}>{user?.email || 'No email provided'}</Text>
          <Text style={styles.heroText}>Keeping your contact, emergency, and blood group details current helps appointments, billing, and hospital access requests move faster.</Text>
        </View>
        <View style={styles.completionBadge}>
          <Text style={styles.completionBadgeText}>{profileCompletion}%</Text>
        </View>
      </AppCard>

      <View style={styles.inlineGrid}>
        <AppCard style={[styles.emergencyCard, styles.darkCard]}>
          <View style={styles.inlineHeader}>
            <HeartHandshake color={theme.colors.primary} size={18} />
            <Text style={styles.darkCardTitle}>Emergency profile</Text>
          </View>
          <Text style={styles.darkCardText}>Blood Group: {profile.bloodGroup || 'Not added'}</Text>
          <Text style={styles.darkCardText}>Emergency Contact: {profile.emergencyContact || 'Not added'}</Text>
          <Text style={styles.darkCardText}>Address: {profile.address || 'Not added'}</Text>
        </AppCard>

        <AppCard style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Profile completion</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${profileCompletion}%` }]} />
          </View>
          <Text style={styles.helperText}>{profileCompletion}% complete. Adding emergency details improves care coordination.</Text>
        </AppCard>
      </View>

      <Pressable style={styles.insuranceCard} onPress={() => navigation.navigate('Insurance')}>
        <View style={styles.insuranceIconBox}>
          <ShieldCheck color="#fff" size={22} />
        </View>
        <View style={styles.heroBody}>
          <Text style={styles.insuranceTitle}>Insurance wallet</Text>
          <Text style={styles.insuranceText}>View your card, details, and claim-related information in one place.</Text>
        </View>
      </Pressable>

      <View style={styles.quickLinksGrid}>
        <Pressable style={styles.quickLinkCard} onPress={() => navigation.navigate('Bills')}>
          <View style={[styles.quickLinkIcon, { backgroundColor: '#EFF8FF' }]}>
            <FileText color={theme.colors.info} size={20} />
          </View>
          <Text style={styles.quickLinkTitle}>Bills</Text>
        </Pressable>

        <Pressable style={styles.quickLinkCard} onPress={() => navigation.navigate('MedicalRecords')}>
          <View style={[styles.quickLinkIcon, { backgroundColor: '#EAF8F1' }]}>
            <UsersRound color={theme.colors.success} size={20} />
          </View>
          <Text style={styles.quickLinkTitle}>Records</Text>
        </Pressable>

        <Pressable style={styles.quickLinkCard} onPress={() => navigation.navigate('Consent')}>
          <View style={[styles.quickLinkIcon, { backgroundColor: '#FFF7ED' }]}>
            <ShieldCheck color="#F59E0B" size={20} />
          </View>
          <Text style={styles.quickLinkTitle}>Data Consent</Text>
        </Pressable>
      </View>

      <AppCard>
        <Text style={styles.sectionTitle}>My details</Text>
        <AppInput label="Full name" value={profile.fullName} onChangeText={(text) => setProfile((current) => ({ ...current, fullName: text }))} error={profileIssues.fullName} />
        <AppInput label="Phone" value={profile.phone} onChangeText={(text) => setProfile((current) => ({ ...current, phone: text }))} keyboardType="phone-pad" error={profileIssues.phone} />
        <AppInput label="Blood group" value={profile.bloodGroup} onChangeText={(text) => setProfile((current) => ({ ...current, bloodGroup: text }))} />
        <AppInput label="Emergency contact" value={profile.emergencyContact} onChangeText={(text) => setProfile((current) => ({ ...current, emergencyContact: text }))} keyboardType="phone-pad" error={profile.emergencyContact ? '' : profileIssues.emergencyContact} />
        <AppInput label="Address" value={profile.address} onChangeText={(text) => setProfile((current) => ({ ...current, address: text }))} multiline />
        <AppButton title="Save Profile" onPress={handleSaveProfile} loading={savingProfile} />
      </AppCard>

      <AppCard>
        <View style={styles.inlineHeader}>
          <UsersRound color={theme.colors.primary} size={18} />
          <Text style={styles.sectionTitle}>Family profiles</Text>
        </View>
        <Text style={styles.helperText}>Add dependents via their Patient ID (e.g. PAT12345) for booking and record sharing.</Text>
        
        <AppInput
          label="Family Member Patient ID"
          value={familyMember.patientCode}
          onChangeText={(text) => setFamilyMember((current) => ({ ...current, patientCode: text }))}
          placeholder="e.g. PAT12345"
        />

        <Text style={styles.selectLabel}>Relationship</Text>
        <View style={styles.selectorRow}>
          {['PARENT', 'CHILD', 'SPOUSE', 'SIBLING', 'OTHER'].map((r) => (
            <Pressable
              key={r}
              style={[styles.selectorBtn, familyMember.relationship === r && styles.selectorBtnActive]}
              onPress={() => setFamilyMember((current) => ({ ...current, relationship: r }))}
            >
              <Text style={[styles.selectorBtnText, familyMember.relationship === r && styles.selectorBtnTextActive]}>
                {r}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.selectLabel}>Access Level</Text>
        <View style={styles.selectorRow}>
          {['FULL', 'APPOINTMENT_ONLY', 'VIEW_ONLY'].map((a) => (
            <Pressable
              key={a}
              style={[styles.selectorBtn, familyMember.accessLevel === a && styles.selectorBtnActive]}
              onPress={() => setFamilyMember((current) => ({ ...current, accessLevel: a }))}
            >
              <Text style={[styles.selectorBtnText, familyMember.accessLevel === a && styles.selectorBtnTextActive]}>
                {a.replaceAll('_', ' ')}
              </Text>
            </Pressable>
          ))}
        </View>

        <AppButton title="Link Family Profile" onPress={handleSaveFamilyMember} loading={savingFamily} />

        <View style={{ height: 1, backgroundColor: '#E2E8F0', marginVertical: 20 }} />
        
        <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 8 }}>Create Dependent Profile</Text>
        <Text style={styles.helperText}>Use this if your child/dependent does not have an email or phone number.</Text>
        
        <AppInput
          label="Full Name"
          value={dependentForm.fullName}
          onChangeText={(text) => setDependentForm((current) => ({ ...current, fullName: text }))}
          placeholder="e.g. John Doe Jr."
        />
        
        <AppInput
          label="Age"
          value={dependentForm.age}
          onChangeText={(text) => setDependentForm((current) => ({ ...current, age: text }))}
          placeholder="e.g. 10"
          keyboardType="numeric"
        />

        <Text style={styles.selectLabel}>Gender</Text>
        <View style={styles.selectorRow}>
          {['MALE', 'FEMALE', 'OTHER'].map((g) => (
            <Pressable
              key={g}
              style={[styles.selectorBtn, dependentForm.gender === g && styles.selectorBtnActive]}
              onPress={() => setDependentForm((current) => ({ ...current, gender: g }))}
            >
              <Text style={[styles.selectorBtnText, dependentForm.gender === g && styles.selectorBtnTextActive]}>
                {g}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.selectLabel}>Relationship</Text>
        <View style={styles.selectorRow}>
          {['CHILD', 'PARENT', 'SPOUSE', 'OTHER'].map((r) => (
            <Pressable
              key={r}
              style={[styles.selectorBtn, dependentForm.relationship === r && styles.selectorBtnActive]}
              onPress={() => setDependentForm((current) => ({ ...current, relationship: r }))}
            >
              <Text style={[styles.selectorBtnText, dependentForm.relationship === r && styles.selectorBtnTextActive]}>
                {r}
              </Text>
            </Pressable>
          ))}
        </View>

        {dependentForm.relationship === 'OTHER' && (
          <AppInput
            label="Specify Relationship"
            value={dependentForm.customRelationship}
            onChangeText={(text) => setDependentForm((current) => ({ ...current, customRelationship: text }))}
            placeholder="e.g. Cousin"
          />
        )}

        <AppButton title="Create & Link Dependent" onPress={handleCreateDependent} loading={savingFamily} />

        <View style={{ height: 1, backgroundColor: '#E2E8F0', marginVertical: 20 }} />

        {familyProfiles.length > 0 ? familyProfiles.map((member) => (
          <View key={member.id} style={styles.familyMemberCard}>
            <View style={styles.heroBody}>
              <Text style={styles.requestTitle}>{member.patient?.user?.fullName || 'Family Member'}</Text>
              <Text style={styles.requestMeta}>
                {member.relationship} • {member.accessLevel} ACCESS
              </Text>
              <Text style={styles.requestMeta}>Patient ID: {member.patient?.patientCode || 'N/A'}</Text>
            </View>
            <Pressable style={styles.deleteChip} onPress={handleDeleteFamilyMember}>
              <Trash2 color={theme.colors.danger} size={14} />
            </Pressable>
          </View>
        )) : <Text style={styles.helperText}>No family profiles added yet.</Text>}
      </AppCard>



      <AppCard>
        <View style={styles.inlineHeader}>
          <FileText color={theme.colors.accent} size={18} />
          <Text style={styles.sectionTitle}>Request history</Text>
        </View>
        {requests.length > 0 ? requests.map((request) => (
          <View key={request.id} style={styles.listRow}>
            <View style={styles.heroBody}>
              <Text style={styles.requestTitle}>{request.requestedHospitalName}</Text>
              <Text style={styles.requestMeta}>{new Date(request.createdAt).toLocaleDateString()}</Text>
              <Text style={styles.requestMeta}>{request.purpose}</Text>
            </View>
            <Text style={[
              styles.requestStatus,
              request.status === 'APPROVED' ? styles.statusApproved : request.status === 'REJECTED' ? styles.statusRejected : styles.statusPending
            ]}>
              {request.status}
            </Text>
          </View>
        )) : <Text style={styles.helperText}>No access requests yet.</Text>}
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Recent activity</Text>
        {auditLogs.length > 0 ? auditLogs.slice(0, 5).map((log) => (
          <View key={log.id} style={styles.listRow}>
            <View style={styles.heroBody}>
              <Text style={styles.requestTitle}>{log.action.replaceAll('_', ' ')}</Text>
              <Text style={styles.requestMeta}>{log.details || log.targetType}</Text>
            </View>
            <Text style={styles.auditDate}>{new Date(log.createdAt).toLocaleDateString()}</Text>
          </View>
        )) : <Text style={styles.helperText}>Your profile, records, and billing activity will appear here.</Text>}
      </AppCard>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    alignItems: 'flex-start'
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroBody: {
    flex: 1
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  heroText: {
    marginTop: 8,
    color: theme.colors.textSecondary,
    lineHeight: 20
  },
  patientIdText: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.primary
  },
  patientEmailText: {
    marginTop: 2,
    fontSize: 13,
    color: theme.colors.textSecondary
  },
  completionBadge: {
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  completionBadgeText: {
    color: theme.colors.primaryDark,
    fontWeight: '800'
  },
  inlineGrid: {
    gap: 12
  },
  emergencyCard: {
    gap: 10
  },
  darkCard: {
    backgroundColor: '#EEF2FF',
    borderColor: 'rgba(99, 102, 241, 0.12)',
    borderWidth: 1
  },
  darkCardTitle: {
    color: theme.colors.textPrimary,
    fontSize: 17,
    fontWeight: '800'
  },
  darkCardText: {
    color: theme.colors.textSecondary,
    lineHeight: 20
  },
  progressCard: {
    gap: 10
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  helperText: {
    color: theme.colors.textSecondary,
    lineHeight: 20
  },
  progressTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#E8EEF5',
    borderRadius: theme.radius.pill,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary
  },
  insuranceCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: theme.radius.md,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.12)'
  },
  insuranceIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  insuranceTitle: {
    color: theme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '800'
  },
  insuranceText: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    lineHeight: 20
  },
  quickLinksGrid: {
    flexDirection: 'row',
    gap: 12
  },
  quickLinkCard: {
    flex: 1,
    borderRadius: theme.radius.md,
    padding: 16,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  quickLinkIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  quickLinkTitle: {
    color: theme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '800'
  },
  inlineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  familyMemberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  deleteChip: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FDECEC',
    alignItems: 'center',
    justifyContent: 'center'
  },
  requestTitle: {
    color: theme.colors.textPrimary,
    fontWeight: '800'
  },
  requestMeta: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18
  },
  listRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border
  },
  requestStatus: {
    fontSize: 12,
    fontWeight: '800'
  },
  statusApproved: { color: theme.colors.success },
  statusRejected: { color: theme.colors.danger },
  statusPending: { color: theme.colors.warning },
  auditDate: {
    color: theme.colors.textSecondary,
    fontSize: 12
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.radius.pill,
    backgroundColor: '#FDECEC'
  },
  logoutText: {
    color: theme.colors.danger,
    fontWeight: '800',
    fontSize: 13
  },
  switcherContainer: {
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: theme.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  switcherLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.5
  },
  switcherScroll: {
    gap: 10
  },
  profileBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  profileBubbleActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  bubbleIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center'
  },
  bubbleIconActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)'
  },
  bubbleName: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  bubbleNameActive: {
    color: '#fff'
  },
  bubbleRole: {
    fontSize: 10,
    color: theme.colors.textSecondary
  },
  bubbleRoleActive: {
    color: 'rgba(255, 255, 255, 0.8)'
  },
  selectLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginTop: 12,
    marginBottom: 6
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12
  },
  selectorBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: theme.radius.sm,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  selectorBtnActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  selectorBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  selectorBtnTextActive: {
    color: '#fff'
  }
});

export default ProfileScreen;
