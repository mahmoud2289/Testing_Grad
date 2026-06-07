import { BaseApiService } from './base.service';

class UserService extends BaseApiService {
  async getUserInformation(): Promise<any> {
    const data = await this.request('/user', {
      method: 'GET',
    });
    return data;
  }

  async updateUser(data: any): Promise<any> {
    const response = await this.request('/user', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response;
  }
}

export const userService = new UserService();
