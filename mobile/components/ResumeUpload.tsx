import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { apiService } from '../services/api';

interface ResumeUploadProps {
  onUploadSuccess?: (resume: any) => void;
  currentResumeUrl?: string;
}

export function ResumeUpload({ onUploadSuccess, currentResumeUrl }: ResumeUploadProps) {
  const { theme } = useTheme();
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        // Check file size (limit to 5MB)
        if (file.size && file.size > 5 * 1024 * 1024) {
          Alert.alert('File Too Large', 'Please select a file smaller than 5MB');
          return;
        }

        setSelectedFile(file);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const uploadResume = async () => {
    if (!selectedFile) {
      Alert.alert('No File Selected', 'Please select a file first');
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      
      if (Platform.OS === 'web') {
        // Web-specific handling
        if (selectedFile.file) {
           formData.append('file', selectedFile.file);
        } else {
           const res = await fetch(selectedFile.uri);
           const blob = await res.blob();
           formData.append('file', blob, selectedFile.name || 'resume.pdf');
        }
      } else {
        // Native handling requires strict object structure
        const fileData = {
          uri: selectedFile.uri,
          type: selectedFile.mimeType || 'application/pdf',
          name: selectedFile.name || 'resume.pdf',
        };
        console.log('Appending file to FormData:', JSON.stringify(fileData));
        // @ts-ignore
        formData.append('file', fileData);
      }

      const response = await apiService.uploadResume(formData);

      Alert.alert('Success', 'Resume uploaded successfully!');
      if (onUploadSuccess && response.resume) {
        onUploadSuccess(response.resume);
      }
      setSelectedFile(null);
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Upload Failed', error.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      {currentResumeUrl ? (
        <View style={[styles.currentResume, { backgroundColor: theme.colors.backgroundCard, borderColor: theme.colors.border }]}>
          <Ionicons name="document-text" size={24} color={theme.colors.primary} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.currentResumeLabel, { color: theme.colors.textSecondary }]}>
              Current Resume
            </Text>
            <Text style={[styles.currentResumeName, { color: theme.colors.text }]} numberOfLines={1}>
              {currentResumeUrl.split('/').pop()}
            </Text>
          </View>
          <TouchableOpacity>
            <Ionicons name="eye-outline" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.selectButton, {
          backgroundColor: theme.colors.background,
          borderColor: theme.colors.border,
        }]}
        onPress={pickDocument}
        disabled={uploading}
      >
        <Ionicons name="document-attach-outline" size={24} color={theme.colors.primary} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.selectButtonText, { color: theme.colors.text }]}>
            {selectedFile ? selectedFile.name : 'Select Resume'}
          </Text>
          <Text style={[styles.selectButtonHint, { color: theme.colors.textSecondary }]}>
            PDF, DOC, or DOCX (Max 5MB)
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
      </TouchableOpacity>

      {selectedFile && (
        <View style={styles.selectedFileInfo}>
          <View style={[styles.fileIcon, { backgroundColor: theme.colors.primary + '20' }]}>
            <Ionicons name="document" size={20} color={theme.colors.primary} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.fileName, { color: theme.colors.text }]} numberOfLines={1}>
              {selectedFile.name}
            </Text>
            <Text style={[styles.fileSize, { color: theme.colors.textSecondary }]}>
              {selectedFile.size ? (selectedFile.size / 1024).toFixed(2) : '0'} KB
            </Text>
          </View>
          <TouchableOpacity onPress={() => setSelectedFile(null)}>
            <Ionicons name="close-circle" size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>
      )}

      {selectedFile && (
        <TouchableOpacity
          style={[styles.uploadButton, { backgroundColor: theme.colors.primary }]}
          onPress={uploadResume}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
              <Text style={styles.uploadButtonText}>Upload Resume</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  currentResume: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  currentResumeLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  currentResumeName: {
    fontSize: 14,
    fontWeight: '600',
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  selectButtonHint: {
    fontSize: 12,
  },
  selectedFileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
