# Admin Panel Login System

## Overview
This admin panel includes a complete authentication system with a login page and protected routes.

## Features

### Login Page (`/login`)
- **URL**: `http://localhost:5173/login`
- **Credentials**:
  - Email: `manas@gmail.com`
  - Password: `Dataflask@123`
- **Features**:
  - Responsive design with gradient background
  - Password visibility toggle
  - Loading spinner during authentication
  - Toast notifications for success/error messages
  - Form validation

### Admin Dashboard (`/admin/dashboard`)
- **URL**: `http://localhost:5173/admin/dashboard`
- **Features**:
  - Protected route (requires authentication)
  - Welcome message with user email
  - Logout functionality
  - Navigation to main application

### Authentication System
- **Context-based state management** using `AuthContext`
- **Local storage persistence** for authentication tokens
- **Protected routes** with automatic redirects
- **Loading states** during authentication checks

## File Structure

```
client/src/
├── pages/
│   ├── Login.jsx              # Login page component
│   └── AdminDashboard.jsx     # Admin dashboard component
├── components/
│   └── ProtectedRoute.jsx     # Route protection component
├── contexts/
│   └── AuthContext.jsx        # Authentication context
└── App.jsx                    # Updated with new routes
```

## Usage

1. **Access Application**: Navigate to `http://localhost:3000` (or any route)
2. **Automatic Redirect**: If not authenticated, you'll be redirected to `/login`
3. **Enter Credentials**: Use the hardcoded admin credentials
4. **Successful Login**: Automatically redirected to `/admin/dashboard`
5. **Access Main App**: Click "Go to Main Application" to access protected routes
6. **Logout**: Click logout button to return to login page

## Route Protection

- **All routes are now protected** except `/login`
- **Direct access** to `http://localhost:3000` will redirect to login
- **After login**, you can access all application features
- **Unauthenticated users** are automatically redirected to login page

## Technical Details

### Authentication Flow
1. User enters credentials on login page
2. Credentials are validated against hardcoded values
3. On success, authentication data is stored in localStorage
4. User is redirected to admin dashboard
5. Protected routes check authentication status via AuthContext

### State Management
- **AuthContext**: Manages authentication state across the app
- **Local Storage**: Persists authentication between sessions
- **Protected Routes**: Automatically redirect unauthenticated users

### Styling
- **Tailwind CSS**: Responsive design with modern UI
- **Gradient Background**: Blue to purple gradient for login page
- **Glass Morphism**: Semi-transparent login form with backdrop blur

## Future Enhancements
- Backend API integration for real authentication
- User registration system
- Password reset functionality
- Role-based access control
- Session timeout handling 