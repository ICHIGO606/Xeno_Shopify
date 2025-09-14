import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import {
  Sync as SyncIcon,
  People as PeopleIcon,
  ShoppingCart as CartIcon,
  Inventory as InventoryIcon,
  ShoppingBasket as BasketIcon,
} from '@mui/icons-material';
import axios from 'axios';

const SyncCard = ({ title, description, icon, onSync, loading, lastSync }) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box sx={{ mr: 2, color: 'primary.main' }}>{icon}</Box>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" paragraph>
          {description}
        </Typography>
        {lastSync && (
          <Typography variant="caption" color="text.secondary">
            Last synced: {new Date(lastSync).toLocaleString()}
          </Typography>
        )}
      </CardContent>
      <CardActions>
        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SyncIcon />}
          onClick={onSync}
          disabled={loading}
          fullWidth
        >
          {loading ? 'Syncing...' : 'Sync Now'}
        </Button>
      </CardActions>
    </Card>
  );
};

const SyncData = () => {
  const [syncStatus, setSyncStatus] = useState({
    customers: { loading: false, error: null, lastSync: null },
    products: { loading: false, error: null, lastSync: null },
    orders: { loading: false, error: null, lastSync: null },
    carts: { loading: false, error: null, lastSync: null },
    all: { loading: false, error: null, lastSync: null },
  });
  const [globalSuccess, setGlobalSuccess] = useState(null);

  const handleSync = async (type) => {
    // Reset any previous success message
    setGlobalSuccess(null);
    
    // Update loading state
    setSyncStatus(prev => ({
      ...prev,
      [type]: { ...prev[type], loading: true, error: null }
    }));

    try {
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required. Please log in again.');
      }

      // Make API call to sync data with authentication
      const endpoint = type === 'all' ? 'all' : 
                      type === 'carts' ? 'abandoned-carts' : type;
      
      await axios.post(`http://localhost:8080/api/ingestion/${endpoint}`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-auth-token': token
        }
      });
      
      // Update success state
      setSyncStatus(prev => ({
        ...prev,
        [type]: { loading: false, error: null, lastSync: new Date() }
      }));
      
      setGlobalSuccess(`Successfully synchronized ${type === 'all' ? 'all data' : type}!`);
    } catch (err) {
      console.error(`Error syncing ${type}:`, err);
      
      // Update error state
      setSyncStatus(prev => ({
        ...prev,
        [type]: { 
          ...prev[type], 
          loading: false, 
          error: err.response?.data?.message || err.message || `Failed to sync ${type}. Please try again.`
        }
      }));
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" gutterBottom>
        Data Synchronization
      </Typography>
      
      {globalSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {globalSuccess}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="body1" paragraph>
          Manually synchronize your Shopify store data with the Xeno analytics platform. 
          You can sync individual data types or all data at once.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          size="large"
          startIcon={syncStatus.all.loading ? <CircularProgress size={24} color="inherit" /> : <SyncIcon />}
          onClick={() => handleSync('all')}
          disabled={syncStatus.all.loading}
          sx={{ mb: 2 }}
        >
          {syncStatus.all.loading ? 'Syncing All Data...' : 'Sync All Data'}
        </Button>
        
        {syncStatus.all.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {syncStatus.all.error}
          </Alert>
        )}
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <SyncCard
            title="Customers"
            description="Sync customer profiles, contact information, and purchase history from your Shopify store."
            icon={<PeopleIcon />}
            onSync={() => handleSync('customers')}
            loading={syncStatus.customers.loading}
            lastSync={syncStatus.customers.lastSync}
          />
          {syncStatus.customers.error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {syncStatus.customers.error}
            </Alert>
          )}
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SyncCard
            title="Products"
            description="Sync product catalog, inventory levels, and product metadata from your Shopify store."
            icon={<InventoryIcon />}
            onSync={() => handleSync('products')}
            loading={syncStatus.products.loading}
            lastSync={syncStatus.products.lastSync}
          />
          {syncStatus.products.error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {syncStatus.products.error}
            </Alert>
          )}
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SyncCard
            title="Orders"
            description="Sync order history, line items, fulfillment status, and payment information from your Shopify store."
            icon={<CartIcon />}
            onSync={() => handleSync('orders')}
            loading={syncStatus.orders.loading}
            lastSync={syncStatus.orders.lastSync}
          />
          {syncStatus.orders.error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {syncStatus.orders.error}
            </Alert>
          )}
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SyncCard
            title="Abandoned Carts"
            description="Sync abandoned checkout data to analyze potential lost sales and customer behavior."
            icon={<BasketIcon />}
            onSync={() => handleSync('carts')}
            loading={syncStatus.carts.loading}
            lastSync={syncStatus.carts.lastSync}
          />
          {syncStatus.carts.error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {syncStatus.carts.error}
            </Alert>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default SyncData;