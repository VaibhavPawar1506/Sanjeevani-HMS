# Mobile App Network Error - Troubleshooting Guide

## 🔍 Current Configuration

Your mobile app is configured to connect to:
```
EXPO_PUBLIC_API_URL=http://192.168.0.120:10000/api
```

## ❌ Common Network Error Causes

### 1. **Wrong IP Address** (Most Common)

Your `.env` file has: `192.168.0.120`

**Problem:** This IP might not be your current computer's IP address.

**Solution:** Find your computer's actual IP address:

#### On Windows:
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (WiFi or Ethernet)

#### On Mac/Linux:
```bash
ifconfig | grep "inet "
# or
ip addr show
```

#### On Mac (easier):
```bash
ipconfig getifaddr en0  # WiFi
ipconfig getifaddr en1  # Ethernet
```

**Update `.env` file:**
```env
EXPO_PUBLIC_API_URL=http://YOUR_ACTUAL_IP:10000/api
```

---

### 2. **Backend Not Running**

**Check if backend is running:**
```bash
# In backend folder
mvn spring-boot:run
```

**Verify backend is accessible:**
```bash
curl http://localhost:10000/api/auth/login
```

Should return: `{"timestamp":"...","status":400,"error":"Bad Request"...}`

---

### 3. **Firewall Blocking Connection**

**Windows Firewall:**
1. Open Windows Defender Firewall
2. Click "Allow an app through firewall"
3. Find Java or your IDE
4. Enable both Private and Public networks

**Mac Firewall:**
1. System Preferences → Security & Privacy → Firewall
2. Click "Firewall Options"
3. Add Java or your IDE to allowed apps

**Quick Test:**
```bash
# Temporarily disable firewall and test
# Windows: Turn off Windows Defender Firewall
# Mac: System Preferences → Security → Firewall → Turn Off
```

---

### 4. **Phone and Computer on Different Networks**

**Problem:** Phone on mobile data or different WiFi

**Solution:**
- Connect phone to SAME WiFi as your computer
- Disable mobile data on phone
- Verify both devices can ping each other

**Test connectivity:**
```bash
# On computer, ping phone's IP
ping PHONE_IP_ADDRESS

# On phone, use network utility app to ping computer
# Install "Network Analyzer" or "Fing" app
```

---

### 5. **Android Emulator Issues**

**If using Android Emulator:**

The emulator uses special IP addresses:
- `10.0.2.2` = Your computer's localhost
- `localhost` = The emulator itself (NOT your computer)

**Update `.env` for emulator:**
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:10000/api
```

---

### 6. **iOS Simulator Issues**

**If using iOS Simulator:**

iOS Simulator can use `localhost` directly:

**Update `.env` for iOS Simulator:**
```env
EXPO_PUBLIC_API_URL=http://localhost:10000/api
```

---

### 7. **Port 10000 Not Accessible**

**Check if port is open:**
```bash
# Windows
netstat -an | findstr :10000

# Mac/Linux
lsof -i :10000
```

**Test from phone's browser:**
1. Open browser on phone
2. Navigate to: `http://YOUR_COMPUTER_IP:10000/api/auth/login`
3. Should see JSON error response

---

## 🔧 Step-by-Step Fix

### Step 1: Find Your Computer's IP

**Windows:**
```bash
ipconfig
```
Look for: `IPv4 Address . . . . . . . . . . . : 192.168.X.X`

**Mac:**
```bash
ifconfig en0 | grep "inet " | awk '{print $2}'
```

**Example output:** `192.168.1.105`

### Step 2: Update Mobile App Configuration

Edit `mobile-app/.env`:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.105:10000/api
```
*(Replace with YOUR actual IP)*

### Step 3: Restart Expo

```bash
# Stop current Expo server (Ctrl+C)

# Clear cache and restart
cd mobile-app
npx expo start -c
```

### Step 4: Reload App

- **Android:** Press `r` in Expo terminal or shake device → Reload
- **iOS:** Press `r` in Expo terminal or Cmd+R in simulator

### Step 5: Test Connection

Try logging in with test credentials:
- Email: `patient@example.com`
- Password: `password123`

---

## 🧪 Testing Network Connection

### Test 1: Check API Base URL

Add this to your login screen temporarily:

```javascript
import { API_BASE_URL } from '../services/api';

console.log('API Base URL:', API_BASE_URL);
```

**Expected output:** `http://192.168.X.X:10000/api`

### Test 2: Test Raw API Call

```javascript
import axios from 'axios';

const testConnection = async () => {
  try {
    const response = await axios.get('http://YOUR_IP:10000/api/auth/login');
    console.log('Connection successful!', response.data);
  } catch (error) {
    console.error('Connection failed:', error.message);
    console.error('Error details:', error.response?.data || error);
  }
};

testConnection();
```

### Test 3: Check Network Error Message

The app shows detailed error messages:

```javascript
// In api.js
export const getApiErrorMessage = (error, fallback = 'Something went wrong') => (
  error?.message === 'Network Error'
    ? `Network Error: cannot reach ${API_BASE_URL}`
    : error?.response?.data?.message || error?.message || fallback
);
```

**If you see:** `Network Error: cannot reach http://192.168.X.X:10000/api`
→ IP address or firewall issue

**If you see:** `401 Unauthorized` or `400 Bad Request`
→ Connection works! It's an authentication issue

---

## 📱 Device-Specific Solutions

### Physical Android Device

1. **Connect to same WiFi as computer**
2. **Find computer's IP:** `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
3. **Update `.env`:**
   ```env
   EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:10000/api
   ```
4. **Restart Expo:** `npx expo start -c`

### Physical iOS Device

1. **Connect to same WiFi as computer**
2. **Find computer's IP:** `ifconfig en0 | grep "inet "`
3. **Update `.env`:**
   ```env
   EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:10000/api
   ```
4. **Restart Expo:** `npx expo start -c`

### Android Emulator

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:10000/api
```

### iOS Simulator

```env
EXPO_PUBLIC_API_URL=http://localhost:10000/api
```

---

## 🚨 Quick Diagnostic Commands

### 1. Check Backend Status
```bash
curl http://localhost:10000/api/auth/login
```
**Expected:** JSON error response (means backend is running)

### 2. Check from Network
```bash
curl http://YOUR_COMPUTER_IP:10000/api/auth/login
```
**Expected:** Same JSON response (means accessible from network)

### 3. Check Firewall
```bash
# Windows
netsh advfirewall show allprofiles state

# Mac
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate
```

### 4. Test Port
```bash
# Windows
Test-NetConnection -ComputerName YOUR_IP -Port 10000

# Mac/Linux
nc -zv YOUR_IP 10000
```

---

## 🔍 Debug Mode

Enable detailed logging in your mobile app:

### Add to `mobile-app/src/services/api.js`:

```javascript
// Add request logging
axiosInstance.interceptors.request.use(async (config) => {
  console.log('🚀 API Request:', {
    method: config.method,
    url: config.url,
    baseURL: config.baseURL,
    fullURL: `${config.baseURL}${config.url}`
  });
  
  const token = await storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response logging
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', {
      status: response.status,
      url: response.config.url
    });
    return response;
  },
  async (error) => {
    console.error('❌ API Error:', {
      message: error.message,
      status: error.response?.status,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
      data: error.response?.data
    });
    
    if (shouldResetSession(error)) {
      await storage.clearSession();
      if (unauthorizedCallback) {
        unauthorizedCallback();
      }
    }
    return Promise.reject(error);
  }
);
```

---

## ✅ Verification Checklist

- [ ] Backend is running (`mvn spring-boot:run`)
- [ ] Backend accessible locally (`curl http://localhost:10000/api/auth/login`)
- [ ] Found computer's IP address (`ipconfig` or `ifconfig`)
- [ ] Updated `.env` with correct IP
- [ ] Phone/emulator on same WiFi as computer
- [ ] Firewall allows Java/port 10000
- [ ] Restarted Expo with cache clear (`npx expo start -c`)
- [ ] Reloaded app on device
- [ ] Tested login with `patient@example.com` / `password123`

---

## 🎯 Most Likely Solutions

### 90% of network errors are caused by:

1. **Wrong IP address in `.env`** → Update with `ipconfig`/`ifconfig`
2. **Backend not running** → Run `mvn spring-boot:run`
3. **Different WiFi networks** → Connect phone to same WiFi
4. **Firewall blocking** → Allow Java through firewall
5. **Forgot to restart Expo** → Run `npx expo start -c`

---

## 📞 Still Not Working?

### Collect Debug Information:

1. **Computer IP:**
   ```bash
   ipconfig  # Windows
   ifconfig  # Mac/Linux
   ```

2. **Backend Status:**
   ```bash
   curl http://localhost:10000/api/auth/login
   ```

3. **Network Test:**
   ```bash
   curl http://YOUR_IP:10000/api/auth/login
   ```

4. **Mobile App Logs:**
   - Check Expo terminal for errors
   - Check device logs in Expo DevTools

5. **`.env` File Content:**
   ```bash
   cat mobile-app/.env
   ```

### Share This Information:
- Computer IP address
- Phone/emulator type
- WiFi network name (same for both?)
- Backend running? (yes/no)
- Error message from app
- Expo terminal output

---

## 🚀 Production Deployment

For production, you'll need:

1. **Deploy backend** to a cloud service (Render, Railway, AWS, etc.)
2. **Get public URL** (e.g., `https://your-app.onrender.com`)
3. **Update `.env`:**
   ```env
   EXPO_PUBLIC_API_URL=https://your-app.onrender.com/api
   ```
4. **Build production app** with EAS Build

---

**Need more help? Check the Expo logs and backend logs for detailed error messages!**
