# 🚨 Mobile App Network Error - QUICK FIX

## ⚡ 5-Minute Fix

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

**Example:** `192.168.1.105`

---

### Step 2: Update `.env` File

Edit `mobile-app/.env`:
```env
EXPO_PUBLIC_API_URL=http://YOUR_IP_HERE:10000/api
```

**Example:**
```env
EXPO_PUBLIC_API_URL=http://192.168.1.105:10000/api
```

---

### Step 3: Restart Everything

```bash
# Stop Expo (Ctrl+C)

# Clear cache and restart
cd mobile-app
npx expo start -c
```

---

### Step 4: Reload App

- **Android:** Press `r` in terminal or shake device → Reload
- **iOS:** Press `r` in terminal or Cmd+R

---

### Step 5: Test Login

- Email: `patient@example.com`
- Password: `password123`

---

## 🔧 Automated Fix

### Windows:
```bash
cd mobile-app
fix-network.bat
```

### Mac/Linux:
```bash
cd mobile-app
chmod +x fix-network.sh
./fix-network.sh
```

---

## ✅ Checklist

- [ ] Backend running? (`mvn spring-boot:run` in backend folder)
- [ ] Found computer's IP? (`ipconfig` or `ifconfig`)
- [ ] Updated `.env` with correct IP?
- [ ] Phone on SAME WiFi as computer?
- [ ] Restarted Expo? (`npx expo start -c`)
- [ ] Reloaded app? (Press `r`)

---

## 🎯 Device-Specific IPs

| Device Type | IP to Use |
|-------------|-----------|
| Physical Phone | Your computer's IP (e.g., `192.168.1.105`) |
| Android Emulator | `10.0.2.2` |
| iOS Simulator | `localhost` |

---

## 🆘 Still Not Working?

1. **Check firewall** - Allow Java through Windows Firewall
2. **Same WiFi?** - Phone and computer must be on same network
3. **Backend running?** - Test: `curl http://localhost:10000/api/auth/login`
4. **Read full guide** - `NETWORK_TROUBLESHOOTING.md`

---

## 📞 Quick Test

Open phone's browser and go to:
```
http://YOUR_COMPUTER_IP:10000/api/auth/login
```

**Should see:** JSON error message (means it's working!)

**If timeout:** Firewall or wrong IP

---

**Most common issue:** Wrong IP address in `.env` file!
