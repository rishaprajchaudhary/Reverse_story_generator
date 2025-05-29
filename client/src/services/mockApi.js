// Mock API service for testing without a backend server

// Mock user data
const users = [
  {
    user_id: 1,
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123' // In a real app, this would be hashed
  }
];

// Mock stories data
const stories = [
  {
    story_id: 1,
    user_id: 1,
    username: 'testuser',
    title: 'The Lost Kingdom',
    content: `# The Lost Kingdom\n\nIn a fantasy world, a brave wizard embarked on an epic journey to an ancient castle. The tale begins with an unexpected discovery that would change everything.\n\nThe Kingdom was unlike anything seen before in the realm. It possessed qualities that defied explanation and sparked curiosity in all who beheld it. As our wizard investigated further, the mysteries only deepened.\n\nThe journey through the ancient castle revealed many challenges and obstacles. Each test of courage and wit brought our hero closer to the ultimate truth. What started as a simple quest had evolved into a saga that would be told for generations.\n\nIn the end, after facing countless perils and making difficult choices, our wizard discovered that the real treasure was the wisdom gained along the way. And so, the story of 'The Lost Kingdom' became legend in the annals of the fantasy world.`,
    created_at: '2023-07-15T14:32:00',
    updated_at: '2023-07-15T14:32:00',
    tags: ['Fantasy', 'Adventure']
  },
  {
    story_id: 2,
    user_id: 1,
    username: 'testuser',
    title: 'Starlight Voyage',
    content: `# Starlight Voyage\n\nIn a sci-fi world, a brave astronaut embarked on an epic journey to a distant planet. The tale begins with an unexpected discovery that would change everything.\n\nThe Voyage was unlike anything seen before in the realm. It possessed qualities that defied explanation and sparked curiosity in all who beheld it. As our astronaut investigated further, the mysteries only deepened.\n\nThe journey through the distant planet revealed many challenges and obstacles. Each test of courage and wit brought our hero closer to the ultimate truth. What started as a simple quest had evolved into a saga that would be told for generations.\n\nIn the end, after facing countless perils and making difficult choices, our astronaut discovered that the real treasure was the wisdom gained along the way. And so, the story of 'Starlight Voyage' became legend in the annals of the sci-fi world.`,
    created_at: '2023-08-20T09:15:00',
    updated_at: '2023-08-20T09:15:00',
    tags: ['Sci-Fi', 'Adventure']
  }
];

// Authentication services
export const authService = {
  // Register a new user
  register: async (username, email, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Check if username or email already exists
        if (users.some(u => u.username === username || u.email === email)) {
          resolve({
            success: false,
            message: 'Username or email already exists'
          });
          return;
        }
        
        const newUser = {
          user_id: users.length + 1,
          username,
          email,
          password
        };
        
        users.push(newUser);
        
        resolve({
          success: true,
          message: 'Registration successful',
          data: {
            user_id: newUser.user_id,
            username: newUser.username
          }
        });
      }, 500); // Simulate network delay
    });
  },

  // Login a user
  login: async (username, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = users.find(u => (u.username === username || u.email === username) && u.password === password);
        
        if (user) {
          resolve({
            success: true,
            message: 'Login successful',
            data: {
              user_id: user.user_id,
              username: user.username
            }
          });
        } else {
          resolve({
            success: false,
            message: 'Invalid username or password'
          });
        }
      }, 500); // Simulate network delay
    });
  },
};

// Story services
export const storyService = {
  // Generate a new story
  generateStory: async (title, userId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const genres = ['fantasy', 'sci-fi', 'mystery', 'romance', 'adventure'];
        const characters = ['wizard', 'detective', 'astronaut', 'time traveler', 'princess', 'dragon'];
        const places = ['ancient castle', 'distant planet', 'underwater city', 'enchanted forest', 'futuristic metropolis'];
        
        const genre = genres[Math.floor(Math.random() * genres.length)];
        const character = characters[Math.floor(Math.random() * characters.length)];
        const place = places[Math.floor(Math.random() * places.length)];
        
        const content = `# ${title}\n\nIn a ${genre} world, a brave ${character} embarked on an epic journey to a ${place}. The tale begins with an unexpected discovery that would change everything.\n\nThe ${title.split(' ')[0]} was unlike anything seen before in the realm. It possessed qualities that defied explanation and sparked curiosity in all who beheld it. As our ${character} investigated further, the mysteries only deepened.\n\nThe journey through the ${place} revealed many challenges and obstacles. Each test of courage and wit brought our hero closer to the ultimate truth. What started as a simple quest had evolved into a saga that would be told for generations.\n\nIn the end, after facing countless perils and making difficult choices, our ${character} discovered that the real treasure was the wisdom gained along the way. And so, the story of '${title}' became legend in the annals of the ${genre} world.`;
        
        const newStory = {
          story_id: stories.length + 1,
          user_id: userId,
          username: users.find(u => u.user_id === userId)?.username || 'unknown',
          title,
          content,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          tags: [genre.charAt(0).toUpperCase() + genre.slice(1), 'Adventure']
        };
        
        stories.push(newStory);
        
        resolve({
          success: true,
          message: 'Story generated successfully',
          data: newStory
        });
      }, 1000); // Simulate network delay
    });
  },

  // Save a story
  saveStory: async (storyData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (storyData.story_id) {
          // Update existing story
          const index = stories.findIndex(s => s.story_id === storyData.story_id);
          
          if (index !== -1) {
            stories[index] = {
              ...stories[index],
              ...storyData,
              updated_at: new Date().toISOString()
            };
            
            resolve({
              success: true,
              message: 'Story updated successfully',
              data: { story_id: storyData.story_id }
            });
          } else {
            resolve({
              success: false,
              message: 'Story not found'
            });
          }
        } else {
          // Create new story
          const newStory = {
            story_id: stories.length + 1,
            ...storyData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            tags: storyData.tags || []
          };
          
          stories.push(newStory);
          
          resolve({
            success: true,
            message: 'Story saved successfully',
            data: { story_id: newStory.story_id }
          });
        }
      }, 500); // Simulate network delay
    });
  },

  // Get a story by ID
  getStory: async (storyId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const story = stories.find(s => s.story_id === parseInt(storyId, 10));
        
        if (story) {
          resolve({
            success: true,
            message: 'Story fetched successfully',
            data: story
          });
        } else {
          resolve({
            success: false,
            message: 'Story not found'
          });
        }
      }, 300); // Simulate network delay
    });
  },

  // List stories
  listStories: async (userId = null, limit = 10, offset = 0) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let filteredStories = stories;
        
        if (userId) {
          filteredStories = stories.filter(s => s.user_id === userId);
        }
        
        // Apply limit and offset
        const paginatedStories = filteredStories
          .slice(offset, offset + limit)
          .map(story => ({
            ...story,
            content: story.content.substring(0, 150) + '...' // Truncate content for list view
          }));
        
        resolve({
          success: true,
          message: 'Stories fetched successfully',
          data: paginatedStories
        });
      }, 300); // Simulate network delay
    });
  },
};

// AI services
export const aiService = {
  // Generate text using AI
  generateText: async (prompt) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const sentences = [
          "The journey began with an unexpected twist.",
          "In the heart of the ancient forest, secrets were waiting to be discovered.",
          "The protagonist faced their greatest fear and emerged transformed.",
          "Legends spoke of a hero who would come when the world needed them most.",
          "Against all odds, they persevered, finding strength they never knew they had.",
          "The truth was more complex than anyone had imagined.",
          "Under the light of a silver moon, destinies intertwined in ways no one anticipated.",
          "What started as a simple quest soon revealed a web of intrigue spanning centuries.",
          "The ancient prophecy began to unfold, revealing its mysteries one by one.",
          "In the darkest hour, hope emerged from an unexpected source."
        ];
        
        let text = `# ${prompt}\n\n`;
        text += sentences[Math.floor(Math.random() * sentences.length)] + " ";
        text += `This is the tale of ${prompt}.\n\n`;
        
        // Generate several paragraphs
        for (let i = 0; i < 5; i++) {
          let paragraph = "";
          const sentenceCount = Math.floor(Math.random() * 3) + 3; // 3-5 sentences
          
          for (let j = 0; j < sentenceCount; j++) {
            paragraph += sentences[Math.floor(Math.random() * sentences.length)] + " ";
          }
          
          text += paragraph + "\n\n";
        }
        
        text += `And so, the story of ${prompt} became a legend that would be told for generations to come. `;
        text += sentences[Math.floor(Math.random() * sentences.length)];
        
        resolve({
          success: true,
          message: 'Text generated successfully',
          data: { text }
        });
      }, 1500); // Simulate network delay for AI processing
    });
  },
};

export default {
  authService,
  storyService,
  aiService,
}; 