import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../components/ui/ScreenContainer';
import { TextInputField } from '../components/ui/TextInputField';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Card } from '../components/ui/Card';
import { OtpInput } from '../components/OtpInput';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';

export default function SignupScreen() {
  const { theme } = useTheme();
  const { signup } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<'candidate' | 'employer'>('candidate');
  
  // Common fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // OTP verification
  const [showOtpStep, setShowOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  
  // Candidate fields
  const [cvFile, setCvFile] = useState<any>(null);
  const [skills, setSkills] = useState<string[]>([]);
  
  // Employer fields
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [companySize, setCompanySize] = useState('1-10');

  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors: any = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (role === 'employer') {
      if (!companyName.trim()) {
        newErrors.companyName = 'Company name is required';
      }
      if (!position.trim()) {
        newErrors.position = 'Position is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setCvFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const signupData = {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === 'candidate' && {
          cvUri: cvFile?.uri,
          skills,
        }),
        ...(role === 'employer' && {
          companyName: companyName.trim(),
          position: position.trim(),
          companySize,
        }),
      };

      // Create account (registration)
      await apiService.signup(signupData);
      
      // Send OTP to email for verification
      await apiService.sendOtp(email.trim());
      
      // Show OTP verification step
      setShowOtpStep(true);
      Alert.alert('Check Your Email', 'We sent a verification code to your email.');
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message || 'Could not create account');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otpCode: string) => {
    setOtpLoading(true);
    try {
      // Verify OTP
      await apiService.verifyOtp(email.trim(), otpCode);
      
      // After OTP verification, login automatically
      await signup({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });
      
      Alert.alert('Success', 'Account verified! Welcome to Hirey.');
    } catch (error: any) {
      Alert.alert('Verification Failed', error.message || 'Invalid verification code');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      // Resend OTP by calling the send OTP endpoint
      await apiService.sendOtp(email.trim());
      Alert.alert('Success', 'Verification code resent to your email.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to resend code');
    }
  };

  return (
    <ScreenContainer>
      {showOtpStep ? (
        /* OTP Verification Step */
        <>
          <View style={[styles.header, { marginBottom: theme.spacing.xl }]}>
            <Text style={styles.otpEmoji}>📧</Text>
            <Text
              style={[
                styles.title,
                {
                  fontSize: theme.typography.h2.fontSize,
                  fontWeight: theme.typography.h2.fontWeight,
                  color: theme.colors.text,
                  marginBottom: theme.spacing.xs,
                },
              ]}
            >
              Verify Your Email
            </Text>
            <Text
              style={[
                styles.subtitle,
                {
                  fontSize: theme.typography.body.fontSize,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                  marginBottom: theme.spacing.sm,
                },
              ]}
            >
              We sent a 6-digit verification code to
            </Text>
            <Text
              style={[
                {
                  fontSize: theme.typography.bodyLarge.fontSize,
                  color: theme.colors.primary,
                  fontWeight: '600',
                  textAlign: 'center',
                },
              ]}
            >
              {email}
            </Text>
          </View>

          <OtpInput
            length={6}
            onComplete={handleVerifyOtp}
            onResend={handleResendOtp}
          />

          <TouchableOpacity
            style={{ alignItems: 'center', marginTop: theme.spacing.lg }}
            onPress={() => setShowOtpStep(false)}
          >
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontSize: theme.typography.body.fontSize,
              }}
            >
              Wrong email? Go back
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        /* Signup Form */
        <>
      <View style={[styles.header, { marginBottom: theme.spacing.lg }]}>
        <Text
          style={[
            styles.title,
            {
              fontSize: theme.typography.h2.fontSize,
              fontWeight: theme.typography.h2.fontWeight,
              color: theme.colors.text,
              marginBottom: theme.spacing.xs,
            },
          ]}
        >
          Create Account
        </Text>
        <Text
          style={[
            styles.subtitle,
            {
              fontSize: theme.typography.body.fontSize,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.md,
            },
          ]}
        >
          Join Hirey to {role === 'candidate' ? 'find your next role' : 'hire top talent'}
        </Text>

        {/* Benefits List */}
        <View style={styles.benefitsContainer}>
          {[
            '✓ Smart job matching algorithm',
            '✓ AI-powered interview preparation',
            '✓ Real-time notifications',
          ].map((benefit, index) => (
            <View key={index} style={styles.benefit}>
              <Text style={[styles.benefitText, { color: theme.colors.primary }]}>
                {benefit}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Role Toggle */}
      <SegmentedControl
        options={[
          { label: 'Candidate', value: 'candidate' },
          { label: 'Employer', value: 'employer' },
        ]}
        selectedValue={role}
        onChange={(value) => setRole(value as 'candidate' | 'employer')}
        style={{ marginBottom: theme.spacing.lg }}
      />

      {/* Common Fields */}
      <TextInputField
        label="Full Name"
        value={fullName}
        onChangeText={(text) => {
          setFullName(text);
          if (errors.fullName) setErrors({ ...errors, fullName: undefined });
        }}
        error={errors.fullName}
        placeholder="John Doe"
        autoComplete="name"
        required
      />

      <TextInputField
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (errors.email) setErrors({ ...errors, email: undefined });
        }}
        error={errors.email}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        required
      />

      <TextInputField
        label="Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password) setErrors({ ...errors, password: undefined });
        }}
        error={errors.password}
        placeholder="At least 6 characters"
        showPasswordToggle
        autoCapitalize="none"
        required
      />

      <TextInputField
        label="Confirm Password"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
        }}
        error={errors.confirmPassword}
        placeholder="Re-enter password"
        showPasswordToggle
        autoCapitalize="none"
        required
      />

      {/* Candidate Specific Fields */}
      {role === 'candidate' && (
        <Card variant="outlined" style={{ marginBottom: theme.spacing.md }}>
          <Text
            style={{
              fontSize: theme.typography.bodyLarge.fontSize,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.sm,
            }}
          >
            Upload CV <Text style={{ color: theme.colors.textSecondary }}>(Optional)</Text>
          </Text>
          
          {cvFile ? (
            <View style={styles.fileInfo}>
              <Text
                style={{
                  fontSize: theme.typography.body.fontSize,
                  color: theme.colors.textSecondary,
                  flex: 1,
                }}
                numberOfLines={1}
              >
                📄 {cvFile.name}
              </Text>
              <TouchableOpacity onPress={() => setCvFile(null)}>
                <Text style={{ color: theme.colors.error }}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <PrimaryButton
              title="Choose File"
              onPress={handlePickDocument}
              variant="outline"
            />
          )}

          <TouchableOpacity
            style={{ marginTop: theme.spacing.sm, alignItems: 'center' }}
            onPress={() => setCvFile(null)}
          >
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontSize: theme.typography.caption.fontSize,
              }}
            >
              Skip for now
            </Text>
          </TouchableOpacity>
        </Card>
      )}

      {/* Employer Specific Fields */}
      {role === 'employer' && (
        <>
          <TextInputField
            label="Company Name"
            value={companyName}
            onChangeText={(text) => {
              setCompanyName(text);
              if (errors.companyName) setErrors({ ...errors, companyName: undefined });
            }}
            error={errors.companyName}
            placeholder="Acme Inc."
            required
          />

          <TextInputField
            label="Your Position"
            value={position}
            onChangeText={(text) => {
              setPosition(text);
              if (errors.position) setErrors({ ...errors, position: undefined });
            }}
            error={errors.position}
            placeholder="HR Manager"
            required
          />

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text
              style={{
                fontSize: theme.typography.body.fontSize,
                fontWeight: '500',
                color: theme.colors.text,
                marginBottom: theme.spacing.sm,
              }}
            >
              Company Size
            </Text>
            <SegmentedControl
              options={[
                { label: '1-10', value: '1-10' },
                { label: '11-50', value: '11-50' },
                { label: '51+', value: '51+' },
              ]}
              selectedValue={companySize}
              onChange={setCompanySize}
            />
          </View>
        </>
      )}

      {/* Signup Button */}
      <PrimaryButton
        title="Create Account"
        onPress={handleSignup}
        loading={loading}
        style={{ marginTop: theme.spacing.md, marginBottom: theme.spacing.md }}
      />

      {/* Login Link */}
      <View style={styles.loginContainer}>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.body.fontSize,
          }}
        >
          Already have an account?{' '}
        </Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
          <Text
            style={{
              color: theme.colors.primary,
              fontSize: theme.typography.body.fontSize,
              fontWeight: '600',
            }}
          >
            Log in
          </Text>
        </TouchableOpacity>
      </View>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  otpEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  benefitsContainer: {
    alignItems: 'flex-start',
    marginTop: 8,
  },
  benefit: {
    marginBottom: 4,
  },
  benefitText: {
    fontSize: 14,
    fontWeight: '500',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
});
