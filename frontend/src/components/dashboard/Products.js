import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  CircularProgress,
  Chip,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  CardMedia,
} from '@mui/material';
import {
  Search as SearchIcon,
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all products and top products by performance
        const token = localStorage.getItem('token');
        const productPerformanceRes = await axios.get('http://localhost:8080/api/analytics/product-performance', { 
          withCredentials: true,
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        // Use the same data for both products and top products
        setProducts(productPerformanceRes.data);
        setTopProducts(productPerformanceRes.data.slice(0, 5)); // Take top 5 for the chart

        setLoading(false);
      } catch (err) {
        console.error('Error fetching product data:', err);
        setError('Failed to load product data. Please try again later.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  // Filter products based on search term
  const filteredProducts = products.filter((product) => {
    const searchString = searchTerm.toLowerCase();
    return (
      product.title?.toLowerCase().includes(searchString) ||
      product.vendor?.toLowerCase().includes(searchString) ||
      product.productType?.toLowerCase().includes(searchString)
    );
  });

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error" variant="h6">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" gutterBottom>
        Product Analytics
      </Typography>

      <Grid container spacing={3}>
        {/* Top Products Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Top Selling Products
            </Typography>
            <Box sx={{ height: 300, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topProducts}
                  margin={{
                    top: 20,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="title" />
                  <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="unitsSold" name="Units Sold" fill="#8884d8" />
                  <Bar yAxisId="right" dataKey="revenue" name="Revenue" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Product Stats */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Product Statistics
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1">
                <strong>Total Products:</strong> {products.length}
              </Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                <strong>Average Price:</strong> {products.length > 0 ? 
                  formatCurrency(products.reduce((sum, product) => sum + parseFloat(product.price || 0), 0) / products.length) : formatCurrency(0)}
              </Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                <strong>Total Inventory Value:</strong> {formatCurrency(products.reduce((sum, product) => {
                  const price = parseFloat(product.price || 0);
                  const inventory = parseInt(product.inventoryQuantity || 0);
                  return sum + (price * inventory);
                }, 0))}
              </Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                <strong>Out of Stock Products:</strong> {products.filter(product => parseInt(product.inventoryQuantity || 0) === 0).length}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Top Products Cards */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Best Sellers
            </Typography>
            <Grid container spacing={2}>
              {topProducts.slice(0, 3).map((product) => (
                <Grid item xs={12} sm={4} key={product.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardMedia
                      component="img"
                      height="140"
                      image={product.imageUrl || 'https://via.placeholder.com/150'}
                      alt={product.title}
                    />
                    <CardContent>
                      <Typography gutterBottom variant="h6" component="div" noWrap>
                        {product.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {formatCurrency(product.price || 0)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Units Sold:</strong> {product.unitsSold}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Revenue:</strong> {formatCurrency(product.revenue || 0)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Product Table */}
        <Grid item xs={12}>
          <Paper sx={{ width: '100%' }}>
            <Box sx={{ p: 2 }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search products..."
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Image</TableCell>
                    <TableCell>Product</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Inventory</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Vendor</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProducts
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <Box sx={{ width: 50, height: 50 }}>
                            <img 
                              src={product.imageUrl || 'https://via.placeholder.com/50'} 
                              alt={product.title}
                              style={{ 
                                width: '100%', 
                                height: '100%', 
                                objectFit: 'cover',
                                borderRadius: 4
                              }}
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/50';
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <InventoryIcon sx={{ mr: 1, color: 'primary.main' }} />
                            {product.title}
                          </Box>
                        </TableCell>
                        <TableCell>{formatCurrency(product.price || 0)}</TableCell>
                        <TableCell>{product.inventoryQuantity || 0}</TableCell>
                        <TableCell>{product.productType || 'N/A'}</TableCell>
                        <TableCell>{product.vendor || 'N/A'}</TableCell>
                        <TableCell>
                          <Chip 
                            label={parseInt(product.inventoryQuantity || 0) > 0 ? "In Stock" : "Out of Stock"} 
                            color={parseInt(product.inventoryQuantity || 0) > 0 ? "success" : "error"}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredProducts.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Products;