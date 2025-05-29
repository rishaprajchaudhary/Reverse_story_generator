import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  Chip,
  Button,
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  Share as ShareIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import { storyService } from '../services/mockApi';

const StoryView = () => {
  const { storyId } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState('info');

  useEffect(() => {
    const fetchStory = async () => {
      setIsLoading(true);
      setAlertMessage('');

      try {
        const response = await storyService.getStory(storyId);
        
        if (response.success) {
          setStory(response.data);
        } else {
          setAlertSeverity('error');
          setAlertMessage(response.message || 'Failed to load story.');
        }
      } catch (error) {
        setAlertSeverity('error');
        setAlertMessage(error.message || 'An error occurred while loading the story.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStory();
  }, [storyId]);

  const handleCopyContent = () => {
    if (story) {
      navigator.clipboard.writeText(story.content)
        .then(() => {
          setAlertSeverity('success');
          setAlertMessage('Story content copied to clipboard!');
        })
        .catch(() => {
          setAlertSeverity('error');
          setAlertMessage('Failed to copy content. Please try again.');
        });
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: story.title,
        text: `Check out this story: ${story.title}`,
        url: window.location.href,
      })
        .then(() => {
          setAlertSeverity('success');
          setAlertMessage('Story shared successfully!');
        })
        .catch((error) => {
          if (error.name !== 'AbortError') {
            setAlertSeverity('error');
            setAlertMessage('Error sharing story. Please try again.');
          }
        });
    } else {
      navigator.clipboard.writeText(window.location.href)
        .then(() => {
          setAlertSeverity('success');
          setAlertMessage('Story URL copied to clipboard!');
        })
        .catch(() => {
          setAlertSeverity('error');
          setAlertMessage('Failed to copy URL. Please try again.');
        });
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      {alertMessage && (
        <Alert 
          severity={alertSeverity} 
          sx={{ width: '100%', mb: 4 }}
          onClose={() => setAlertMessage('')}
        >
          {alertMessage}
        </Alert>
      )}
      
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 3 }}
      >
        Back
      </Button>
      
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : story ? (
        <Paper
          elevation={3}
          sx={{
            p: { xs: 3, md: 5 },
            backgroundColor: 'background.paper',
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 2 }}>
              {story.title}
            </Typography>
            <Box>
              <IconButton onClick={handleCopyContent} title="Copy content">
                <CopyIcon />
              </IconButton>
              <IconButton onClick={handleShare} title="Share story">
                <ShareIcon />
              </IconButton>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            <Chip 
              label={`By ${story.username}`} 
              variant="outlined" 
              size="small" 
              color="primary"
            />
            <Chip 
              label={`Created: ${formatDate(story.created_at)}`} 
              variant="outlined" 
              size="small"
            />
            {story.tags && story.tags.map((tag) => (
              <Chip 
                key={tag} 
                label={tag} 
                size="small"
                color="secondary"
                variant="outlined"
              />
            ))}
          </Box>
          
          <Divider sx={{ mb: 4 }} />
          
          <Box sx={{ 
            typography: 'body1',
            lineHeight: 1.8,
            '& h1': { fontWeight: 700, mb: 2, mt: 4 },
            '& h2': { fontWeight: 600, mb: 2, mt: 3 },
            '& h3': { fontWeight: 600, mb: 1.5, mt: 2.5 },
            '& p': { mb: 2 },
          }}>
            <ReactMarkdown>
              {story.content}
            </ReactMarkdown>
          </Box>
        </Paper>
      ) : (
        <Alert severity="error">Story not found or has been removed.</Alert>
      )}
    </Container>
  );
};

export default StoryView; 