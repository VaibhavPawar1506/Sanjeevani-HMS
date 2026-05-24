# Hospital Management System - Frontend

A production-ready React.js + Tailwind CSS frontend for the Hospital Management System. This application provides a comprehensive dashboard for hospital staff, doctors, and administrators.

## Features

✅ Multi-role authentication (Super Admin, Hospital Admin, Doctor, Staff, Receptionist)
✅ Role-based dashboards and navigation
✅ JWT-based authentication
✅ Secure API integration with Axios
✅ Dark/Light mode support
✅ Responsive design (Desktop & Tablet)
✅ Modern SaaS UI with Tailwind CSS
✅ Form validation and error handling
✅ Loading states and notifications
✅ Protected routes
✅ Production-ready build optimization

## Tech Stack

- **React 18** - UI Library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Axios** - HTTP Client
- **Zustand** - State Management
- **Lucide React** - Icons
- **React Hot Toast** - Notifications
- **Date-fns** - Date formatting

## Project Structure

```
src/
├── assets/              # Images, icons
├── components/
│   ├── common/          # Reusable components (Modal, Spinner, etc.)
│   ├── dashboard/       # Dashboard components
│   ├── forms/           # Form components
│   └── layout/          # Layout, Header, Sidebar
├── pages/
│   ├── auth/            # Login page
│   └── dashboards/      # Role-specific dashboards
├── routes/              # Routing configuration
├── services/
│   └── api/             # API service layer
├── store/               # Zustand store (Auth)
├── utils/               # Constants and helpers
├── context/             # React Context (if needed)
├── hooks/               # Custom hooks
├── App.jsx              # Main App component
├── main.jsx             # Entry point
└── index.css            # Global styles
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn
- Backend API running on Render or localhost

### Installation

1. **Clone and setup:**
```bash
cd frontend
npm install
```

2. **Configure environment variables:**
```bash
# Update .env with your backend URL
VITE_API_URL=https://yourbackend.onrender.com
# or for local development
VITE_API_URL=http://localhost:8082
```

3. **Start development server:**
```bash
npm run dev
```
Frontend will start at `http://localhost:5173`

4. **Build for production:**
```bash
npm run build
npm run preview
```

## API Configuration

All API communication is handled through the Axios instance in `src/services/api/axios.js`. JWT tokens are automatically attached to all requests.

### Adding New API Services

1. Create a new file in `src/services/api/` (e.g., `patientService.js`):

```javascript
import axiosInstance from './axios'

export const patientService = {
  getAllPatients: async () => {
    const response = await axiosInstance.get('/api/patients')
    return response
  },

  getPatientById: async (id) => {
    const response = await axiosInstance.get(`/api/patients/${id}`)
    return response
  },

  createPatient: async (patientData) => {
    const response = await axiosInstance.post('/api/patients', patientData)
    return response
  },

  updatePatient: async (id, patientData) => {
    const response = await axiosInstance.put(`/api/patients/${id}`, patientData)
    return response
  },

  deletePatient: async (id) => {
    const response = await axiosInstance.delete(`/api/patients/${id}`)
    return response
  },
}
```

2. Import and use in components:

```javascript
import { patientService } from '@/services/api/patientService'

// In your component
const fetchPatients = async () => {
  try {
    const data = await patientService.getAllPatients()
    setPatients(data)
  } catch (error) {
    toast.error('Failed to fetch patients')
  }
}
```

## Authentication Flow

1. User enters credentials on login page
2. Request is sent to `/api/auth/login`
3. Backend returns JWT token and user info
4. Token is stored in localStorage
5. Token is automatically attached to all subsequent requests
6. Protected routes check for valid token, redirect to login if invalid

### Demo Credentials

- **Super Admin**: `superadmin@test.com` / `admin123`
- **Hospital Admin**: `admin@test.com` / `admin123`
- **Doctor**: `alice@test.com` / `doctor123`
- **Staff**: `staff@test.com` / `staff123`
- **Receptionist**: `receptionist@test.com` / `staff123`

## Building Dashboards

Each role has a dedicated dashboard component. To add new functionality:

1. Create pages under `src/pages/dashboards/`
2. Create dashboard routes in `src/routes/routes.jsx`
3. Add navigation items to `src/components/layout/Sidebar.jsx`

## Deployment on Render

### Building the Frontend

```bash
npm run build
```

This creates an optimized static build in the `dist/` folder.

### Deploying to Render

1. **Create a Web Service on Render**
2. **Build Command:**
```bash
npm install && npm run build
```

3. **Start Command:**
```bash
npm run preview
```

4. **Environment Variables:**
```
VITE_API_URL=https://your-backend-api.onrender.com
```

5. **Deploy** - Render will automatically build and deploy

## Best Practices

✅ **API Calls**: Always use the service layer (axios instance)
✅ **State Management**: Use Zustand for global state
✅ **Error Handling**: Always wrap API calls in try-catch
✅ **Loading States**: Show spinners/skeletons during data fetching
✅ **Validation**: Validate forms before submission
✅ **Responsive**: Test on mobile, tablet, and desktop
✅ **Performance**: Use lazy loading for routes and images
✅ **Security**: Never store passwords, always use JWT tokens

## Common Issues

### CORS Errors
- Ensure backend has CORS enabled
- Check that API URL in `.env` is correct

### JWT Token Expired
- Token refresh happens automatically on 401 response
- Users will be redirected to login

### API Not Found (404)
- Verify endpoint path matches backend
- Check that API service method name is correct

## Contributing

When adding new features:

1. Follow the existing folder structure
2. Create reusable components
3. Add proper error handling
4. Include loading states
5. Write self-documenting code
6. Test on multiple screen sizes

## Support

For issues or questions, check:
- Backend API documentation
- Existing component examples
- API service implementations

## License

Copyright © 2024 Hospital Management System

---

**Happy Coding!** 🚀
