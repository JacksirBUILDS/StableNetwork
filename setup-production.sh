#!/bin/bash
# Quick Production Setup Script
# Run this after uploading files to your server

echo "🔧 Setting up Stable Network Production Environment..."

# Install dependencies
sudo apt update
sudo apt install -y nodejs npm nginx certbot

# Install PM2
sudo npm install -g pm2

# Setup directories
sudo mkdir -p /var/www/stable-network
sudo chown -R $USER:$USER /var/www/stable-network

# Move to project directory (assuming files are already uploaded)
cd /var/www/stable-network

# Install backend dependencies
npm install --production

# Configure firewall
sudo ufw --force enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3000

echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Edit config.json with your production settings"
echo "2. Configure nginx (see PRODUCTION_DEPLOYMENT.md)"
echo "3. Get SSL certificates: sudo certbot --nginx -d yourdomain.com"
echo "4. Start backend: NODE_ENV=production pm2 start server.js --name stable-network"
echo "5. Upload your HTML/images to web root"
echo ""
echo "🚀 Ready for production deployment!"