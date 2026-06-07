import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { apiService, CreateJobData } from '../../services/api';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function PostJobScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<CreateJobData>({
    jobTitle: '',
    companyName: '',
    location: '',
    jobDescription: '',
    jobRequirements: '',
    skills: [],
    salaryRange: '',
    employmentType: 'fullTime',
    benefits: {
      healthInsurance: false,
      paidTimeOff: false,
      remoteWork: false,
      stockOptions: false,
      retirement401k: false,
      gymMembership: false,
    },
  });

  const [skillInput, setSkillInput] = useState('');

  const updateField = (field: keyof CreateJobData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateBenefit = (benefit: string, value: boolean) => {
    setFormData((prev) => ({
      ...prev,
      benefits: {
        ...prev.benefits,
        [benefit]: value,
      },
    }));
  };

  const addSkill = () => {
    if (skillInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    if (!formData.jobTitle.trim()) {
      Alert.alert('Validation Error', 'Job title is required');
      return false;
    }
    if (!formData.companyName.trim()) {
      Alert.alert('Validation Error', 'Company name is required');
      return false;
    }
    if (!formData.location.trim()) {
      Alert.alert('Validation Error', 'Location is required');
      return false;
    }
    if (!formData.jobDescription.trim()) {
      Alert.alert('Validation Error', 'Job description is required');
      return false;
    }
    if (!formData.jobRequirements.trim()) {
      Alert.alert('Validation Error', 'Job requirements are required');
      return false;
    }
    if (formData.skills.length === 0) {
      Alert.alert('Validation Error', 'Please add at least one skill');
      return false;
    }
    return true;
  };

  const handlePublish = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      await apiService.createJob(formData);
      Alert.alert('Success!', 'Job posted successfully', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const employmentTypes = [
    { label: 'Full-time', value: 'fullTime' },
    { label: 'Part-time', value: 'partTime' },
    { label: 'Contract', value: 'contract' },
    { label: 'Internship', value: 'internship' },
  ];

  const benefitsList = [
    { key: 'healthInsurance', label: 'Health Insurance' },
    { key: 'paidTimeOff', label: 'Paid Time Off' },
    { key: 'remoteWork', label: 'Remote Work' },
    { key: 'stockOptions', label: 'Stock Options' },
    { key: 'retirement401k', label: '401(k) Retirement Plan' },
    { key: 'gymMembership', label: 'Gym Membership' },
  ];

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[
              styles.backButton,
              {
                backgroundColor: theme.colors.card,
                borderRadius: theme.borderRadius.md,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.text,
                fontSize: theme.typography.h2.fontSize,
              },
            ]}
          >
            Post a Job
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Job Title */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Job Title <Text style={{ color: '#ef4444' }}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  color: theme.colors.text,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
              placeholder="e.g. Senior React Developer"
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.jobTitle}
              onChangeText={(text) => updateField('jobTitle', text)}
            />
          </View>

          {/* Company Name */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Company Name <Text style={{ color: '#ef4444' }}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  color: theme.colors.text,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
              placeholder="e.g. Acme Inc"
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.companyName}
              onChangeText={(text) => updateField('companyName', text)}
            />
          </View>

          {/* Location */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Location <Text style={{ color: '#ef4444' }}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  color: theme.colors.text,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
              placeholder="e.g. San Francisco, CA / Remote"
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.location}
              onChangeText={(text) => updateField('location', text)}
            />
          </View>

          {/* Employment Type */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Employment Type <Text style={{ color: '#ef4444' }}>*</Text>
            </Text>
            <View style={styles.chipContainer}>
              {employmentTypes.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  onPress={() => updateField('employmentType', type.value)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        formData.employmentType === type.value
                          ? theme.colors.primary
                          : theme.colors.card,
                      borderRadius: theme.borderRadius.md,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color:
                          formData.employmentType === type.value
                            ? '#fff'
                            : theme.colors.text,
                      },
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Salary Range */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Salary Range
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  color: theme.colors.text,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
              placeholder="e.g. $80,000 - $120,000"
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.salaryRange}
              onChangeText={(text) => updateField('salaryRange', text)}
            />
          </View>

          {/* Skills */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Required Skills <Text style={{ color: '#ef4444' }}>*</Text>
            </Text>
            <View style={styles.skillInputContainer}>
              <TextInput
                style={[
                  styles.input,
                  {
                    flex: 1,
                    backgroundColor: theme.colors.card,
                    color: theme.colors.text,
                    borderRadius: theme.borderRadius.md,
                  },
                ]}
                placeholder="Add a skill"
                placeholderTextColor={theme.colors.textSecondary}
                value={skillInput}
                onChangeText={setSkillInput}
                onSubmitEditing={addSkill}
              />
              <TouchableOpacity
                onPress={addSkill}
                style={[
                  styles.addButton,
                  {
                    backgroundColor: theme.colors.primary,
                    borderRadius: theme.borderRadius.md,
                  },
                ]}
              >
                <Ionicons name="add" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <View style={styles.skillsList}>
              {formData.skills.map((skill, index) => (
                <View
                  key={index}
                  style={[
                    styles.skillBadge,
                    {
                      backgroundColor: theme.colors.primary + '20',
                      borderRadius: theme.borderRadius.md,
                    },
                  ]}
                >
                  <Text
                    style={[styles.skillText, { color: theme.colors.primary }]}
                  >
                    {skill}
                  </Text>
                  <TouchableOpacity onPress={() => removeSkill(index)}>
                    <Ionicons
                      name="close-circle"
                      size={18}
                      color={theme.colors.primary}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>

          {/* Job Description */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Job Description <Text style={{ color: '#ef4444' }}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: theme.colors.card,
                  color: theme.colors.text,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
              placeholder="Describe the role, responsibilities, and what makes this opportunity great..."
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.jobDescription}
              onChangeText={(text) => updateField('jobDescription', text)}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          {/* Job Requirements */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Job Requirements <Text style={{ color: '#ef4444' }}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: theme.colors.card,
                  color: theme.colors.text,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
              placeholder="List the qualifications, experience, and skills required..."
              placeholderTextColor={theme.colors.textSecondary}
              value={formData.jobRequirements}
              onChangeText={(text) => updateField('jobRequirements', text)}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          {/* Benefits */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Benefits
            </Text>
            {benefitsList.map((benefit) => (
              <View key={benefit.key} style={styles.benefitRow}>
                <Text style={[styles.benefitLabel, { color: theme.colors.text }]}>
                  {benefit.label}
                </Text>
                <Switch
                  value={formData.benefits?.[benefit.key as keyof typeof formData.benefits] || false}
                  onValueChange={(value) => updateBenefit(benefit.key, value)}
                  trackColor={{
                    false: theme.colors.textSecondary + '40',
                    true: theme.colors.primary,
                  }}
                  thumbColor="#fff"
                />
              </View>
            ))}
          </View>
        </View>

        {/* Publish Button */}
        <TouchableOpacity
          onPress={handlePublish}
          disabled={loading}
          style={[
            styles.publishButton,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: theme.borderRadius.md,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.publishButtonText}>Publish Job</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontWeight: '700',
    flex: 1,
  },
  form: {
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    minHeight: 120,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipText: {
    fontSize: 15,
    fontWeight: '600',
  },
  skillInputContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  addButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  skillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  skillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  benefitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  benefitLabel: {
    fontSize: 15,
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    marginBottom: 20,
  },
  publishButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
