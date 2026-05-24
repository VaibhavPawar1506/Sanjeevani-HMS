# Deployment Guide - Hospital Management Frontend

## Production Deployment on Render

### Step 1: Prepare Your Code

```bash
# Make sure everything is committed
git add .
git commit -m "Ready for production"
git push origin main
```

### Step 2: Build Locally (Verify)

```bash
npm install
npm run build
npm run preview
```

Visit `http://localhost:4173` to verify the build works locally.

### Step 3: Create Render Web Service

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Select the repository and branch

### Step 4: Configure Build Settings

**Environment Variables:**
```
VITE_API_URL=https://your-backend-api.onrender.com
VITE_APP_NAME=Hospital Management System
VITE_APP_DEBUG=false
```

**Build Command:**
```bash
npm install && npm run build
```

**Start Command:**
```bash
npm run preview
```

**Runtime:** Node 18+

### Step 5: Configure Advanced Settings

- **Root Directory:** `frontend` (if monorepo)
- **Auto-Deploy:** Enable
- **Auto Scroll Links:** Enable
- **Max Scroll Duration:** 30s

### Step 6: Deploy

Click "Create Web Service" - Render will automatically build and deploy.

## Environment Configuration

### Local Development
```env
VITE_API_URL=http://localhost:8082
VITE_APP_DEBUG=true
```

### Staging
```env
VITE_API_URL=https://staging-api.onrender.com
VITE_APP_DEBUG=false
```

### Production
```env
VITE_API_URL=https://production-api.onrender.com
VITE_APP_DEBUG=false
```

## Post-Deployment Verification

1. **Test Login**: Use demo credentials to verify authentication
2. **API Integration**: Check network tab to ensure API calls work
3. **Navigation**: Test all navigation links
4. **Responsive**: Test on mobile, tablet, desktop
5. **Performance**: Check Lighthouse score

## Optimization Tips

### 1. Lazy Load Routes
```javascript
import { lazy, Suspense } from 'react'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

const HospitalAdminDashboard = lazy(() =>
  import('@/pages/dashboards/HospitalAdminDashboard').then(
    mod => ({ default: mod.HospitalAdminDashboard })
  )
)

// Use with Suspense:
<Suspense fallback={<LoadingSpinner fullScreen />}>
  <HospitalAdminDashboard />
</Suspense>
```

### 2. Optimize Images
```bash
# Use webp format
# Compress images before deployment
# Use lazy loading for images
```

### 3. Enable Gzip Compression
Done automatically by Render

### 4. Cache API Responses
```javascript
// Use React Query or similar caching solutions
// Implement local storage caching for auth data
```

## Monitoring & Logs

1. **View Logs**: Dashboard → Logs tab
2. **Monitor Errors**: Check browser console for frontend errors
3. **API Health**: Use backend monitoring tools
4. **Performance**: Use Render's built-in analytics

## Troubleshooting

### Issue: Build Fails
```bash
# Check build logs
npm run build
npm run preview

# Common causes:
# 1. Missing .env file
# 2. Syntax errors
# 3. Missing dependencies
```

### Issue: Blank Page
```javascript
// Check browser console for errors
// Verify API_URL is correct
// Check if token is stored correctly
```

### Issue: API Not Connecting
```
1. Verify VITE_API_URL is correct
2. Check backend is running
3. Verify CORS is enabled on backend
4. Check network tab in DevTools
```

### Issue: Slow Page Load
```
1. Check build size: npm run build
2. Lazy load routes
3. Compress images
4. Use CDN for static assets
```

## CI/CD Best Practices

### Pre-deployment Checklist
- [ ] Run `npm run build` successfully
- [ ] Test login with demo credentials
- [ ] Verify API endpoints in network tab
- [ ] Check dark mode toggle
- [ ] Test responsive design
- [ ] Performance acceptable
- [ ] No console errors

### Automated Deployment
Render automatically deploys when you push to main branch.

To disable auto-deploy:
1. Go to Service Settings
2. Scroll to "Build & Deploy"
3. Disable "Auto-Deploy"

## Scaling Up

### When to Consider:
- **Users exceed 1000/day**: Consider caching
- **Page loads slow**: Optimize bundle size
- **API rate limited**: Implement request throttling
- **High memory usage**: Use lazy loading

### Solutions:
1. **CDN**: Use Cloudflare or similar
2. **Cache**: Implement Redis caching
3. **Compression**: Enable gzip (already done)
4. **Lazy Loading**: Split code into chunks
5. **Database**: Scale backend if needed

## Security Checklist

- [ ] HTTPS enabled (automatic on Render)
- [ ] JWT tokens stored securely
- [ ] No sensitive data in localStorage
- [ ] CSRF tokens implemented
- [ ] Input validation on all forms
- [ ] API error handling
- [ ] Rate limiting on backend
- [ ] No console.log on production

## Cost Optimization

**Render Pricing:**
- Free tier: Up to 0.5GB RAM
- Paid tiers start at $7/month
- Consider upgrading if high traffic

**Ways to reduce costs:**
1. Use free tier for staging
2. Implement caching
3. Optimize assets
4. Monitor usage

## Support

- **Render Support**: support@render.com
- **Documentation**: https://render.com/docs
- **Status**: https://status.render.com

---

**Last Updated**: 2024
