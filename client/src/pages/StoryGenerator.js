import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  IconButton,
  Card,
  CardContent,
} from '@mui/material';
import {
  AutoStories as StoryIcon,
  Psychology as AIIcon,
  Save as SaveIcon,
  Refresh as RefreshIcon,
  ContentCopy as CopyIcon,
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import { storyService } from '../services/mockApi';

const StoryGenerator = ({ user }) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [generatedStory, setGeneratedStory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState('info');

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    if (titleError) {
      setTitleError('');
    }
  };

  const handleGenerateStory = async () => {
    if (!title.trim()) {
      setTitleError('Please enter a title for your story');
      return;
    }

    setIsLoading(true);
    setAlertMessage('');
    setGeneratedStory(null);

    try {
      const response = await storyService.generateStory(title, user.user_id);
      
      if (response.success) {
        setGeneratedStory(response.data);
        setAlertSeverity('success');
        setAlertMessage('Story generated successfully!');
      } else {
        setAlertSeverity('error');
        setAlertMessage(response.message || 'Failed to generate story. Please try again.');
      }
    } catch (error) {
      setAlertSeverity('error');
      setAlertMessage(error.message || 'An error occurred during story generation.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveStory = async () => {
    if (!generatedStory) {
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await storyService.saveStory({
        story_id: generatedStory.story_id,
        user_id: user.user_id,
        title: generatedStory.title,
        content: generatedStory.content,
      });
      
      if (response.success) {
        setAlertSeverity('success');
        setAlertMessage('Story saved successfully!');
        navigate(`/story/${generatedStory.story_id}`);
      } else {
        setAlertSeverity('error');
        setAlertMessage(response.message || 'Failed to save story. Please try again.');
      }
    } catch (error) {
      setAlertSeverity('error');
      setAlertMessage(error.message || 'An error occurred while saving the story.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyContent = () => {
    if (generatedStory) {
      navigator.clipboard.writeText(generatedStory.content)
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

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Grid container spacing={4}>
        {/* Input Section */}
        <Grid item xs={12} md={5}>
          <Paper
            elevation={3}
            sx={{
              p: 4,
              backgroundColor: 'background.paper',
              borderRadius: 2,
              height: '100%',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <AIIcon color="primary" sx={{ fontSize: 30, mr: 1 }} />
              <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
                Story Generator
              </Typography>
            </Box>
            
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Enter a title and our AI will craft a unique story for you. The more
              descriptive your title, the more detailed your story will be.
            </Typography>
            
            {alertMessage && (
              <Alert 
                severity={alertSeverity} 
                sx={{ width: '100%', mb: 3 }}
                onClose={() => setAlertMessage('')}
              >
                {alertMessage}
              </Alert>
            )}
            
            <TextField
              fullWidth
              label="Enter a story title"
              variant="outlined"
              value={title}
              onChange={handleTitleChange}
              error={!!titleError}
              helperText={titleError}
              disabled={isLoading}
              sx={{ mb: 3 }}
              inputProps={{ maxLength: 100 }}
            />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<StoryIcon />}
                onClick={handleGenerateStory}
                disabled={isLoading}
                sx={{ py: 1.5, px: 3, position: 'relative' }}
              >
                {isLoading ? (
                  <CircularProgress
                    size={24}
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      marginTop: '-12px',
                      marginLeft: '-12px',
                    }}
                  />
                ) : (
                  'Generate Story'
                )}
              </Button>
              
              {generatedStory && (
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<RefreshIcon />}
                  onClick={() => setGeneratedStory(null)}
                  disabled={isLoading}
                  sx={{ py: 1.5, px: 3 }}
                >
                  New Story
                </Button>
              )}
            </Box>
            
            <Divider sx={{ mb: 3 }}>
              <Chip label="Story Samples" />
            </Divider>
            
            <Grid container spacing={2}>
              {['The Lost City', 'Midnight Whispers', 'The Time Traveler\'s Journey'].map((sampleTitle) => (
                <Grid item xs={12} key={sampleTitle}>
                  <Card
                    variant="outlined"
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 2,
                      },
                    }}
                    onClick={() => {
                      setTitle(sampleTitle);
                      setTitleError('');
                    }}
                  >
                    <CardContent>
                      <Typography variant="subtitle1">{sampleTitle}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
        
        {/* Generated Story Section */}
        <Grid item xs={12} md={7}>
          <Paper
            elevation={3}
            sx={{
              p: 4,
              backgroundColor: 'background.paper',
              borderRadius: 2,
              minHeight: '70vh',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {generatedStory ? (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
                    {generatedStory.title}
                  </Typography>
                  <Box>
                    <IconButton onClick={handleCopyContent} title="Copy content">
                      <CopyIcon />
                    </IconButton>
                    <IconButton onClick={handleSaveStory} title="Save story" disabled={isLoading}>
                      <SaveIcon />
                    </IconButton>
                  </Box>
                </Box>
                
                <Divider sx={{ mb: 3 }} />
                
                <Box sx={{ 
                  flex: 1, 
                  overflow: 'auto', 
                  pr: 2,
                  typography: 'body1',
                  '& h1': { fontWeight: 700, mb: 2 },
                  '& h2': { fontWeight: 600, mb: 1.5 },
                  '& p': { mb: 2 },
                }}>
                  <ReactMarkdown>
                    {generatedStory.content}
                  </ReactMarkdown>
                </Box>
              </>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: 'text.secondary',
                }}
              >
                <StoryIcon sx={{ fontSize: 80, opacity: 0.5, mb: 3 }} />
                <Typography variant="h6" align="center">
                  Enter a title and click "Generate Story" to create your masterpiece
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StoryGenerator; 