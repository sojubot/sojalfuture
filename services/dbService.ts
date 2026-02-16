
import { UserProfile, AssessmentResult } from '../types';

const USERS_KEY = 'futurefit_users';
const RESULTS_KEY = 'futurefit_results';

export const dbService = {
  getUsers: (): UserProfile[] => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
  
  saveUser: (user: UserProfile) => {
    const users = dbService.getUsers();
    user.id = Date.now().toString();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return user;
  },

  findUser: (email: string): UserProfile | undefined => {
    return dbService.getUsers().find(u => u.email === email);
  },

  saveResult: (userId: string, result: AssessmentResult) => {
    const results = JSON.parse(localStorage.getItem(RESULTS_KEY) || '{}');
    results[userId] = result;
    localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  },

  getResult: (userId: string): AssessmentResult | null => {
    const results = JSON.parse(localStorage.getItem(RESULTS_KEY) || '{}');
    return results[userId] || null;
  }
};
