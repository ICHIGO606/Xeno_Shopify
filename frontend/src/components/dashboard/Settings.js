import React, { useState, useContext } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material';
import {
  Save as SaveIcon,
  Store as StoreIcon
} from '@mui/icons-material';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';

const Settings = () => {
  const { auth } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const [shopifySettings, setShopifySettings] = useState({
    storeDomain: '',
    apiKey: '',
    apiSecret: '',
    accessToken: ''
  });

  const handleShopifyChange = (field, value) => {
    setShopifySettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveShopify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.put(
        'http://localhost:8080/api/settings/shopify',
        {
          shopifyDomain: shopifySettings.storeDomain,
          shopifyAccessToken: shopifySettings.accessToken,
          apiKey: shopifySettings.apiKey,
          apiSecret: shopifySettings.apiSecret
        },
        {
          headers: {
            'Authorization': `Bearer ${auth.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setMessage('Shopify settings saved successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save Shopify settings');
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      // First save the settings
      await axios.put(
        'http://localhost:8080/api/settings/shopify',
        {
          shopifyDomain: shopifySettings.storeDomain,
          shopifyAccessToken: shopifySettings.accessToken,
          apiKey: shopifySettings.apiKey,
          apiSecret: shopifySettings.apiSecret
        },
        {
          headers: {
            'Authorization': `Bearer ${auth.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Then test the connection
      const response = await axios.post(
        'http://localhost:8080/api/settings/test-connection',
        {},
        {
          headers: {
            'Authorization': `Bearer ${auth.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setMessage(`Connection successful! Connected to: ${response.data.shop.name}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Connection test failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      {/* Shopify Integration Settings */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          <StoreIcon sx={{ mr: 1, verticalAlign: 'bottom' }} />
          Shopify Integration
        </Typography>
        <Divider sx={{ mb: 3 }} />
        
        <form onSubmit={handleSaveShopify}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Shopify Store Domain"
                placeholder="your-store.myshopify.com"
                value={shopifySettings.storeDomain}
                onChange={(e) => handleShopifyChange('storeDomain', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="API Key"
                type="password"
                value={shopifySettings.apiKey}
                onChange={(e) => handleShopifyChange('apiKey', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="API Secret"
                type="password"
                value={shopifySettings.apiSecret}
                onChange={(e) => handleShopifyChange('apiSecret', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Access Token"
                type="password"
                value={shopifySettings.accessToken}
                onChange={(e) => handleShopifyChange('accessToken', e.target.value)}
                required
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Shopify Settings'}
            </Button>
            
            <Button
              type="button"
              variant="outlined"
              onClick={handleTestConnection}
              disabled={loading || !shopifySettings.storeDomain || !shopifySettings.accessToken}
            >
              Test Connection
            </Button>
          </Box>

          {message && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {message}
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </form>
      </Paper>

      
    </Box>
  );
};

export default Settings;