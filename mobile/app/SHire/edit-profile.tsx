import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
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
import { apiService } from '../../services/api';
import { ResumeUpload } from '../../components/ResumeUpload';

interface Education {
  degree: string;
  institution: string;
  year: string;
}

interface Experience {
  title: string;
  company: string;
  duration: string;
}

interface Project {
  name: string;
  description: string;
}

export default function EditProfileScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Basic Info
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');

  // Candidate specific
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [resumeUrl, setResumeUrl] = useState<string>('');

  // Employer specific
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [companySize, setCompanySize] = useState('');

  const isCandidate = user?.role === 'candidate';
  const isEmployer = user?.role === 'employer';

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const data = await apiService.getUserInformation();
      
      // Load resume data if available
      if (data.user && data.user.resume) {
        setResumeUrl(data.user.resume.url);
        
        // Pre-populate skills from parsed resume if available
        if (data.user.resume.parsedResume?.skills) {
          const allSkills = [
            ...(data.user.resume.parsedResume.skills.technicalSkills || []),
            ...(data.user.resume.parsedResume.skills.softSkills || [])
          ];
          if (allSkills.length > 0) {
            setSkills(allSkills);
          }
        }
        
        // Pre-populate education from parsed resume if available
        if (data.user.resume.parsedResume?.education && data.user.resume.parsedResume.education.length > 0) {
          const educationData = data.user.resume.parsedResume.education.map((edu: any) => ({
            degree: edu.degree || '',
            institution: edu.institution || '',
            year: edu.gpa || ''
          }));
          setEducation(educationData);
        }
        
        // Pre-populate experience from parsed resume if available
        if (data.user.resume.parsedResume?.experience && data.user.resume.parsedResume.experience.length > 0) {
          const experienceData = data.user.resume.parsedResume.experience.map((exp: any) => ({
            title: exp.title || '',
            company: '',
            duration: exp.responsibilities?.join(', ') || ''
          }));
          setExperience(experienceData);
        }

        // Pre-populate projects from parsed resume if available
        if (data.user.resume.parsedResume?.projects && data.user.resume.parsedResume.projects.length > 0) {
          setProjects(data.user.resume.parsedResume.projects);
        }
        
        // Set bio from summary if available
        if (data.user.resume.parsedResume?.summary) {
          setBio(data.user.resume.parsedResume.summary);
        }
      }
    } catch (error: any) {
      console.error('Failed to load user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const addEducation = () => {
    setEducation([...education, { degree: '', institution: '', year: '' }]);
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const newEducation = [...education];
    newEducation[index][field] = value;
    setEducation(newEducation);
  };

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  const addExperience = () => {
    setExperience([...experience, { title: '', company: '', duration: '' }]);
  };

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    const newExperience = [...experience];
    newExperience[index][field] = value;
    setExperience(newExperience);
  };

  const removeExperience = (index: number) => {
    setExperience(experience.filter((_, i) => i !== index));
  };

  const addProject = () => {
    setProjects([...projects, { name: '', description: '' }]);
  };

  const updateProject = (index: number, field: keyof Project, value: string) => {
    const newProjects = [...projects];
    newProjects[index][field] = value;
    setProjects(newProjects);
  };

  const removeProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      const payload = {
        fullName: fullName,
        parsedResume: {
          summary: bio,
          skills: {
            technicalSkills: skills,
            softSkills: [] 
          },
          projects: projects,
          education: education.map(edu => ({
            degree: edu.degree,
            institution: edu.institution,
            gpa: edu.year // Using gpa field for year temporarily as per schema
          })),
          experience: experience.map(exp => ({
            title: exp.title,
            responsibilities: [exp.duration] // Storing duration in responsibilities
          }))
        }
      };

      await apiService.updateUser(payload);
      
      // Navigate back to profile immediately
      router.back();
      
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = () => {
    Alert.alert('Upload Photo', 'Photo upload functionality coming soon');
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { marginBottom: theme.spacing.xl }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: theme.typography.h2.fontSize,
              fontWeight: theme.typography.h2.fontWeight,
              color: theme.colors.text,
            }}
          >
            Edit Profile
          </Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Profile Photo */}
        <View style={{ alignItems: 'center', marginBottom: theme.spacing.xl }}>
          <View
            style={[
              styles.profilePhoto,
              {
                backgroundColor: theme.colors.primary + '20',
                borderRadius: 60,
                width: 120,
                height: 120,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: theme.spacing.md,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 48,
                color: theme.colors.primary,
                fontWeight: '600',
              }}
            >
              {user?.fullName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleUploadPhoto}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.sm,
              backgroundColor: theme.colors.card,
              borderRadius: theme.borderRadius.md,
            }}
          >
            <Ionicons name="camera-outline" size={20} color={theme.colors.primary} />
            <Text
              style={{
                fontSize: theme.typography.body.fontSize,
                color: theme.colors.primary,
                fontWeight: '600',
                marginLeft: theme.spacing.xs,
              }}
            >
              Upload Photo
            </Text>
          </TouchableOpacity>
        </View>

        {/* Basic Information Section */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Basic Information
        </Text>

        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
            Full Name *
          </Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            style={[styles.input, {
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }]}
            placeholder="Enter your full name"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </Card>

        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
            Email *
          </Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={[styles.input, {
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }]}
            placeholder="Enter your email"
            placeholderTextColor={theme.colors.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={false}
          />
          <Text style={[styles.helpText, { color: theme.colors.textSecondary }]}>
            Email cannot be changed
          </Text>
        </Card>

        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
            Phone Number
          </Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            style={[styles.input, {
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }]}
            placeholder="+1 (555) 123-4567"
            placeholderTextColor={theme.colors.textSecondary}
            keyboardType="phone-pad"
          />
        </Card>

        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
            Location
          </Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            style={[styles.input, {
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }]}
            placeholder="City, Country"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </Card>

        <Card variant="elevated" style={{ marginBottom: theme.spacing.xl }}>
          <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
            Bio
          </Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            style={[styles.textArea, {
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }]}
            placeholder="Tell us about yourself..."
            placeholderTextColor={theme.colors.textSecondary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Card>

        {/* Candidate Specific Sections */}
        {isCandidate && (
          <>
            {/* Skills Section */}
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Skills
            </Text>

            <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
              <View style={styles.skillInputContainer}>
                <TextInput
                  value={skillInput}
                  onChangeText={setSkillInput}
                  style={[styles.input, {
                    flex: 1,
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="Add a skill"
                  placeholderTextColor={theme.colors.textSecondary}
                  onSubmitEditing={addSkill}
                />
                <TouchableOpacity
                  style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
                  onPress={addSkill}
                >
                  <Ionicons name="add" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              {skills.length > 0 && (
                <View style={styles.skillsContainer}>
                  {skills.map((skill, index) => (
                    <View
                      key={index}
                      style={[styles.skillChip, {
                        backgroundColor: theme.colors.primary + '20',
                        borderColor: theme.colors.primary,
                      }]}
                    >
                      <Text style={[styles.skillText, { color: theme.colors.primary }]}>
                        {skill}
                      </Text>
                      <TouchableOpacity onPress={() => removeSkill(skill)}>
                        <Ionicons name="close-circle" size={18} color={theme.colors.primary} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </Card>

            {/* Resume/CV Upload Section */}
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Resume / CV
            </Text>
            <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
              <ResumeUpload
                onUploadSuccess={(resume) => {
                  setResumeUrl(resume.url);
                  
                  // Auto-populate fields from the newly uploaded resume
                  if (resume.parsedResume) {
                    const parsed = resume.parsedResume;
                    
                    // Skills
                    if (parsed.skills) {
                      const newSkills = [
                        ...(parsed.skills.technicalSkills || []),
                        ...(parsed.skills.softSkills || [])
                      ];
                      if (newSkills.length > 0) {
                        setSkills(newSkills);
                      }
                    }
                    
                    // Education
                    if (parsed.education && parsed.education.length > 0) {
                      const newEducation = parsed.education.map((edu: any) => ({
                        degree: edu.degree || '',
                        institution: edu.institution || '',
                        year: edu.gpa || ''
                      }));
                      setEducation(newEducation);
                    }
                    
                    // Experience
                    if (parsed.experience && parsed.experience.length > 0) {
                      const newExperience = parsed.experience.map((exp: any) => ({
                        title: exp.title || '',
                        company: '',
                        duration: exp.responsibilities?.join(', ') || ''
                      }));
                      setExperience(newExperience);
                    }

                    // Projects
                    if (parsed.projects && parsed.projects.length > 0) {
                       setProjects(parsed.projects);
                    }

                    // Bio/Summary
                    if (parsed.summary) {
                      setBio(parsed.summary);
                    }
                  }
                  
                  Alert.alert('Success', 'Resume processed and profile updated!');
                }}
                currentResumeUrl={resumeUrl}
              />
            </Card>

            {/* Education Section */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text, flex: 1 }]}>
                Education
              </Text>
              <TouchableOpacity onPress={addEducation}>
                <Ionicons name="add-circle" size={28} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            {education.map((edu, index) => (
              <Card key={index} variant="elevated" style={{ marginBottom: theme.spacing.md }}>
                <View style={styles.itemHeader}>
                  <Text style={[styles.itemTitle, { color: theme.colors.text }]}>
                    Education {index + 1}
                  </Text>
                  <TouchableOpacity onPress={() => removeEducation(index)}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Degree/Qualification
                </Text>
                <TextInput
                  value={edu.degree}
                  onChangeText={(text) => updateEducation(index, 'degree', text)}
                  style={[styles.input, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="e.g., Bachelor of Science"
                  placeholderTextColor={theme.colors.textSecondary}
                />

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Institution
                </Text>
                <TextInput
                  value={edu.institution}
                  onChangeText={(text) => updateEducation(index, 'institution', text)}
                  style={[styles.input, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="e.g., University Name"
                  placeholderTextColor={theme.colors.textSecondary}
                />

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Year
                </Text>
                <TextInput
                  value={edu.year}
                  onChangeText={(text) => updateEducation(index, 'year', text)}
                  style={[styles.input, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="e.g., 2020 - 2024"
                  placeholderTextColor={theme.colors.textSecondary}
                />
              </Card>
            ))}

            {/* Experience Section */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text, flex: 1 }]}>
                Work Experience
              </Text>
              <TouchableOpacity onPress={addExperience}>
                <Ionicons name="add-circle" size={28} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            {experience.map((exp, index) => (
              <Card key={index} variant="elevated" style={{ marginBottom: theme.spacing.md }}>
                <View style={styles.itemHeader}>
                  <Text style={[styles.itemTitle, { color: theme.colors.text }]}>
                    Experience {index + 1}
                  </Text>
                  <TouchableOpacity onPress={() => removeExperience(index)}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Job Title
                </Text>
                <TextInput
                  value={exp.title}
                  onChangeText={(text) => updateExperience(index, 'title', text)}
                  style={[styles.input, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="e.g., Software Engineer"
                  placeholderTextColor={theme.colors.textSecondary}
                />

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Company
                </Text>
                <TextInput
                  value={exp.company}
                  onChangeText={(text) => updateExperience(index, 'company', text)}
                  style={[styles.input, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="e.g., Tech Company Inc."
                  placeholderTextColor={theme.colors.textSecondary}
                />

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Duration
                </Text>
                <TextInput
                  value={exp.duration}
                  onChangeText={(text) => updateExperience(index, 'duration', text)}
                  style={[styles.input, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="e.g., Jan 2020 - Present"
                  placeholderTextColor={theme.colors.textSecondary}
                />
              </Card>
            ))}

            {/* Projects Section */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text, flex: 1 }]}>
                Projects
              </Text>
              <TouchableOpacity onPress={addProject}>
                <Ionicons name="add-circle" size={28} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            {projects.map((proj, index) => (
              <Card key={index} variant="elevated" style={{ marginBottom: theme.spacing.md }}>
                <View style={styles.itemHeader}>
                  <Text style={[styles.itemTitle, { color: theme.colors.text }]}>
                    Project {index + 1}
                  </Text>
                  <TouchableOpacity onPress={() => removeProject(index)}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Project Name
                </Text>
                <TextInput
                  value={proj.name}
                  onChangeText={(text) => updateProject(index, 'name', text)}
                  style={[styles.input, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }]}
                  placeholder="e.g., E-commerce App"
                  placeholderTextColor={theme.colors.textSecondary}
                />

                <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                  Description
                </Text>
                <TextInput
                  value={proj.description}
                  onChangeText={(text) => updateProject(index, 'description', text)}
                  style={[styles.textArea, {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    minHeight: 80,
                  }]}
                  placeholder="Describe the project..."
                  placeholderTextColor={theme.colors.textSecondary}
                  multiline
                />
              </Card>
            ))}
          </>
        )}

        {/* Employer Specific Sections */}
        {isEmployer && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Company Information
            </Text>

            <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
              <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                Company Name *
              </Text>
              <TextInput
                value={companyName}
                onChangeText={setCompanyName}
                style={[styles.input, {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                }]}
                placeholder="Enter company name"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </Card>

            <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
              <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                Your Position *
              </Text>
              <TextInput
                value={position}
                onChangeText={setPosition}
                style={[styles.input, {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                }]}
                placeholder="e.g., HR Manager"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </Card>

            <Card variant="elevated" style={{ marginBottom: theme.spacing.xl }}>
              <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>
                Company Size
              </Text>
              <TextInput
                value={companySize}
                onChangeText={setCompanySize}
                style={[styles.input, {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                }]}
                placeholder="e.g., 50-100 employees"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </Card>
          </>
        )}

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: theme.borderRadius.md,
              marginBottom: theme.spacing.xl,
            },
          ]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>
              Save Changes
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profilePhoto: {},
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 12,
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
  },
  skillInputContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  skillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});


