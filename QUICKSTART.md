# Quick Start Guide

Get the Joshua Marketplace backend running in 5 minutes.

## Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org)
- **MongoDB** - Either:
  - Local: Install [MongoDB Community](https://www.mongodb.com/try/download/community)
  - Cloud: Free tier at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Recommended)

## Step 1: Install Dependencies (1 minute)

```bash
cd backend
npm install
```

## Step 2: Configure Environment (1 minute)

### Option A: Local MongoDB

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env`:
   ```
   PORT=4000
   NODE_ENV=development
   DATABASE_URL=mongodb://localhost:27017
   DB_NAME=joshua_marketplace
   JWT_SECRET=your-secret-key-here
   JWT_EXPIRES_IN=7d
   ```

3. Start MongoDB:
   ```bash
   mongod
   ```

### Option B: MongoDB Atlas Cloud (Recommended)

1. Create free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get connection string (should look like: `mongodb+srv://username:password@cluster.mongodb.net`)
4. Copy `.env.example` to `.env` and set:
   ```
   DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net
   DB_NAME=joshua_marketplace
   JWT_SECRET=your-secret-key-here
   ```

## Step 3: Start the Server (1 minute)

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

You should see:
```
✓ Database connected successfully
✓ Server running on http://localhost:4000
✓ Environment: development

Available endpoints:
  POST   /api/auth/signup
  POST   /api/auth/login
  ...
```

## Step 4: Test the API (1 minute)

### Health Check
```bash
curl http://localhost:4000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Create Account
```bash
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "Test",
    "lastName": "User",
    "password": "TestPassword123",
    "accountType": "buyer",
    "deviceName": "Test Device"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "eyJhbGc...",
  "user": {
    "email": "test@example.com",
    "firstName": "Test",
    "accountType": "buyer"
  }
}
```

## Step 5: Connect Frontend

In your frontend code, update API URLs:

```javascript
// Old (localStorage only)
// const data = JSON.parse(localStorage.getItem('cart'));

// New (with backend)
const BACKEND_URL = 'http://localhost:4000/api';

async function getProducts() {
  const response = await fetch(`${BACKEND_URL}/products`);
  return await response.json();
}
```

## Troubleshooting

### Port Already in Use
```bash
# Change port in .env
PORT=5000

# Or kill process using port 4000
lsof -ti:4000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :4000   # Windows
```

### Database Connection Failed

1. **Local MongoDB**: Check if `mongod` is running
2. **Atlas**: Verify connection string is correct and IP is whitelisted
3. Check `.env` DATABASE_URL is set correctly

### Module Not Found

```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. ✓ Backend running
2. Update frontend to use backend API
3. Test signup/login flow
4. Set up admin approval workflow
5. Deploy to production

## Important Notes

- **JWT_SECRET**: Change this to a strong random string for production
- **FRONTEND_URL**: Update to your actual frontend URL
- **MongoDB**: Use strong credentials for production
- **Node.js**: Keep updated for security patches

---

Need help? Check [README.md](./README.md) for full API documentation.
