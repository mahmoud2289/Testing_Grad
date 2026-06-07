import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { apiService, Job } from '../../services/api';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function JobsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'all' | 'recommended'>('all');

  const isEmployer = user?.role === 'employer';

  useEffect(() => {
    fetchJobs();
    if (!isEmployer) {
      fetchRecommendedJobs();
    }
  }, []);

  useEffect(() => {
    filterJobs();
  }, [searchQuery, selectedType, jobs, activeTab, recommendedJobs]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const fetchedJobs = isEmployer
        ? await apiService.getUserJobs()
        : await apiService.getJobs();
      setJobs(fetchedJobs);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchRecommendedJobs = async () => {
    try {
      const recommended = await apiService.getRecommendedJobs();
      setRecommendedJobs(recommended);
    } catch (error: any) {
      console.log('Failed to fetch recommendations:', error.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJobs();
    if (!isEmployer) {
      await fetchRecommendedJobs();
    }
  };

  const filterJobs = () => {
    // Determine source array based on active tab and role
    let filtered = activeTab === 'recommended' && !isEmployer ? recommendedJobs : jobs;

    const query = searchQuery.toLowerCase();
    
    filtered = filtered.filter((job) => {
      // Search logic
      const matchesSearch = 
        job.jobTitle.toLowerCase().includes(query) ||
        job.companyName.toLowerCase().includes(query) ||
        job.skills.some(skill => skill.toLowerCase().includes(query));
      
      // Filter Logic
      const matchesType = selectedType === 'all' || job.employmentType === selectedType;

      return matchesSearch && matchesType;
    });

    setFilteredJobs(filtered);
  };

  const handleJobPress = async (job: Job) => {
    try {
      if (!isEmployer && activeTab === 'recommended') {
        await apiService.recordInteraction(job._id);
      }
      router.push(`/SHire/job-details/${job._id}`);
    } catch (error) {
       router.push(`/SHire/job-details/${job._id}`);
    }
  };

  const employmentTypes = [
    { id: 'all', label: 'All Jobs' },
    { id: 'fullTime', label: 'Full Time' },
    { id: 'partTime', label: 'Part Time' },
    { id: 'contract', label: 'Contract' },
    { id: 'freelance', label: 'Freelance' },
  ];

  const renderJobCard = (job: Job) => {
      return (
        <TouchableOpacity
          key={job._id}
          onPress={() => handleJobPress(job)}
          style={{ marginBottom: 16 }}
        >
          <Card style={styles.jobCard}>
            <View style={styles.jobHeader}>
              <View style={[styles.companyIcon, { backgroundColor: theme.colors.primary + '15' }]}>
                <Text style={[styles.companyInitial, { color: theme.colors.primary }]}>
                  {job.companyName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.jobInfo}>
                <Text style={[styles.jobTitle, { color: theme.colors.text }]}>
                  {job.jobTitle}
                </Text>
                <Text style={[styles.companyName, { color: theme.colors.textSecondary }]}>
                  {job.companyName}
                </Text>
              </View>
              <View style={styles.bookmarkButton}>
                <Ionicons name="bookmark-outline" size={24} color={theme.colors.textMuted} />
              </View>
            </View>
  
            <View style={styles.jobDetails}>
              <View style={styles.detailItem}>
                <Ionicons name="location-outline" size={16} color={theme.colors.textMuted} />
                <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
                  {job.location}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="cash-outline" size={16} color={theme.colors.textMuted} />
                <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
                  {job.salaryRange}
                </Text>
              </View>
            </View>
  
            <View style={styles.badgesContainer}>
              <View style={[styles.badge, { backgroundColor: theme.colors.primary + '10' }]}>
                <Text style={[styles.badgeText, { color: theme.colors.primary }]}>
                  {job.employmentType}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: theme.colors.secondary + '10' }]}>
                <Text style={[styles.badgeText, { color: theme.colors.secondary }]}>
                  {job.experience}
                </Text>
              </View>
            </View>
  
            {job.skills && job.skills.length > 0 && (
              <View style={styles.skillsContainer}>
                {job.skills.slice(0, 3).map((skill, index) => (
                  <View
                    key={index}
                    style={[
                      styles.skillChip,
                      { backgroundColor: theme.colors.backgroundTertiary },
                    ]}
                  >
                    <Text style={[styles.skillText, { color: theme.colors.textSecondary }]}>
                      {skill}
                    </Text>
                  </View>
                ))}
                {job.skills.length > 3 && (
                  <Text style={[styles.moreSkills, { color: theme.colors.textMuted }]}>
                    +{job.skills.length - 3}
                  </Text>
                )}
              </View>
            )}
  
            <Text style={[styles.postedDate, { color: theme.colors.textMuted }]}>
              Posted just now
            </Text>
          </Card>
        </TouchableOpacity>
      );
    };

  return (
    <ScreenContainer>
      <View style={[styles.header, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {isEmployer ? 'My Job Postings' : 'Jobs'}
        </Text>
        
        {/* Toggle Tabs - visible for candidates */}
        {!isEmployer && (
          <View style={[styles.tabContainer, { backgroundColor: theme.colors.primary + '10' }]}>
            <TouchableOpacity 
              style={[
                styles.tabButton, 
                activeTab === 'all' && { backgroundColor: theme.colors.backgroundCard, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 2, elevation: 1 }
              ]} 
              onPress={() => setActiveTab('all')}
            >
              <Text style={[
                styles.tabText, 
                { color: activeTab === 'all' ? theme.colors.primary : theme.colors.textSecondary }
              ]}>All Jobs</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.tabButton, 
                activeTab === 'recommended' && { backgroundColor: theme.colors.backgroundCard, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 2, elevation: 1 }
              ]} 
              onPress={() => setActiveTab('recommended')}
            >
              <Text style={[
                styles.tabText, 
                { color: activeTab === 'recommended' ? theme.colors.primary : theme.colors.textSecondary }
              ]}>For You</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={[styles.searchSection, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.searchBar, { backgroundColor: theme.colors.backgroundCard }]}>
          <Ionicons name="search-outline" size={20} color={theme.colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Search jobs, companies, skills..."
            placeholderTextColor={theme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.filtersContainer}
          contentContainerStyle={{ paddingRight: 16 }}
        >
          {employmentTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.filterChip,
                selectedType === type.id
                  ? { backgroundColor: theme.colors.primary }
                  : { backgroundColor: theme.colors.backgroundCard, borderWidth: 1, borderColor: theme.colors.border },
              ]}
              onPress={() => setSelectedType(type.id)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: selectedType === type.id ? '#FFFFFF' : theme.colors.text },
                ]}
              >
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.resultsHeader}>
          <Text style={[styles.resultCount, { color: theme.colors.textSecondary }]}>
            {filteredJobs.length} {filteredJobs.length === 1 ? 'Job' : 'Jobs'} Found
            {activeTab === 'recommended' && !isEmployer ? ' (Recommended)' : ''}
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
        ) : filteredJobs.length > 0 ? (
          filteredJobs.map(renderJobCard)
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="search" size={64} color={theme.colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              No jobs found
            </Text>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              Try adjusting your search or filters to find what you're looking for
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  filtersContainer: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  jobCard: {
    padding: 16,
  },
  jobHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  companyIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  companyInitial: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  jobInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
  },
  bookmarkButton: {
    padding: 4,
  },
  jobDetails: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    fontSize: 13,
    marginLeft: 4,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  skillsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  skillChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 6,
  },
  skillText: {
    fontSize: 11,
    fontWeight: '500',
  },
  moreSkills: {
    fontSize: 11,
  },
  postedDate: {
    fontSize: 12,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
