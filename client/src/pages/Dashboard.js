import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Paper,
  Tabs,
  Tab,
} from '@mui/material';
import {
  AutoStories as StoryIcon,
  Add as AddIcon,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';
import { storyService } from '../services/mockApi';

const Dashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState('info');
  const [stats, setStats] = useState({
    totalStories: 0,
    totalWords: 0,
    lastGenerated: null,
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const fetchStories = async () => {
    setIsLoading(true);
    setAlertMessage('');

    try {
      const response = await storyService.listStories(user.user_id);
      
      if (response.success) {
        setStories(response.data);
        
        // Calculate stats
        let wordCount = 0;
        let latestDate = null;
        
        response.data.forEach(story => {
          // Count words in story content
          const words = story.content.split(/\s+/).length;
          wordCount += words;
          
          // Find latest story
          const storyDate = new Date(story.created_at);
          if (!latestDate || storyDate > latestDate) {
            latestDate = storyDate;
          }
        });
        
        setStats({
          totalStories: response.data.length,
          totalWords: wordCount,
          lastGenerated: latestDate,
        });
      } else {
        setAlertSeverity('error');
        setAlertMessage(response.message || 'Failed to load stories.');
      }
    } catch (error) {
      setAlertSeverity('error');
      setAlertMessage(error.message || 'An error occurred while loading stories.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, [user.user_id]);

  const getRandomGradient = () => {
    const gradients = [
      'linear-gradient(45deg, #9c27b0 30%, #d500f9 90%)',
      'linear-gradient(45deg, #f50057 30%, #ff4081 90%)',
      'linear-gradient(45deg, #673ab7 30%, #3f51b5 90%)',
      'linear-gradient(45deg, #2196f3 30%, #00bcd4 90%)',
      'linear-gradient(45deg, #009688 30%, #4caf50 90%)',
      'linear-gradient(45deg, #ff9800 30%, #ff5722 90%)',
    ];
    
    return gradients[Math.floor(Math.random() * gradients.length)];
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <DashboardIcon color="primary" sx={{ fontSize: 32, mr: 1 }} />
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Dashboard
        </Typography>
      </Box>
      
      {alertMessage && (
        <Alert 
          severity={alertSeverity} 
          sx={{ width: '100%', mb: 4 }}
          onClose={() => setAlertMessage('')}
        >
          {alertMessage}
        </Alert>
      )}
      
      {/* Stats Cards */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card
            sx={{
              height: '100%',
              background: 'linear-gradient(45deg, #9c27b0 30%, #d500f9 90%)',
              color: 'white',
              borderRadius: 2,
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
                Total Stories
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                {stats.totalStories}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card
            sx={{
              height: '100%',
              background: 'linear-gradient(45deg, #f50057 30%, #ff4081 90%)',
              color: 'white',
              borderRadius: 2,
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
                Words Generated
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                {stats.totalWords.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card
            sx={{
              height: '100%',
              background: 'linear-gradient(45deg, #673ab7 30%, #3f51b5 90%)',
              color: 'white',
              borderRadius: 2,
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
                Last Generated
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                {stats.lastGenerated ? formatDate(stats.lastGenerated) : 'Never'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Stories Section */}
      <Paper elevation={3} sx={{ mb: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Your Stories
          </Typography>
          <Button
            component={RouterLink}
            to="/generate"
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ py: 1 }}
          >
            Create New Story
          </Button>
        </Box>
        
        <Divider />
        
        <Box sx={{ p: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
            <Tab label="All Stories" />
            <Tab label="Recent" />
            <Tab label="Favorites" />
          </Tabs>
          
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : stories.length === 0 ? (
            <Box
              sx={{
                py: 6,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              <StoryIcon sx={{ fontSize: 60, opacity: 0.5, mb: 2 }} />
              <Typography variant="h6" align="center" sx={{ mb: 2 }}>
                You haven't created any stories yet
              </Typography>
              <Button
                component={RouterLink}
                to="/generate"
                variant="contained"
                startIcon={<AddIcon />}
              >
                Create Your First Story
              </Button>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {stories.map((story) => (
                <Grid item xs={12} sm={6} md={4} key={story.story_id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 2,
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        height: 8,
                        background: getRandomGradient(),
                      }}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography
                        gutterBottom
                        variant="h6"
                        component="h3"
                        sx={{ fontWeight: 600 }}
                      >
                        {story.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {story.content.substring(0, 100)}...
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Created: {formatDate(story.created_at)}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button 
                        size="small" 
                        component={RouterLink} 
                        to={`/story/${story.story_id}`}
                      >
                        Read Story
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default Dashboard; 