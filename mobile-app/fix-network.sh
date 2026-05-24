#!/bin/bash

# Mobile App Network Fix Script
# This script helps diagnose and fix network connection issues

echo "🔍 Mobile App Network Diagnostics"
echo "=================================="
echo ""

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    OS="Mac"
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    OS="Windows"
else
    OS="Linux"
fi

echo "Operating System: $OS"
echo ""

# Step 1: Find IP Address
echo "📡 Step 1: Finding your computer's IP address..."
echo ""

if [ "$OS" == "Mac" ]; then
    IP=$(ifconfig en0 | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -n 1)
    if [ -z "$IP" ]; then
        IP=$(ifconfig en1 | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -n 1)
    fi
elif [ "$OS" == "Linux" ]; then
    IP=$(hostname -I | awk '{print $1}')
else
    echo "On Windows, run: ipconfig"
    echo "Look for 'IPv4 Address' under your active network adapter"
    echo ""
    read -p "Enter your IP address: " IP
fi

if [ -z "$IP" ]; then
    echo "❌ Could not detect IP address automatically"
    echo ""
    echo "Please find your IP manually:"
    echo "  Mac: ifconfig en0 | grep 'inet '"
    echo "  Linux: hostname -I"
    echo "  Windows: ipconfig"
    echo ""
    read -p "Enter your IP address: " IP
fi

echo "✅ Your IP address: $IP"
echo ""

# Step 2: Check if backend is running
echo "🔍 Step 2: Checking if backend is running..."
echo ""

if command -v curl &> /dev/null; then
    BACKEND_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:10000/api/auth/login 2>/dev/null)
    
    if [ "$BACKEND_CHECK" == "400" ] || [ "$BACKEND_CHECK" == "401" ] || [ "$BACKEND_CHECK" == "405" ]; then
        echo "✅ Backend is running on port 10000"
    else
        echo "❌ Backend is NOT running or not accessible"
        echo ""
        echo "Please start the backend:"
        echo "  cd backend"
        echo "  mvn spring-boot:run"
        echo ""
        read -p "Press Enter after starting the backend..."
    fi
else
    echo "⚠️  curl not found, skipping backend check"
fi

echo ""

# Step 3: Update .env file
echo "📝 Step 3: Updating .env file..."
echo ""

ENV_FILE=".env"

if [ ! -f "$ENV_FILE" ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
fi

# Backup existing .env
cp .env .env.backup
echo "✅ Backed up existing .env to .env.backup"

# Update the API URL
if [ "$OS" == "Mac" ] || [ "$OS" == "Linux" ]; then
    sed -i.bak "s|EXPO_PUBLIC_API_URL=.*|EXPO_PUBLIC_API_URL=http://${IP}:10000/api|g" .env
    rm -f .env.bak
else
    # Windows (Git Bash)
    sed -i "s|EXPO_PUBLIC_API_URL=.*|EXPO_PUBLIC_API_URL=http://${IP}:10000/api|g" .env
fi

echo "✅ Updated .env file with IP: $IP"
echo ""

# Show current configuration
echo "📋 Current Configuration:"
echo "------------------------"
cat .env
echo ""

# Step 4: Test network connectivity
echo "🧪 Step 4: Testing network connectivity..."
echo ""

if command -v curl &> /dev/null; then
    NETWORK_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://${IP}:10000/api/auth/login 2>/dev/null)
    
    if [ "$NETWORK_CHECK" == "400" ] || [ "$NETWORK_CHECK" == "401" ] || [ "$NETWORK_CHECK" == "405" ]; then
        echo "✅ Backend is accessible from network at http://${IP}:10000"
    else
        echo "⚠️  Backend might not be accessible from network"
        echo "   This could be a firewall issue"
        echo ""
        echo "Firewall Fix:"
        if [ "$OS" == "Mac" ]; then
            echo "  1. System Preferences → Security & Privacy → Firewall"
            echo "  2. Click 'Firewall Options'"
            echo "  3. Add Java to allowed apps"
        elif [ "$OS" == "Windows" ]; then
            echo "  1. Windows Defender Firewall → Allow an app"
            echo "  2. Find Java or your IDE"
            echo "  3. Enable both Private and Public networks"
        else
            echo "  sudo ufw allow 10000/tcp"
        fi
    fi
else
    echo "⚠️  curl not found, skipping network test"
fi

echo ""

# Step 5: Instructions
echo "🚀 Next Steps:"
echo "=============="
echo ""
echo "1. Make sure your phone/emulator is on the SAME WiFi network"
echo ""
echo "2. Restart Expo with cache clear:"
echo "   npx expo start -c"
echo ""
echo "3. Reload the app:"
echo "   - Android: Press 'r' or shake device → Reload"
echo "   - iOS: Press 'r' or Cmd+R in simulator"
echo ""
echo "4. Test login with:"
echo "   Email: patient@example.com"
echo "   Password: password123"
echo ""

# Device-specific instructions
echo "📱 Device-Specific Notes:"
echo "========================"
echo ""
echo "Physical Device:"
echo "  - Connect to same WiFi as computer"
echo "  - API URL: http://${IP}:10000/api"
echo ""
echo "Android Emulator:"
echo "  - Use: http://10.0.2.2:10000/api"
echo "  - Update .env if using emulator"
echo ""
echo "iOS Simulator:"
echo "  - Use: http://localhost:10000/api"
echo "  - Update .env if using simulator"
echo ""

echo "✅ Network configuration updated!"
echo ""
echo "If you still have issues, check: NETWORK_TROUBLESHOOTING.md"
