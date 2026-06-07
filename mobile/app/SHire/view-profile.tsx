import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Card } from '../../components/ui/Card';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../../services/api';

interface UserProfile {
  fullName: string;
  email: string;
  emailStatus: string;
  role: string;
  createdAt: string;
  resume?: {
    url: string;
    parsedResume?: {
      contact?: {
        phone?: string;
        linkedin?: string;
        website?: string;
      };
      experience?: Array<{
        title: string;
        company: string;
        duration: string;
        location?: string;
      }>;
      education?: Array<{
        degree: string;
        institution: string;
        gpa?: string;
        year?: string;
        duration?: string;
      }>;
      skills?: {
        technicalSkills?: string[];
        softSkills?: string[];
      };
      projects?: Array<{
        name: string;
        description: string;
      }>;
    };
  };
}

export default function ViewProfileScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await apiService.getUserInformation();
      setProfile(data.user);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const calculateProfileCompletion = () => {
    if (!profile) return 0;
    let completed = 0;
    const total = 5;
    
    if (profile.fullName) completed++;
    if (profile.email) completed++;
    if (profile.resume?.url) completed++;
    if (profile.resume?.parsedResume?.experience?.length) completed++;
    if (profile.resume?.parsedResume?.education?.length) completed++;
    
    return Math.round((completed / total) * 100);
  };

  const handleDownloadResume = async () => {
    if (profile?.resume?.url) {
      try {
        await Linking.openURL(profile.resume.url);
      } catch (error) {
        Alert.alert('Error', 'Could not open resume');
      }
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Loading profile...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!profile) {
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.text }]}>
            Failed to load profile
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const parsedResume = profile.resume?.parsedResume;
  const allSkills = [
    ...(parsedResume?.skills?.technicalSkills || []),
    ...(parsedResume?.skills?.softSkills || [])
  ];
  const profileCompletion = calculateProfileCompletion();

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            My Profile
          </Text>
          <TouchableOpacity 
            onPress={() => router.push('/SHire/edit-profile')}
            style={styles.editButton}
          >
            <Ionicons name="create-outline" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Profile Overview Card */}
        <Card style={{ marginBottom: theme.spacing.md }}>
          <View style={styles.profileOverview}>
            {/* Large Avatar */}
            <View style={[styles.largeAvatar, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.largeAvatarText}>
                {profile.fullName?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>
            
            {/* Name and Title */}
            <Text style={[styles.profileNameLarge, { color: theme.colors.text, marginTop: theme.spacing.md }]}>
              {profile.fullName}
            </Text>
            <Text style={[styles.profileRoleLarge, { color: theme.colors.textSecondary }]}>
              {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
            </Text>
            
            {/* Verified Badge */}
            {profile.emailStatus === 'verified' && (
              <View style={[styles.verifiedBadgeLarge, { backgroundColor: theme.colors.success + '20', marginTop: theme.spacing.sm }]}>
                <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} />
                <Text style={[styles.verifiedTextLarge, { color: theme.colors.success }]}>
                  Verified Account
                </Text>
              </View>
            )}

            {/* Quick Stats */}
            <View style={[styles.quickStats, { marginTop: theme.spacing.lg }]}>
              <View style={styles.quickStatItem}>
                <Ionicons name="briefcase" size={20} color={theme.colors.primary} />
                <Text style={[styles.quickStatValue, { color: theme.colors.text }]}>
                  {parsedResume?.experience?.length || 0}
                </Text>
                <Text style={[styles.quickStatLabel, { color: theme.colors.textSecondary }]}>
                  Experience
                </Text>
              </View>
              
              <View style={[styles.quickStatDivider, { backgroundColor: theme.colors.border }]} />
              
              <View style={styles.quickStatItem}>
                <Ionicons name="school" size={20} color={theme.colors.primary} />
                <Text style={[styles.quickStatValue, { color: theme.colors.text }]}>
                  {parsedResume?.education?.length || 0}
                </Text>
                <Text style={[styles.quickStatLabel, { color: theme.colors.textSecondary }]}>
                  Education
                </Text>
              </View>
              
              <View style={[styles.quickStatDivider, { backgroundColor: theme.colors.border }]} />
              
              <View style={styles.quickStatItem}>
                <Ionicons name="bulb" size={20} color={theme.colors.primary} />
                <Text style={[styles.quickStatValue, { color: theme.colors.text }]}>
                  {allSkills.length}
                </Text>
                <Text style={[styles.quickStatLabel, { color: theme.colors.textSecondary }]}>
                  Skills
                </Text>
              </View>
            </View>

            {/* Profile Completion */}
            <View style={[styles.completionContainer, { marginTop: theme.spacing.lg }]}>
              <View style={styles.completionHeader}>
                <Text style={[styles.completionLabel, { color: theme.colors.textSecondary }]}>
                  Profile Completion
                </Text>
                <Text style={[styles.completionPercentage, { color: theme.colors.primary }]}>
                  {profileCompletion}%
                </Text>
              </View>
              <View style={[styles.progressBar, { backgroundColor: theme.colors.border }]}>
                <View
                  style={[
                    styles.progressFill,
                    { 
                      backgroundColor: theme.colors.primary,
                      width: `${profileCompletion}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </Card>

        {/* Personal Information */}
        <Card style={{ marginBottom: theme.spacing.md }}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person" size={24} color={theme.colors.primary} />
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Personal Information
            </Text>
          </View>
          <View style={styles.infoList}>
            <InfoItem
              label="Full Name"
              value={profile.fullName}
              theme={theme}
            />
            <InfoItem
              label="Email"
              value={profile.email}
              theme={theme}
            />
            <InfoItem
              label="Member Since"
              value={formatDate(profile.createdAt)}
              theme={theme}
            />
          </View>
        </Card>

        {/* Contact Details */}
        {parsedResume?.contact && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="call" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Contact Details
              </Text>
            </View>
            <View style={styles.infoList}>
              {parsedResume.contact.phone && (
                <InfoItem
                  label="Phone"
                  value={parsedResume.contact.phone}
                  theme={theme}
                />
              )}
              {parsedResume.contact.linkedin && (
                <InfoItem
                  label="LinkedIn"
                  value={parsedResume.contact.linkedin}
                  theme={theme}
                  isLink
                />
              )}
              {parsedResume.contact.website && (
                <InfoItem
                  label="Website"
                  value={parsedResume.contact.website}
                  theme={theme}
                  isLink
                />
              )}
            </View>
          </Card>
        )}

        {/* Resume */}
        {profile.resume?.url && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="document-text" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Resume
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.resumeButton, { backgroundColor: theme.colors.backgroundCard }]}
              onPress={handleDownloadResume}
            >
              <Ionicons name="download" size={20} color={theme.colors.primary} />
              <Text style={[styles.resumeButtonText, { color: theme.colors.text }]}>
                View/Download Resume
              </Text>
            </TouchableOpacity>
          </Card>
        )}

        {/* Experience */}
        {parsedResume?.experience && parsedResume.experience.length > 0 && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="briefcase" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Work Experience
              </Text>
            </View>
            {parsedResume.experience.map((exp, index) => (
              <View
                key={index}
                style={[
                  styles.experienceItem,
                  index !== parsedResume.experience!.length - 1 && styles.itemBorder,
                  { borderColor: theme.colors.border },
                ]}
              >
                <Text style={[styles.experienceTitle, { color: theme.colors.text }]}>
                  {exp.title}
                </Text>
                <Text style={[styles.experienceCompany, { color: theme.colors.primary }]}>
                  {exp.company}
                </Text>
                <View style={styles.experienceMeta}>
                  <Ionicons name="calendar-outline" size={14} color={theme.colors.textSecondary} />
                  <Text style={[styles.experienceMetaText, { color: theme.colors.textSecondary }]}>
                    {exp.duration}
                  </Text>
                </View>
                {exp.location && (
                  <View style={styles.experienceMeta}>
                    <Ionicons name="location-outline" size={14} color={theme.colors.textSecondary} />
                    <Text style={[styles.experienceMetaText, { color: theme.colors.textSecondary }]}>
                      {exp.location}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </Card>
        )}

        {/* Education */}
        {parsedResume?.education && parsedResume.education.length > 0 && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="school" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Education
              </Text>
            </View>
            {parsedResume.education.map((edu, index) => (
              <View
                key={index}
                style={[
                  styles.educationItem,
                  index !== parsedResume.education!.length - 1 && styles.itemBorder,
                  { borderColor: theme.colors.border },
                ]}
              >
                <Text style={[styles.educationDegree, { color: theme.colors.text }]}>
                  {edu.degree}
                </Text>
                <Text style={[styles.educationInstitution, { color: theme.colors.primary }]}>
                  {edu.institution}
                </Text>
                <Text style={[styles.educationYear, { color: theme.colors.textSecondary }]}>
                  {edu.duration || edu.year || edu.gpa}
                </Text>
              </View>
            ))}
          </Card>
        )}

        {/* Projects */}
        {parsedResume?.projects && parsedResume.projects.length > 0 && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="folder-open" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Projects
              </Text>
            </View>
            <View style={styles.resumeList}>
              {parsedResume.projects.map((project, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.resumeItem,
                    index !== parsedResume.projects!.length - 1 && { borderBottomColor: theme.colors.border, borderBottomWidth: 1 }
                  ]}
                >
                  <Text style={[styles.resumeItemTitle, { color: theme.colors.text }]}>
                    {project.name}
                  </Text>
                  <Text style={[styles.resumeItemDescription, { color: theme.colors.textSecondary }]}>
                    {project.description}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Skills */}
        {allSkills.length > 0 && (
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="bulb" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Skills
              </Text>
            </View>
            <View style={styles.skillsContainer}>
              {allSkills.map((skill, index) => (
                <View
                  key={index}
                  style={[styles.skillChip, { backgroundColor: theme.colors.backgroundCard }]}
                >
                  <Text style={[styles.skillText, { color: theme.colors.text }]}>
                    {skill}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

// Helper component for info items
const InfoItem = ({ label, value, theme, isLink = false }: any) => (
  <View style={styles.infoItem}>
    <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>
      {label}
    </Text>
    <Text 
      style={[
        styles.infoValue, 
        { color: isLink ? theme.colors.primary : theme.colors.text }
      ]}
      numberOfLines={2}
    >
      {value || 'N/A'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 8,
  },
  editButton: {
    padding: 8,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 14,
    marginBottom: 4,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  completionContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  completionLabel: {
    fontSize: 14,
  },
  completionPercentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
  },
  resumeButtonText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  experienceItem: {
    marginBottom: 16,
    paddingBottom: 16,
  },
  itemBorder: {
    borderBottomWidth: 1,
  },
  experienceTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  experienceCompany: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 8,
  },
  experienceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  experienceMetaText: {
    fontSize: 13,
    marginLeft: 6,
  },
  educationItem: {
    marginBottom: 16,
    paddingBottom: 16,
  },
  educationDegree: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  educationInstitution: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  educationYear: {
    fontSize: 13,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 13,
  },
  profileOverview: {
    alignItems: 'center',
  },
  largeAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  largeAvatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileNameLarge: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  profileRoleLarge: {
    fontSize: 16,
    marginTop: 4,
    textAlign: 'center',
  },
  verifiedBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  verifiedTextLarge: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  quickStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
  },
  quickStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  quickStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
  },
  quickStatLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  quickStatDivider: {
    width: 1,
    height: 40,
  },
  resumeList: {
    marginTop: 8,
  },
  resumeItem: {
    paddingVertical: 12,
  },
  resumeItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  resumeItemDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
});
