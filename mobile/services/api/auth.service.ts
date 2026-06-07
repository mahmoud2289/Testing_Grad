import { BaseApiService } from './base.service';
import { User, LoginCredentials, SignupData } from './types';

class AuthService extends BaseApiService {
  async login(credentials: LoginCredentials): Promise<{ user: User; accessToken: string }> {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });

    await this.setAccessToken(data.accessToken);
    
    // Decode JWT to get user info (basic decode, in production use a library)
    const user = this.decodeToken(data.accessToken);
    
    return { user, accessToken: data.accessToken };
  }

  async signup(signupData: SignupData): Promise<{ message: string }> {
    console.log('📝 Signing up user:', signupData.email);
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: signupData.fullName,
        email: signupData.email,
        password: signupData.password,
        role: signupData.role,
      }),
    });
    console.log('✅ Signup successful, OTP should be sent to email');
    return response;
  }

  async sendOtp(email: string): Promise<{ message: string }> {
    console.log('📧 Sending OTP to:', email);
    const response = await this.request('/otp/send', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    console.log('✅ OTP sent successfully');
    return response;
  }

  async verifyOtp(email: string, otp: string): Promise<{ message: string }> {
    console.log('🔐 Verifying OTP for:', email);
    const response = await this.request('/otp/receive', {
      method: 'POST',
      body: JSON.stringify({
        email,
        otp,
      }),
    });
    console.log('✅ OTP verified successfully');
    return response;
  }

  async refreshToken(): Promise<{ accessToken: string }> {
    const data = await this.request('/auth/refreshToken', {
      method: 'POST',
    });

    await this.setAccessToken(data.accessToken);
    return data;
  }

  async logout(): Promise<void> {
    console.log('API logout called');
    try {
      await this.request('/auth/refreshToken/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await this.clearAccessToken();
      console.log('Logout API complete');
    }
  }

  // Get user from stored token
  async getCurrentUser(): Promise<User | null> {
    const token = await this.getAccessToken();
    if (!token) {
      console.log('No token found');
      return null;
    }
    
    try {
      const user = this.decodeToken(token);
      console.log('User found in token:', user.email);
      return user;
    } catch (error) {
      console.log('Invalid token, clearing storage');
      await this.clearAccessToken();
      return null;
    }
  }
}

export const authService = new AuthService();
