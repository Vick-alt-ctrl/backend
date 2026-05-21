# Joshua Marketplace Backend API

Complete Express.js backend for the Joshua Luxury Store Marketplace platform.

## Project Structure

```
backend/
├── config/
│   └── database.js           # MongoDB connection setup
├── controllers/
│   ├── authController.js     # Authentication logic (signup, login, device sessions)
│   ├── productController.js  # Product management (CRUD, admin approval)
│   └── messageController.js  # Messaging system
├── middleware/
│   ├── auth.js              # JWT authentication & token generation
│   └── errorHandler.js      # Global error handling
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── productRoutes.js     # Product endpoints
│   └── messageRoutes.js     # Message endpoints
├── utils/
│   └── validators.js        # Input validation functions
├── server.js                # Main Express app
├── package.json             # Dependencies
├── .env                     # Environment variables (local)
├── .env.example             # Environment template
└── README.md               # This file
```

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update values:

```bash
# Database
DATABASE_URL=mongodb://localhost:27017
DB_NAME=joshua_marketplace

# JWT
JWT_SECRET=your-secure-secret-key
JWT_EXPIRES_IN=7d

# Server
PORT=4000
NODE_ENV=development

# Frontend URLs
FRONTEND_URL=http://localhost:5173
FRONTEND_URL_PRODUCTION=https://joshua-marketplace.netlify.app
```

### 3. Ensure MongoDB is Running

```bash
# Start MongoDB locally
mongod

# Or connect to MongoDB Atlas cloud database
```

### 4. Start the Server

#### Development Mode (with hot reload)

```bash
npm run dev
```

#### Production Mode

```bash
npm start
```

The server will start on `http://localhost:4000`

## API Documentation

### Base URL
```
http://localhost:4000/api
```

### Health Check

```
GET /api/health
```

Returns: `{ status: "healthy", timestamp: "..." }`

---

## Authentication Endpoints

### 1. Signup

```http
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "password": "SecurePass123",
  "accountType": "buyer",
  "phone": "+2348012345678",
  "deviceName": "Chrome on Windows"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "eyJhbGc...",
  "user": {
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "accountType": "buyer"
  }
}
```

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

### 2. Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "deviceName": "Safari on iPhone"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "accountType": "buyer"
  }
}
```

### 3. Logout

```http
POST /api/auth/logout
Authorization: Bearer <token>
Content-Type: application/json

{
  "sessionId": "1698765432123-abc123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### 4. Logout from All Devices

```http
POST /api/auth/logout-all-devices
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out from all devices"
}
```

### 5. Get Device Sessions

```http
GET /api/auth/device-sessions
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "sessions": [
    {
      "_id": "...",
      "email": "user@example.com",
      "sessionId": "1698765432123-abc123",
      "deviceName": "Chrome on Windows",
      "lastSeen": "2024-01-15T10:30:00Z",
      "active": true,
      "createdAt": "2024-01-15T09:00:00Z"
    }
  ]
}
```

---

## Product Endpoints

### 1. Create Product

```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Luxury Gold Watch",
  "description": "Premium Swiss-made watch with gold plating",
  "price": 25000,
  "category": "Accessories",
  "subcategory": "Watches",
  "images": [
    "data:image/jpeg;base64,/9j/4AAQSkZJ..."
  ],
  "additionalDetails": {
    "brand": "Rolex",
    "material": "Gold",
    "warranty": "2 years"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully and pending approval",
  "product": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Luxury Gold Watch",
    "price": 25000,
    "status": "Pending",
    "userEmail": "user@example.com",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### 2. Get Products

```http
GET /api/products?category=Accessories&page=1&limit=10&search=watch
```

**Response (200):**
```json
{
  "success": true,
  "products": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Luxury Gold Watch",
      "price": 25000,
      "status": "Approved",
      "category": "Accessories",
      "userEmail": "seller@example.com",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 45,
    "page": 1,
    "limit": 10,
    "pages": 5
  }
}
```

### 3. Get Product by ID

```http
GET /api/products/507f1f77bcf86cd799439011
```

**Response (200):**
```json
{
  "success": true,
  "product": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Luxury Gold Watch",
    "description": "Premium Swiss-made watch with gold plating",
    "price": 25000,
    "category": "Accessories",
    "images": ["data:image/jpeg;base64,..."],
    "status": "Approved",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### 4. Update Product

```http
PUT /api/products/507f1f77bcf86cd799439011
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 23000,
  "description": "Updated description"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product updated and resubmitted for approval",
  "modifiedCount": 1
}
```

### 5. Delete Product

```http
DELETE /api/products/507f1f77bcf86cd799439011
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

### 6. Get Pending Products (Admin Only)

```http
GET /api/products/admin/pending
Authorization: Bearer <admin-token>
```

**Response (200):**
```json
{
  "success": true,
  "products": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "New Product",
      "status": "Pending",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### 7. Approve Product (Admin Only)

```http
PUT /api/products/507f1f77bcf86cd799439011/approve
Authorization: Bearer <admin-token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product approved"
}
```

### 8. Reject Product (Admin Only)

```http
PUT /api/products/507f1f77bcf86cd799439011/reject
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "reason": "Inappropriate content"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product rejected"
}
```

---

## Message Endpoints

### 1. Send Message

```http
POST /api/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "recipientEmail": "buyer@example.com",
  "title": "Interested in your product",
  "content": "I am interested in buying your luxury watch...",
  "productImage": "data:image/jpeg;base64,...",
  "productTitle": "Luxury Gold Watch"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "messageId": "507f1f77bcf86cd799439011"
}
```

### 2. Get Messages

```http
GET /api/messages?unreadOnly=false&page=1&limit=10
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "messages": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "senderEmail": "buyer@example.com",
      "title": "Interested in your product",
      "content": "I am interested in buying...",
      "productTitle": "Luxury Gold Watch",
      "read": false,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "limit": 10,
    "pages": 2
  }
}
```

### 3. Get Unread Count

```http
GET /api/messages/unread-count
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "unreadCount": 3
}
```

### 4. Mark Message as Read

```http
PUT /api/messages/507f1f77bcf86cd799439011/read
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Message marked as read"
}
```

### 5. Delete Message

```http
DELETE /api/messages/507f1f77bcf86cd799439011
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Message deleted successfully"
}
```

---

## Error Handling

All errors return consistent JSON format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": {}
}
```

### Common Status Codes

- **400** - Bad Request (validation error)
- **401** - Unauthorized (missing/invalid token)
- **403** - Forbidden (insufficient permissions)
- **404** - Not Found
- **409** - Conflict (e.g., email already exists)
- **500** - Internal Server Error

---

## Database Schema

### Users Collection

```json
{
  "_id": ObjectId,
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "password": "hashed_password",
  "phone": "+2348012345678",
  "accountType": "buyer|seller",
  "profilePicture": "base64_image",
  "status": "active|inactive",
  "createdAt": ISODate,
  "updatedAt": ISODate
}
```

### Products Collection

```json
{
  "_id": ObjectId,
  "title": "Product Title",
  "description": "Description",
  "price": 25000,
  "category": "Category",
  "subcategory": "Subcategory",
  "images": ["base64_images"],
  "additionalDetails": {},
  "userEmail": "seller@example.com",
  "userName": "John",
  "status": "Pending|Approved|Rejected",
  "rejectionReason": "",
  "createdAt": ISODate,
  "updatedAt": ISODate
}
```

### Device Sessions Collection

```json
{
  "_id": ObjectId,
  "userId": "ObjectId",
  "email": "user@example.com",
  "sessionId": "timestamp-randomstring",
  "deviceName": "Chrome on Windows",
  "lastSeen": ISODate,
  "active": true|false,
  "createdAt": ISODate
}
```

### Messages Collection

```json
{
  "_id": ObjectId,
  "senderEmail": "sender@example.com",
  "recipientEmail": "recipient@example.com",
  "title": "Message Title",
  "content": "Message Content",
  "productImage": "base64_image",
  "productTitle": "Product Title",
  "read": true|false,
  "createdAt": ISODate
}
```

---

## Deployment

### Environment Variables for Production

Update `.env` with production values:

```
NODE_ENV=production
PORT=5000
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net
JWT_SECRET=very-long-secure-secret-key
FRONTEND_URL_PRODUCTION=https://joshua-marketplace.netlify.app
```

### Deploy to Heroku

```bash
heroku create joshua-marketplace-api
git push heroku main
heroku config:set DATABASE_URL=mongodb+srv://...
heroku config:set JWT_SECRET=...
```

### Deploy to Render

Push to GitHub and connect Render to your repository.

---

## Development Commands

```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start

# Run tests (when added)
npm test
```

---

## Next Steps

1. **Connect Frontend**: Update API URLs in frontend to `http://localhost:4000/api`
2. **Add Order Management**: Create order endpoints for purchases
3. **Add Review System**: Create product review endpoints
4. **Add Payment Gateway**: Integrate Paystack/Flutterwave
5. **Add Email Notifications**: Send emails on order, messages, etc.
6. **Add Search Optimization**: Add full-text search indexes
7. **Add Rate Limiting**: Protect endpoints from abuse

---

## Support

For issues or questions, check the endpoint documentation above or review the controller files for implementation details.
