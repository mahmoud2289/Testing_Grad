import { BaseApiService, API_URL } from './base.service';
import { ResumeUploadResponse } from './types';

class ResumeService extends BaseApiService {
  async uploadResume(formData: FormData): Promise<ResumeUploadResponse> {
    const token = await this.getAccessToken();

    const response = await fetch(`${API_URL}/resume`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to upload resume');
    }

    return data;
  }
}

export const resumeService = new ResumeService();
