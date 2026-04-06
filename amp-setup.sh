#!/bin/bash
# AMP-Compatible VPS Deployment Script
# For Hostinger VPS running AMP

echo "🔧 Setting up Stable Network for AMP Environment..."

# Check if we're on a VPS with AMP
if pgrep -f "amp" > /dev/null; then
    echo "✅ AMP detected - configuring for compatibility..."
else
    echo "⚠️  AMP not detected - this might not be an AMP server"
fi

# Install Node.js (AMP environments might not have it)
if ! command -v node &> /dev/null; then
    echo "Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs npm
fi

# Create app directory (avoid conflicts with AMP)
mkdir -p ~/stable-network
cd ~/stable-network

echo "📋 Ready for file upload!"
echo ""
echo "Next steps:"
echo "1. Upload stable-network-deploy.tar.gz to ~/stable-network/"
echo "2. Extract: tar -xzf stable-network-deploy.tar.gz"
echo "3. Configure: nano config.json"
echo "4. Install: npm install --production"
echo "5. Start: node server.js"
echo ""
echo "🔍 Check AMP ports (usually 8080-8085):"
echo "netstat -tlnp | grep :808"
echo ""
echo "🚀 Our app will run on port 3000 (shouldn't conflict with AMP)"