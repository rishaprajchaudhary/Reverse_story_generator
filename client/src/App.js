import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Import pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import StoryGenerator from './pages/StoryGenerator';
import StoryView from './pages/StoryView';
import NotFound from './pages/NotFound';

// Import components
import Header from './components/Header';

// Use the mock API instead of the real API
import { authService } from './services/api';
// import { authService } from './services/mockApi';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#9c27b0',
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
    h4: {
      fontWeight: 500,
    },
    button: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.2)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(45deg, #9c27b0 30%, #d500f9 90%)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(90deg, rgba(35,35,35,0.95) 0%, rgba(16,16,16,0.95) 100%)',
          backdropFilter: 'blur(8px)',
        },
      },
    },
  },
});

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Check if user is logged in on component mount
  useEffect(() => {
    // First check sessionStorage (for current session)
    const sessionUser = sessionStorage.getItem('user');
    // Then check localStorage (for remembered logins)
    const storedUser = localStorage.getItem('user');
    
    if (sessionUser) {
      try {
        const parsedUser = JSON.parse(sessionUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
        
        // Verify user session is still valid with a backend check
        authService.verifySession(parsedUser.user_id)
          .catch(() => {
            // If verification fails, log the user out
            handleLogout();
          });
      } catch (error) {
        console.error('Error parsing user data from sessionStorage:', error);
        sessionStorage.removeItem('user');
      }
    } else if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
        setRememberMe(true);
        
        // Also set in sessionStorage for current session
        sessionStorage.setItem('user', storedUser);
        
        // Verify user session is still valid with a backend check
        authService.verifySession(parsedUser.user_id)
          .catch(() => {
            // If verification fails, log the user out
            handleLogout();
          });
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        localStorage.removeItem('user');
      }
    }
  }, []);
  
  // Login handler
  const handleLogin = (userData, remember = false) => {
    setUser(userData);
    setIsAuthenticated(true);
    setRememberMe(remember);
    
    // Always store in sessionStorage for the current session
    sessionStorage.setItem('user', JSON.stringify(userData));
    
    // If "remember me" is checked, also store in localStorage
    if (remember) {
      localStorage.setItem('user', JSON.stringify(userData));
    }
  };
  
  // Logout handler
  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setRememberMe(false);
    
    // Clear both storage options
    sessionStorage.removeItem('user');
    localStorage.removeItem('user');
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Router>
        <Header isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />
          } />
          <Route path="/dashboard" element={
            isAuthenticated ? <Dashboard user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/generate" element={
            isAuthenticated ? <StoryGenerator user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/story/:storyId" element={<StoryView />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
