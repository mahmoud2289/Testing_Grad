import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Card } from '../../components/ui/Card';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { ThemeMode } from '../../theme/theme';
import { apiService } from '../../services/api';

export default function ProfileScreen() {
  const { theme, themeMode, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const isCandidate = user?.role === 'candidate';
  const isEmployer = user?.role === 'employer';

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const data = await apiService.getUserInformation();
      setProfileData(data.user);
    } catch (error) {
      console.log('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            console.log('Logging out...');
            await logout();
            console.log('Logout successful, navigating to login...');
            router.replace('/(auth)/login');
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ]);
  };

  const themeOptions = [
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
  ];

  const experienceCount = profileData?.resume?.parsedResume?.experience?.length || 0;
  const hasCV = !!profileData?.resume?.url;

  const allMenuItems = [
    {
      icon: 'create-outline',
      title: 'Edit Profile',
      subtitle: 'Update your name, email, and CV',
      onPress: () => router.push('/SHire/edit-profile'),
    },
    {
      icon: 'settings-outline',
      title: 'Settings',
      subtitle: 'App preferences and account',
      onPress: () => router.push('/SHire/settings' as any),
    },
    {
      icon: 'briefcase-outline',
      title: isEmployer ? 'My Jobs' : 'My Applications',
      subtitle: isEmployer ? 'Manage your job posts' : 'Track your applications',
      onPress: () => router.push(isEmployer ? '/SHire/jobs' as any : '/SHire/applications' as any),
    },
  ];

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* User Profile Card */}
        <Card variant="elevated" style={{ marginBottom: 20 }}>
          <View style={styles.profileHeader}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: theme.colors.primary + '20',
                },
              ]}
            >
              <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
                {user?.fullName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text
                style={[
                  styles.userName,
                  {
                    color: theme.colors.text,
                    fontSize: theme.typography.h3.fontSize,
                  },
                ]}
              >
                {user?.fullName}
              </Text>
              <Text
                style={[
                  styles.userEmail,
                  {
                    color: theme.colors.textSecondary,
                    fontSize: theme.typography.body.fontSize,
                  },
                ]}
              >
                {user?.email}
              </Text>
            </View>
          </View>
        </Card>

        {/* Profile Completeness Card */}
        <Card variant="elevated" style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontSize: theme.typography.bodyLarge.fontSize,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: 12,
            }}
          >
            Profile Completeness
          </Text>
          
          <View
            style={[
              styles.progressBar,
              {
                backgroundColor: theme.colors.border,
                borderRadius: theme.borderRadius.full,
                marginBottom: 8,
              },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: '65%',
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.borderRadius.full,
                },
              ]}
            />
          </View>
          
          <View style={styles.progressInfo}>
            <Text
              style={{
                fontSize: theme.typography.caption.fontSize,
                color: theme.colors.textSecondary,
              }}
            >
              65% complete
            </Text>
            <TouchableOpacity onPress={() => Alert.alert('Complete Profile', 'Feature coming soon')}>
              <Text
                style={{
                  fontSize: theme.typography.caption.fontSize,
                  color: theme.colors.primary,
                  fontWeight: '600',
                }}
              >
                Complete profile
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* View Profile Card - Glassy */}
        <TouchableOpacity
          onPress={() => router.push('/SHire/view-profile')}
          activeOpacity={0.7}
        >
          <Card
            variant="elevated"
            style={styles.profilePreviewCard}
          >
            <View style={styles.profilePreviewContent}>
              <View style={[styles.profilePreviewIcon, { backgroundColor: theme.colors.primary + '15' }]}>
                <Ionicons name="person" size={24} color={theme.colors.primary} />
              </View>
              <View style={styles.profilePreviewInfo}>
                <Text style={[styles.profilePreviewTitle, { color: theme.colors.text }]}>
                  View Full Profile
                </Text>
                <View style={styles.profilePreviewDetails}>
                  {loading ? (
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                  ) : (
                    <>
                      <View style={styles.profilePreviewDetail}>
                        <Ionicons name="briefcase-outline" size={14} color={theme.colors.textSecondary} />
                        <Text style={[styles.profilePreviewDetailText, { color: theme.colors.textSecondary }]}>
                          {experienceCount} {experienceCount === 1 ? 'Experience' : 'Experiences'}
                        </Text>
                      </View>
                      <View style={styles.profilePreviewDetail}>
                        <Ionicons name="document-text-outline" size={14} color={theme.colors.textSecondary} />
                        <Text style={[styles.profilePreviewDetailText, { color: theme.colors.textSecondary }]}>
                          CV {hasCV ? 'Uploaded' : 'Not uploaded'}
                        </Text>
                      </View>
                    </>
                  )}
                </View>
              </View>
              <View style={[styles.chevronContainer, { backgroundColor: theme.colors.primary + '10' }]}>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.primary} />
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {allMenuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <Card
                variant="elevated"
                style={styles.profilePreviewCard}
              >
                <View style={styles.profilePreviewContent}>
                  <View
                    style={[
                      styles.profilePreviewIcon,
                      {
                        backgroundColor: theme.colors.primary + '15',
                      },
                    ]}
                  >
                    <Ionicons name={item.icon as any} size={24} color={theme.colors.primary} />
                  </View>
                  <View style={styles.profilePreviewInfo}>
                    <Text
                      style={[
                        styles.profilePreviewTitle,
                        {
                          color: theme.colors.text,
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.profilePreviewDetailText,
                        {
                          color: theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  </View>
                  <View style={[styles.chevronContainer, { backgroundColor: theme.colors.primary + '10' }]}>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={theme.colors.primary}
                    />
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[
            styles.logoutButton,
            {
              backgroundColor: '#ef444420',
              borderRadius: theme.borderRadius.md,
            },
          ]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={[styles.logoutText, { color: '#ef4444' }]}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  userName: {
    fontWeight: '700',
    marginBottom: 4,
  },
  userEmail: {
    marginBottom: 8,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  roleText: {
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 8,
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    flex: 1,
    marginLeft: 12,
  },
  menuTitle: {
    fontWeight: '600',
    marginBottom: 2,
  },
  menuSubtitle: {},
  themeSection: {
    gap: 12,
  },
  themeLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  themeLabel: {
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
    marginTop: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
  },
  profilePreviewCard: {
    marginBottom: 20,
  },
  profilePreviewContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profilePreviewIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePreviewInfo: {
    flex: 1,
    marginLeft: 12,
  },
  profilePreviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  profilePreviewDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  profilePreviewDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profilePreviewDetailText: {
    fontSize: 12,
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
