# Frontend Integration Guide

How to connect your React frontend to the Joshua Marketplace backend API.

## Configuration

### 1. Set Backend URL

Create/update `frontal/src/config.js`:

```javascript
// src/config.js
export const API_BASE_URL = 
  process.env.NODE_ENV === 'production'
    ? 'https://joshua-marketplace-api.herokuapp.com/api'
    : 'http://localhost:4000/api';

export const API_ENDPOINTS = {
  // Auth
  SIGNUP: `${API_BASE_URL}/auth/signup`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  LOGOUT_ALL_DEVICES: `${API_BASE_URL}/auth/logout-all-devices`,
  DEVICE_SESSIONS: `${API_BASE_URL}/auth/device-sessions`,

  // Products
  PRODUCTS: `${API_BASE_URL}/products`,
  PRODUCT_BY_ID: (id) => `${API_BASE_URL}/products/${id}`,
  PRODUCT_APPROVE: (id) => `${API_BASE_URL}/products/${id}/approve`,
  PRODUCT_REJECT: (id) => `${API_BASE_URL}/products/${id}/reject`,
  PRODUCTS_PENDING: `${API_BASE_URL}/products/admin/pending`,

  // Messages
  MESSAGES: `${API_BASE_URL}/messages`,
  MESSAGES_UNREAD_COUNT: `${API_BASE_URL}/messages/unread-count`,
  MESSAGE_BY_ID: (id) => `${API_BASE_URL}/messages/${id}`,
  MESSAGE_READ: (id) => `${API_BASE_URL}/messages/${id}/read`,
};
```

## Helper Functions

Create `frontal/src/api.js`:

```javascript
import { API_ENDPOINTS } from './config.js';

// Get stored JWT token
function getToken() {
  return localStorage.getItem('token');
}

// Make API request with auth header
async function apiRequest(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Auth API
export const authAPI = {
  async signup(email, firstName, lastName, password, accountType, deviceName) {
    return apiRequest(API_ENDPOINTS.SIGNUP, {
      method: 'POST',
      body: JSON.stringify({
        email,
        firstName,
        lastName,
        password,
        accountType,
        deviceName,
      }),
    });
  },

  async login(email, password, deviceName) {
    return apiRequest(API_ENDPOINTS.LOGIN, {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        deviceName,
      }),
    });
  },

  async logout(sessionId) {
    return apiRequest(API_ENDPOINTS.LOGOUT, {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    });
  },

  async logoutAllDevices() {
    return apiRequest(API_ENDPOINTS.LOGOUT_ALL_DEVICES, {
      method: 'POST',
    });
  },

  async getDeviceSessions() {
    return apiRequest(API_ENDPOINTS.DEVICE_SESSIONS);
  },
};

// Products API
export const productsAPI = {
  async getProducts(filters = {}) {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);

    const url = params.toString() 
      ? `${API_ENDPOINTS.PRODUCTS}?${params}`
      : API_ENDPOINTS.PRODUCTS;

    return apiRequest(url);
  },

  async getProductById(id) {
    return apiRequest(API_ENDPOINTS.PRODUCT_BY_ID(id));
  },

  async createProduct(product) {
    return apiRequest(API_ENDPOINTS.PRODUCTS, {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  async updateProduct(id, product) {
    return apiRequest(API_ENDPOINTS.PRODUCT_BY_ID(id), {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  },

  async deleteProduct(id) {
    return apiRequest(API_ENDPOINTS.PRODUCT_BY_ID(id), {
      method: 'DELETE',
    });
  },

  async getPendingProducts() {
    return apiRequest(API_ENDPOINTS.PRODUCTS_PENDING);
  },

  async approveProduct(id) {
    return apiRequest(API_ENDPOINTS.PRODUCT_APPROVE(id), {
      method: 'PUT',
    });
  },

  async rejectProduct(id, reason) {
    return apiRequest(API_ENDPOINTS.PRODUCT_REJECT(id), {
      method: 'PUT',
      body: JSON.stringify({ reason }),
    });
  },
};

// Messages API
export const messagesAPI = {
  async getMessages(filters = {}) {
    const params = new URLSearchParams();
    if (filters.unreadOnly) params.append('unreadOnly', filters.unreadOnly);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);

    const url = params.toString()
      ? `${API_ENDPOINTS.MESSAGES}?${params}`
      : API_ENDPOINTS.MESSAGES;

    return apiRequest(url);
  },

  async getUnreadCount() {
    return apiRequest(API_ENDPOINTS.MESSAGES_UNREAD_COUNT);
  },

  async sendMessage(recipientEmail, title, content, productImage, productTitle) {
    return apiRequest(API_ENDPOINTS.MESSAGES, {
      method: 'POST',
      body: JSON.stringify({
        recipientEmail,
        title,
        content,
        productImage,
        productTitle,
      }),
    });
  },

  async markAsRead(messageId) {
    return apiRequest(API_ENDPOINTS.MESSAGE_READ(messageId), {
      method: 'PUT',
    });
  },

  async deleteMessage(messageId) {
    return apiRequest(API_ENDPOINTS.MESSAGE_BY_ID(messageId), {
      method: 'DELETE',
    });
  },
};
```

## Update Login Component

In `frontal/src/components/Login.jsx`:

```javascript
import { authAPI } from '../api.js';

export function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const deviceName = getDeviceName(); // Your existing function

  authAPI.login(email, password, deviceName)
    .then((response) => {
      // Store token
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Redirect to dashboard
      window.location.href = '/#/marketplace';
    })
    .catch((error) => {
      alert('Login failed: ' + error.message);
    });
}
```

## Update Product Posting

In marketplace component:

```javascript
import { productsAPI } from '../api.js';

async function handleAddProduct(productData) {
  try {
    const product = {
      title: productData.title,
      description: productData.description,
      price: parseFloat(productData.price),
      category: productData.category,
      subcategory: productData.subcategory,
      images: productData.images, // Array of base64 images
      additionalDetails: productData.additionalDetails,
    };

    const response = await productsAPI.createProduct(product);
    
    if (response.success) {
      alert('Product submitted for approval!');
      // Clear form
      document.getElementById('productForm').reset();
    }
  } catch (error) {
    alert('Error posting product: ' + error.message);
  }
}
```

## Update Products Display

Load products from API instead of localStorage:

```javascript
import { productsAPI } from '../api.js';

async function loadProducts(filters = {}) {
  try {
    const response = await productsAPI.getProducts(filters);
    
    if (response.success) {
      displayProducts(response.products);
    }
  } catch (error) {
    console.error('Failed to load products:', error);
    // Fallback to localStorage if API fails
  }
}
```

## Update Messages

Load messages from API:

```javascript
import { messagesAPI } from '../api.js';

async function loadMessages() {
  try {
    const response = await messagesAPI.getMessages({ limit: 20 });
    
    if (response.success) {
      displayMessages(response.messages);
      
      // Update unread count
      const unreadResponse = await messagesAPI.getUnreadCount();
      updateUnreadBadge(unreadResponse.unreadCount);
    }
  } catch (error) {
    console.error('Failed to load messages:', error);
  }
}
```

## Migration Strategy

### Phase 1: Hybrid Mode
- Keep localStorage as cache
- Fetch from API
- Sync localStorage for offline fallback

```javascript
async function getProducts(filters = {}) {
  try {
    // Try API first
    const response = await productsAPI.getProducts(filters);
    // Update cache
    localStorage.setItem('products', JSON.stringify(response.products));
    return response.products;
  } catch (error) {
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('products') || '[]');
  }
}
```

### Phase 2: API-First
- Remove localStorage sync
- Use API only (with proper error handling)
- Implement loading states

### Phase 3: Advanced
- Add offline mode with service workers
- Implement background sync
- Add data caching strategies

## Testing

### Using cURL

```bash
# Signup
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "Test",
    "lastName": "User",
    "password": "TestPassword123",
    "accountType": "buyer"
  }'

# Save token from response, then test products:
TOKEN="eyJhbGc..."

curl http://localhost:4000/api/products \
  -H "Authorization: Bearer $TOKEN"
```

### Using Postman

1. Import the endpoints from [API Documentation](./README.md)
2. Set environment variable `base_url = http://localhost:4000/api`
3. Test each endpoint
4. Export collection for team sharing

## Troubleshooting

### CORS Error
```
Access to fetch at 'http://localhost:4000/api/products' has been blocked by CORS policy
```

Solution: Check FRONTEND_URL in `.env` matches your frontend URL

### 401 Unauthorized
- Token not sent or expired
- Check Authorization header format: `Bearer <token>`
- Re-login to get new token

### Network Error
- Backend not running - Check `npm run dev`
- Wrong API URL - Check API_BASE_URL in config.js
- Firewall/proxy issue - Check localhost:4000 is accessible

## Performance Optimization

```javascript
// Add request debouncing for search
import { debounce } from './utils.js';

const searchProducts = debounce(async (query) => {
  const response = await productsAPI.getProducts({ search: query });
  displayProducts(response.products);
}, 500); // Wait 500ms after typing stops

// Add pagination
async function loadMoreProducts(page = 1) {
  const response = await productsAPI.getProducts({ page, limit: 20 });
  appendProducts(response.products);
}
```

---

## Next Steps

1. ✓ Backend running
2. ✓ Frontend API helpers configured
3. Update components to use API
4. Test each feature
5. Deploy to production

See [Backend README](./README.md) for full API documentation.
