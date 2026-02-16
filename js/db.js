const USERS_KEY = 'futurefit_users';
const RESULTS_KEY = 'futurefit_results';

export const dbService = {
    getUsers: () => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),

    saveUser: (user) => {
        const users = dbService.getUsers();
        const existingIndex = users.findIndex(u => u.email === user.email);

        if (existingIndex >= 0) {
            // Update existing user
            users[existingIndex] = { ...users[existingIndex], ...user };
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            return users[existingIndex];
        } else {
            // Create new user
            user.id = Date.now().toString();
            users.push(user);
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            return user;
        }
    },

    findUser: (email) => {
        return dbService.getUsers().find(u => u.email === email);
    },

    saveResult: (userId, result) => {
        const results = JSON.parse(localStorage.getItem(RESULTS_KEY) || '{}');
        results[userId] = result;
        localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
    },

    getResult: (userId) => {
        const results = JSON.parse(localStorage.getItem(RESULTS_KEY) || '{}');
        return results[userId] || null;
    },

    clearResult: (userId) => {
        const results = JSON.parse(localStorage.getItem(RESULTS_KEY) || '{}');
        delete results[userId];
        localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
    }
};
