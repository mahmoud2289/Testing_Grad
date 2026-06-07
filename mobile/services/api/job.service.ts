import { BaseApiService } from './base.service';
import { Job, CreateJobData } from './types';

class JobService extends BaseApiService {
  async getJobs(): Promise<Job[]> {
    const data = await this.request('/job', {
      method: 'GET',
    });
    return data.jobs || [];
  }

  async getJobById(jobId: string): Promise<Job> {
    const data = await this.request(`/job/${jobId}`, {
      method: 'GET',
    });
    return data.job;
  }

  async getUserJobs(): Promise<Job[]> {
    const data = await this.request('/job/userJobs', {
      method: 'GET',
    });
    return data.jobs || [];
  }

  async createJob(jobData: CreateJobData): Promise<{ message: string; job: Job }> {
    const data = await this.request('/job', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
    return data;
  }

  async changeJobStatus(jobId: string, status: 'active' | 'inactive'): Promise<{ message: string }> {
    const data = await this.request(`/job/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    return data;
  }

  async deleteJob(jobId: string): Promise<{ message: string }> {
    const data = await this.request(`/job/${jobId}`, {
      method: 'DELETE',
    });
    return data;
  }

  async getRecommendedJobs(): Promise<Job[]> {
    const data = await this.request('/job/recommend', {
      method: 'POST',
    });
    return data.jobs || [];
  }

  async recordInteraction(jobId: string): Promise<{ message: string }> {
    const data = await this.request(`/job/interact/${jobId}`, {
      method: 'POST',
    });
    return data;
  }
}

export const jobService = new JobService();
