# Xeno Shopify Analytics App

A comprehensive multi-tenant Shopify analytics application that provides real-time insights and visualizations for Shopify store data with advanced analytics capabilities.

## 🚀 Features

### Core Analytics
- **Multi-tenant Architecture**: Support for multiple Shopify stores with fully isolated data
- **Real-time Dashboard**: Live metrics and visualizations for store performance
- **Customer Analytics**: Detailed customer behavior and purchasing patterns
- **Product Performance**: Track sales, inventory, and product trends
- **Order Analytics**: Comprehensive sales tracking and revenue analysis
- **Abandoned Cart Insights**: Monitor and analyze cart abandonment rates

### Technical Features
- **User Authentication**: Secure JWT-based login with role-based access control
- **Data Synchronization**: Automated import of customers, products, orders, and carts from Shopify
- **RESTful APIs**: Clean, well-documented API endpoints for all operations
- **Responsive Design**: Mobile-friendly interface built with Material-UI
- **Data Visualization**: Interactive charts and graphs using Recharts

## 🛠 Tech Stack

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with Sequelize ORM
- **JWT** authentication with bcrypt password hashing
- **Shopify API** integration with OAuth 2.0
- **Axios** for HTTP requests
- **CORS** enabled for cross-origin requests

### Frontend
- **React** with React Router for navigation
- **Material-UI** component library
- **Recharts** for data visualization
- **Axios** for API communication
- **Context API** for state management

## 📋 Prerequisites

Before you begin, ensure you have:
- Node.js (v14 or higher)
- MySQL database (v8.0 or higher)
- Shopify Partner account
- Shopify store for testing
- Git for version control

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd xeno-shopify-app

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Configuration

1. Create a MySQL database named `xeno_shopify`
2. Update the backend `.env` file with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=xeno_shopify
DB_PORT=3306

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_secure_jwt_secret_here
JWT_EXPIRE=30d

# Shopify API Configuration
SHOPIFY_API_KEY=your_shopify_api_key
SHOPIFY_API_SECRET=your_shopify_api_secret
SHOPIFY_SCOPES=read_customers,read_products,read_orders,read_checkouts
```

### 3. Database Initialization

```bash
# Initialize database with default admin user
cd backend
node scripts/initDb.js
```

### 4. Start the Application

```bash
# Terminal 1: Start backend server (port 5000)
cd backend
npm start

# Terminal 2: Start frontend development server (port 3000)
cd frontend
npm start
```

### 5. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🔐 Default Login Credentials

After database initialization, use these credentials to log in:

- **Admin Account**:
  - Email: admin@example.com
  - Password: password123
  - Role: Administrator (full access)

## 🛍 Shopify Integration Guide

### 1. Get Shopify API Credentials

1. Log in to your Shopify Partner account
2. Create a new app in your partner dashboard
3. Configure the app with these settings:
   - **App URL**: http://localhost:3000
   - **Allowed redirection URL(s)**: http://localhost:8080/api/auth/shopify/callback
   - **Required scopes**: read_customers, read_products, read_orders, read_checkouts

### 2. Connect Your Store

1. Log in to the Xeno app as admin
2. Navigate to Settings → Shopify Integration
3. Enter your:
   - Shopify store domain (e.g., your-store.myshopify.com)
   - API Key from your Shopify app
   - API Secret from your Shopify app
   - Access Token (if using private app)
4. Click "Save Shopify Settings" to store your credentials
5. Click "Test Connection" to verify your credentials work with Shopify API

### 3. Sync Your Data

1. Go to the "Sync Data" page
2. Click "Sync Now" to import:
   - Customers
   - Products  
   - Orders
   - Abandoned carts
3. Data syncs automatically every 24 hours

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Data Ingestion
- `POST /api/ingestion/customers` - Sync customers from Shopify
- `POST /api/ingestion/products` - Sync products from Shopify
- `POST /api/ingestion/orders` - Sync orders from Shopify
- `POST /api/ingestion/carts` - Sync abandoned carts

### Analytics
- `GET /api/analytics/summary` - Get dashboard summary
- `GET /api/analytics/customers` - Customer analytics
- `GET /api/analytics/products` - Product analytics
- `GET /api/analytics/orders` - Order analytics

### Settings Management
- `GET /api/settings/shopify` - Get current Shopify settings
- `PUT /api/settings/shopify` - Update Shopify credentials (domain, API key, secret, access token)
- `POST /api/settings/test-connection` - Test Shopify API connection with current credentials

## 🏗 Project Structure

```
xeno-shopify-app/
├── backend/
│   ├── config/          # Database configuration
│   ├── models/          # Sequelize data models
│   ├── routes/          # Express route handlers
│   ├── middleware/      # Custom middleware
│   ├── services/        # Business logic services
│   ├── utils/           # Utility functions
│   ├── scripts/         # Database and utility scripts
│   ├── server.js        # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── context/     # React context providers
│   │   ├── App.js       # Main App component
│   │   └── index.js     # Entry point
│   └── package.json
└── README.md
```

## 🔧 Development Scripts

The backend includes several utility scripts:

- `scripts/initDb.js` - Initialize database with default data
- `scripts/debug-api.js` - Test Shopify API connectivity
- `scripts/check-scopes.js` - Verify API permissions
- `scripts/test-orders-ingestion.js` - Test order synchronization
- `scripts/debug-analytics.js` - Debug analytics calculations

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Verify MySQL is running
   - Check `.env` database credentials
   - Ensure database `xeno_shopify` exists

2. **Shopify API Errors**
   - Verify API credentials in Settings
   - Check required scopes are enabled
   - Ensure store domain is correct

3. **Authentication Issues**
   - Check JWT_SECRET in `.env`
   - Verify token expiration settings

4. **CORS Errors**
   - Ensure backend is running on port 8080
   - Frontend should connect to http://localhost:8080

### Debug Mode

Enable debug logging by setting `NODE_ENV=development` in your `.env` file.

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support and questions:
- Check the troubleshooting section above
- Review the script utilities for debugging
- Ensure all prerequisites are met

---

**Happy analyzing!** 🎯