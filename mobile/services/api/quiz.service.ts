import { BaseApiService } from './base.service';
import { QuizData, QuizAnswers, Application } from './types';

class QuizService extends BaseApiService {
  async getQuizQuestions(applicationId: string): Promise<QuizData> {
    const data = await this.request(`/application/quiz/${applicationId}`, {
      method: 'GET',
    });
    return data;
  }

  async evaluateQuiz(applicationId: string, answers: QuizAnswers): Promise<{ message: string }> {
    const data = await this.request(`/application/quiz/evaluate/${applicationId}`, {
      method: 'POST',
      body: JSON.stringify(answers),
    });
    return data;
  }

  async getQuizResult(applicationId: string): Promise<{ message: string; application: Application }> {
    const data = await this.request(`/application/quiz/result/${applicationId}`, {
      method: 'GET',
    });
    return data;
  }
}

export const quizService = new QuizService();
