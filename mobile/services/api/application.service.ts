import { BaseApiService } from './base.service';
import { Application } from './types';

class ApplicationService extends BaseApiService {
  async createApplication(jobId: string): Promise<{ message: string }> {
    const data = await this.request(`/application/${jobId}`, {
      method: 'POST',
    });
    return data;
  }

  async getUserApplications(): Promise<Application[]> {
    const data = await this.request('/application', {
      method: 'GET',
    });
    return data.userApplications || [];
  }

  async getApplicantsByEmployer(): Promise<Application[]> {
    const data = await this.request('/application/employerApplicants', {
      method: 'GET',
    });
    return data.applicants || [];
  }

  async getJobApplications(jobId: string): Promise<Application[]> {
    const data = await this.request(`/application/byJob/${jobId}`, {
      method: 'GET',
    });
    return data.applicants || [];
  }

  async updateApplicationStatus(
    applicationId: string, 
    status: 'accepted' | 'rejected' | 'interview' | 'reviewing', 
    rejectionReason?: string
  ): Promise<{ message: string }> {
    // Note: This endpoint needs to be implemented on the backend
    // For now, this is a placeholder for when the backend adds this feature
    const data = await this.request(`/application/status/${applicationId}`, {
      method: 'PUT',
      body: JSON.stringify({ status, rejectionReason }),
    });
    return data;
  }
}

export const applicationService = new ApplicationService();
