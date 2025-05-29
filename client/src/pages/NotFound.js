import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
} from '@mui/material';
import { SentimentVeryDissatisfied as SadIcon } from '@mui/icons-material';

const NotFound = () => {
  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper
        elevation={3}
        sx={{
          p: 5,
          textAlign: 'center',
          borderRadius: 2,
          backgroundColor: 'background.paper',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            height: '200px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mb: 4,
          }}
        >
          <Typography
            variant="h1"
            component="div"
            sx={{
              fontWeight: 900,
              fontSize: { xs: '100px', md: '150px' },
              background: 'linear-gradient(45deg, #9c27b0 30%, #f50057 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              position: 'relative',
              zIndex: 1,
            }}
          >
            404
          </Typography>
          <SadIcon
            sx={{
              fontSize: { xs: '80px', md: '120px' },
              position: 'absolute',
              opacity: 0.1,
              color: 'text.primary',
            }}
          />
        </Box>
        
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: 700, mb: 2 }}
        >
          Page Not Found
        </Typography>
        
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ mb: 4, maxWidth: '600px', mx: 'auto' }}
        >
          Oops! The page you are looking for seems to have vanished into
          the depths of imagination. Perhaps it's part of an unwritten story?
        </Typography>
        
        <Button
          component={RouterLink}
          to="/"
          variant="contained"
          size="large"
          sx={{ py: 1.5, px: 4 }}
        >
          Return Home
        </Button>
      </Paper>
    </Container>
  );
};

export default NotFound;

 