import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../components/ui/ScreenContainer';
import { Card } from '../components/ui/Card';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { apiService, Job, Application } from '../services/api';

export default function CandidateHomeScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasResume, setHasResume] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [showStats, setShowStats] = useState(false);

  const firstName = user?.fullName?.split(' ')[0] || 'User';

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    await Promise.all([
      fetchRecommendedJobs(),
      fetchApplications(),
      fetchProfileData(),
    ]);
    setRefreshing(false);
  };

  const fetchRecommendedJobs = async () => {
    try {
      setLoadingJobs(true);
      const jobs = await apiService.getJobs();
      setRecommendedJobs(jobs);
      setHasResume(true);
    } catch (error: any) {
      console.log('Recommendation error:', error.message);
      if (error.message?.includes('resume')) {
        setHasResume(false);
      }
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoadingStats(true);
      const apps = await apiService.getUserApplications();
      setApplications(apps);
    } catch (error) {
      console.log('Failed to fetch applications:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchProfileData = async () => {
    try {
      const data = await apiService.getUserInformation();
      setProfileData(data.user);
    } catch (error) {
      console.log('Failed to fetch profile:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAllData();
  };

  const calculateProfileCompletion = () => {
    if (!profileData) return 0;
    let completed = 0;
    const total = 5;
    
    if (profileData.fullName) completed++;
    if (profileData.email) completed++;
    if (profileData.resume?.url) completed++;
    if (profileData.resume?.parsedResume?.experience?.length) completed++;
    if (profileData.resume?.parsedResume?.education?.length) completed++;
    
    return Math.round((completed / total) * 100);
  };

  const getApplicationStats = () => {
    const stats = {
      total: applications.length,
      pending: applications.filter(a => a.status === 'pending' || a.status === 'reviewing').length,
      interview: applications.filter(a => a.status === 'interview').length,
      accepted: applications.filter(a => a.status === 'accepted').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
    };
    return stats;
  };

  const handleJobPress = async (job: Job) => {
    try {
      // Track interaction with AI
      await apiService.recordInteraction(job._id);
      // Navigate to job details
      router.push(`/SHire/job-details/${job._id}`);
    } catch (error) {
      console.log('Interaction tracking failed:', error);
      // Still navigate even if tracking fails
      router.push(`/SHire/job-details/${job._id}`);
    }
  };

  const mockJobs = [
    { id: '1', title: 'Full Stack Developer', company: 'Acme Inc', location: 'Remote' },
    { id: '2', title: 'React Native Dev', company: 'AppCo', location: 'NYC' },
    { id: '3', title: 'UI/UX Designer', company: 'DesignCo', location: 'LA' },
    { id: '4', title: 'Backend Engineer', company: 'TechCorp', location: 'SF' },
    { id: '5', title: 'DevOps Engineer', company: 'CloudTech', location: 'Remote' },
    { id: '6', title: 'Data Scientist', company: 'DataLab', location: 'Boston' },
    { id: '7', title: 'Product Manager', company: 'StartupXYZ', location: 'Austin' },
    { id: '8', title: 'QA Engineer', company: 'TestCo', location: 'Seattle' },
  ];

  const stats = getApplicationStats();
  const profileCompletion = calculateProfileCompletion();

  return (
    <ScreenContainer scrollable>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={[styles.header, { marginBottom: theme.spacing.md, marginTop: theme.spacing.xl }]}>
          <View>
            <Text
              style={{
                fontSize: theme.typography.h2.fontSize,
                fontWeight: theme.typography.h2.fontWeight,
                color: theme.colors.text,
              }}
            >
              Welcome Back
            </Text>
            <Text
              style={{
                fontSize: theme.typography.h3.fontSize,
                fontWeight: '600',
                color: theme.colors.primary,
                marginTop: theme.spacing.xs,
              }}
            >
              {firstName}
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={() => router.push('/SHire/view-profile')}
            style={{
              backgroundColor: theme.colors.backgroundCard,
              borderRadius: theme.borderRadius.full,
              padding: theme.spacing.sm,
            }}
          >
            <Ionicons name="person" size={20} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        {/* Statistics Cards */}
        {!loadingStats && (
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <TouchableOpacity 
              onPress={() => setShowStats(!showStats)}
              style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>
                Statistics
              </Text>
              <Ionicons 
                name={showStats ? "chevron-up" : "chevron-down"} 
                size={24} 
                color={theme.colors.text} 
              />
            </TouchableOpacity>
            
            {/* Application Stats Grid */}
            {showStats && (
              <View style={[styles.statsGrid, { marginTop: theme.spacing.md }]}>
                <View style={styles.statItem}>
                  <View style={[styles.statIcon, { backgroundColor: '#3B82F6' + '20' }]}>
                    <Ionicons name="document-text" size={20} color="#3B82F6" />
                  </View>
                  <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.total}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Total</Text>
                </View>
                
                <View style={styles.statItem}>
                  <View style={[styles.statIcon, { backgroundColor: '#F59E0B' + '20' }]}>
                    <Ionicons name="time" size={20} color="#F59E0B" />
                  </View>
                  <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.pending}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Pending</Text>
                </View>
                
                <View style={styles.statItem}>
                  <View style={[styles.statIcon, { backgroundColor: '#8B5CF6' + '20' }]}>
                    <Ionicons name="videocam" size={20} color="#8B5CF6" />
                  </View>
                  <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.interview}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Interview</Text>
                </View>
                
                <View style={styles.statItem}>
                  <View style={[styles.statIcon, { backgroundColor: '#10B981' + '20' }]}>
                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  </View>
                  <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.accepted}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Accepted</Text>
                </View>
              </View>
            )}
          </Card>
        )}

        {/* Quick Actions - Large Cards */}
        <View style={{ marginBottom: theme.spacing.xl }}>
          {/* First Row */}
          <View style={[styles.quickActions, { marginBottom: theme.spacing.md }]}>
            <TouchableOpacity
              style={{
                backgroundColor: '#3B82F6',
                borderRadius: theme.borderRadius.lg,
                padding: theme.spacing.xl,
                flex: 1,
                marginRight: theme.spacing.sm,
                minHeight: 140,
                justifyContent: 'space-between',
              }}
              onPress={() => router.push('/SHire/applications')}
            >
              <View style={{ alignItems: 'flex-start' }}>
                <Ionicons name="document-text" size={32} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginTop: 8 }}>My Applications</Text>
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 12, opacity: 0.9 }}>Track your progress</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                backgroundColor: '#10B981',
                borderRadius: theme.borderRadius.lg,
                padding: theme.spacing.xl,
                flex: 1,
                marginLeft: theme.spacing.sm,
                minHeight: 140,
                justifyContent: 'space-between',
              }}
              onPress={() => router.push('/SHire/applications')}
            >
              <View style={{ alignItems: 'flex-start' }}>
                <Ionicons name="school" size={32} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginTop: 8 }}>Job Assessment</Text>
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 12, opacity: 0.9 }}>Pending exams</Text>
            </TouchableOpacity>
          </View>
          
          {/* Second Row */}
          <View style={[styles.quickActions, { marginBottom: theme.spacing.md }]}>
            <TouchableOpacity
              style={{
                backgroundColor: '#EC4899',
                borderRadius: theme.borderRadius.lg,
                padding: theme.spacing.xl,
                flex: 1,
                marginRight: theme.spacing.sm,
                minHeight: 120,
                justifyContent: 'space-between',
              }}
              onPress={() => alert('Interviews - Coming Soon')}
            >
              <View style={{ alignItems: 'flex-start' }}>
                <Ionicons name="videocam" size={32} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginTop: 8 }}>Interviews</Text>
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 12, opacity: 0.9 }}>Schedule & manage</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                backgroundColor: '#8B5CF6',
                borderRadius: theme.borderRadius.lg,
                padding: theme.spacing.xl,
                flex: 1,
                marginLeft: theme.spacing.sm,
                minHeight: 120,
                justifyContent: 'space-between',
              }}
              onPress={() => router.push('/SHire/quizzes')}
            >
              <View style={{ alignItems: 'flex-start' }}>
                <Ionicons name="create" size={32} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginTop: 8 }}>Quizzes</Text>
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 12, opacity: 0.9 }}>Test your skills</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Jobs Section - Horizontal Scrollable */}
        <View style={{ marginBottom: theme.spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.md }}>
            <Text
              style={{
                fontSize: theme.typography.h3.fontSize,
                fontWeight: theme.typography.h3.fontWeight,
                color: theme.colors.text,
              }}
            >
              Recommended Jobs
            </Text>
            <TouchableOpacity onPress={() => router.push('/SHire/jobs')}>
              <Text style={{ color: theme.colors.primary, fontSize: 14, fontWeight: '600' }}>
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {loadingJobs ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={{ color: theme.colors.textSecondary, marginTop: 12, fontSize: 14 }}>
                Loading recommendations...
              </Text>
            </View>
          ) : !hasResume ? (
            <TouchableOpacity 
              onPress={() => router.push('/SHire/profile')}
              style={{
                backgroundColor: theme.colors.backgroundCard,
                borderRadius: theme.borderRadius.lg,
                padding: theme.spacing.lg,
                borderWidth: 2,
                borderColor: theme.colors.border,
                borderStyle: 'dashed',
                alignItems: 'center',
              }}
            >
              <Ionicons name="document-outline" size={48} color={theme.colors.textMuted} />
              <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '600', marginTop: 12 }}>
                Upload Your CV
              </Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 8 }}>
                Get personalized job recommendations by uploading your resume
              </Text>
            </TouchableOpacity>
          ) : recommendedJobs.length === 0 ? (
            <View style={{
              backgroundColor: theme.colors.backgroundCard,
              borderRadius: theme.borderRadius.lg,
              padding: theme.spacing.lg,
              alignItems: 'center',
            }}>
              <Ionicons name="briefcase-outline" size={48} color={theme.colors.textMuted} />
              <Text style={{ color: theme.colors.textSecondary, fontSize: 14, marginTop: 12 }}>
                No recommendations available yet
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 16 }}
            >
              {recommendedJobs.map((job) => (
                <TouchableOpacity
                  key={job._id}
                  onPress={() => handleJobPress(job)}
                  style={{
                    width: 280,
                    backgroundColor: theme.colors.backgroundCard,
                    borderRadius: theme.borderRadius.lg,
                    padding: theme.spacing.md,
                    ...theme.shadows.card,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: '600',
                          color: theme.colors.text,
                          marginBottom: 4,
                        }}
                        numberOfLines={1}
                      >
                        {job.jobTitle}
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          color: theme.colors.textSecondary,
                        }}
                        numberOfLines={1}
                      >
                        {job.companyName}
                      </Text>
                    </View>
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        backgroundColor: theme.colors.primary + '20',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="briefcase" size={20} color={theme.colors.primary} />
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <Ionicons name="location-outline" size={14} color={theme.colors.textMuted} />
                    <Text style={{ fontSize: 12, color: theme.colors.textMuted, marginLeft: 4 }}>
                      {job.location}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {job.skills.slice(0, 3).map((skill, index) => (
                      <View
                        key={index}
                        style={{
                          backgroundColor: theme.colors.primary + '15',
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 6,
                        }}
                      >
                        <Text style={{ fontSize: 11, color: theme.colors.primary, fontWeight: '500' }}>
                          {skill}
                        </Text>
                      </View>
                    ))}
                    {job.skills.length > 3 && (
                      <View
                        style={{
                          backgroundColor: theme.colors.backgroundTertiary,
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 6,
                        }}
                      >
                        <Text style={{ fontSize: 11, color: theme.colors.textMuted, fontWeight: '500' }}>
                          +{job.skills.length - 3}
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Empty Placeholder Section */}
        <View
          style={{
            minHeight: 200,
            backgroundColor: theme.colors.backgroundCard,
            borderRadius: theme.borderRadius.lg,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: theme.spacing.xl,
          }}
        >
          <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
            Content placeholder
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  quickActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 12,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  profileCompletion: {},
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  completionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  completionPercent: {
    fontSize: 16,
    fontWeight: 'bold',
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
  completeProfileText: {
    fontSize: 12,
    marginTop: 8,
    fontWeight: '500',
  },
});
