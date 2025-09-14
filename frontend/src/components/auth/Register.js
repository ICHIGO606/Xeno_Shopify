import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TextField, Button, Typography, Container, Box, Paper, Alert, MenuItem, Select, InputLabel, FormControl } from '@mui/material';
import axios from 'axios';

const Register = ({ setAuth }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password2: '',
    tenantId: ''
  });
  const [tenants, setTenants] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingTenants, setLoadingTenants] = useState(true);
  const navigate = useNavigate();

  const { name, email, password, password2, tenantId } = formData;

  // Fetch tenants on component mount
  React.useEffect(() => {
    const fetchTenants = async () => {
      try {
        // In a real app, this would be an API call to get available tenants
        // For demo purposes, we'll use a hardcoded tenant
        setTenants([{ id: 1, name: 'Demo Store' }]);
        setLoadingTenants(false);
      } catch (err) {
        console.error('Error fetching tenants:', err);
        setLoadingTenants(false);
      }
    };

    fetchTenants();
  }, []);

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    setError('');

    if (password !== password2) {
      setError('Passwords do not match');
      return;
    }

    if (!tenantId) {
      setError('Please select a store');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post('http://localhost:8080/api/auth/register', {
        name,
        email,
        password,
        tenantId: parseInt(tenantId)
      }, { withCredentials: true });

      // After successful registration, log the user in
      const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
        email,
        password
      }, { withCredentials: true });

      // Save token to localStorage
      localStorage.setItem('token', loginRes.data.token);
      localStorage.setItem('user', JSON.stringify(loginRes.data.user));
      
      // Set auth context
      setAuth({
        token: loginRes.data.token,
        isAuthenticated: true,
        user: loginRes.data.user,
        loading: false
      });

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Typography component="h1" variant="h5" align="center" gutterBottom>
            Sign Up
          </Typography>
          
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          
          <Box component="form" onSubmit={onSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="name"
              label="Full Name"
              name="name"
              autoComplete="name"
              autoFocus
              value={name}
              onChange={onChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              value={email}
              onChange={onChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              value={password}
              onChange={onChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password2"
              label="Confirm Password"
              type="password"
              id="password2"
              value={password2}
              onChange={onChange}
            />
            <FormControl fullWidth margin="normal">
              <InputLabel id="tenant-label">Select Store</InputLabel>
              <Select
                labelId="tenant-label"
                id="tenantId"
                name="tenantId"
                value={tenantId}
                label="Select Store"
                onChange={onChange}
                disabled={loadingTenants}
              >
                {tenants.map(tenant => (
                  <MenuItem key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? 'Signing up...' : 'Sign Up'}
            </Button>
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body2">
                Already have an account?{' '}
                <Link to="/login" style={{ textDecoration: 'none' }}>
                  Sign In
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register;