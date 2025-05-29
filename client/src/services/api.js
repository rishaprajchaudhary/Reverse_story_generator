import axios from 'axios';

// Define the API base URL
const API_URL = process.env.NODE_ENV === 'production' 
  ? 'http://your-production-domain.com/server/' 
  : '/server/';

// Create an axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Authentication services
export const authService = {
  // Register a new user
  register: async (username, email, password) => {
    try {
      const response = await api.post('auth.php?action=signup', {
        username,
        email,
        password,
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Login a user
  login: async (username, password) => {
    try {
      const response = await api.post('auth.php?action=login', {
        username,
        password,
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Verify user session
  verifySession: async (userId) => {
    try {
      const response = await api.get(`auth.php?action=verify&user_id=${userId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },
};

// Story services
export const storyService = {
  // Generate a new story
  generateStory: async (title, userId) => {
    try {
      const response = await api.post('story.php?action=generate', {
        title,
        user_id: userId,
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Save a story
  saveStory: async (storyData) => {
    try {
      const response = await api.post('story.php?action=save', storyData);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get a story by ID
  getStory: async (storyId) => {
    try {
      const response = await api.get(`story.php?action=get&story_id=${storyId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // List stories
  listStories: async (userId = null, limit = 10, offset = 0) => {
    try {
      let url = `story.php?action=list&limit=${limit}&offset=${offset}`;
      if (userId) {
        url += `&user_id=${userId}`;
      }
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },
};

// AI services
export const aiService = {
  // Generate text using AI
  generateText: async (prompt) => {
    try {
      const response = await api.post('ai.php', {
        prompt,
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },
};

// Helper function to handle errors
function handleError(error) {
  let errorMessage = 'An unexpected error occurred';

  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    errorMessage = error.response.data.message || error.response.statusText;
  } else if (error.request) {
    // The request was made but no response was received
    errorMessage = 'No response from server. Please check your connection';
  } else {
    // Something happened in setting up the request that triggered an Error
    errorMessage = error.message;
  }

  return {
    message: errorMessage,
    original: error,
  };
}

export default {
  authService,
  storyService,
  aiService,
}; 