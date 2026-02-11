/**
 * API Service
 * 
 * This file contains all the functions to communicate with our Laravel backend API.
 * We use axios (which is already configured in bootstrap.js) to make HTTP requests.
 */

// Base URL for our API - adjust this if your Laravel app runs on a different port
const API_BASE_URL = '/api';

/**
 * Get all users (for the employee dropdown)
 */
export const getUsers = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/users`);
        return response.data;
    } catch (error) {
        console.error('Error fetching users:', error);
        throw error;
    }
};

/**
 * Get all tasks (for admin dashboard)
 */
export const getAllTasks = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/tasks`);
        return response.data;
    } catch (error) {
        console.error('Error fetching all tasks:', error);
        throw error;
    }
};

/**
 * Create a new task and assign it to users
 * @param {Object} taskData - { title, description, status, user_ids: [1, 2, 3] }
 */
export const createTask = async (taskData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/tasks`, taskData);
        return response.data;
    } catch (error) {
        console.error('Error creating task:', error);
        throw error;
    }
};

/**
 * Get all tasks assigned to a specific user
 * @param {number} userId - The ID of the user
 */
export const getUserTasks = async (userId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/my-tasks/${userId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching user tasks:', error);
        throw error;
    }
};

/**
 * Update the status of a task
 * @param {number} taskId - The ID of the task
 * @param {string} status - 'pending', 'in_progress', or 'completed'
 */
export const updateTaskStatus = async (taskId, status) => {
    try {
        const response = await axios.patch(`${API_BASE_URL}/tasks/${taskId}/status`, {
            status: status
        });
        return response.data;
    } catch (error) {
        console.error('Error updating task status:', error);
        throw error;
    }
};

