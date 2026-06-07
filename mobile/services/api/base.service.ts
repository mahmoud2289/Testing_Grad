import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from './types';

export const API_URL = 'http://localhost:3000';

export class BaseApiService {
  private accessToken: string | null = null;

  async setAccessToken(token: string) {
    this.accessToken = token;
    await AsyncStorage.setItem('@access_token', token);
  }

  async getAccessToken(): Promise<string | null> {
    if (!this.accessToken) {
      this.accessToken = await AsyncStorage.getItem('@access_token');
    }
    return this.accessToken;
  }

  async clearAccessToken() {
    console.log('Clearing access token...');
    this.accessToken = null;
    try {
      await AsyncStorage.removeItem('@access_token');
      await AsyncStorage.removeItem('@hirey_theme_mode');
      const keys = await AsyncStorage.getAllKeys();
      console.log('Storage keys before clear:', keys);
      await AsyncStorage.clear();
      console.log('All storage cleared');
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  protected async request(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<any> {
    const token = await this.getAccessToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include', // Important for cookies
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  }

  // Helper to decode JWT token (basic implementation)
  protected decodeToken(token: string): User {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const payload = JSON.parse(jsonPayload);
      
      return {
        id: payload.userId || payload.id || '',
        fullName: payload.fullName || '',
        email: payload.email || '',
        role: payload.role || 'candidate',
        emailStatus: payload.emailStatus || 'unverified',
      };
    } catch (error) {
      console.error('Token decode error:', error);
      throw new Error('Invalid token');
    }
  }
}
