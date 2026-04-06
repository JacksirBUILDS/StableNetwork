#!/bin/bash
# VPS Deployment Script for Stable Network
# Run this on your VPS after uploading files

echo "🚀 Deploying Stable Network to VPS..."

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install nginx
sudo apt install -y nginx

# Install PM2 globally
sudo npm install -g pm2

# Create app directory
sudo mkdir -p /var/www/stable-network
sudo chown -R $USER:$USER /var/www/stable-network

echo "✅ VPS environment ready!"
echo ""
echo "📋 Next steps:"
echo "1. Upload stable-network-deploy.tar.gz to your VPS"
echo "2. Extract: tar -xzf stable-network-deploy.tar.gz -C /var/www/stable-network/"
echo "3. Configure config.json with your settings"
echo "4. Run: cd /var/www/stable-network && npm install --production"
echo "5. Start: NODE_ENV=production pm2 start server.js --name stable-network"
echo "6. Configure nginx (see below)"
echo ""
echo "🔧 Nginx config (/etc/nginx/sites-available/stable-network):"
echo "server {"
echo "    listen 80;"
echo "    server_name your-domain.com;"
echo "    root /var/www/stable-network;"
echo "    index index.html;"
echo ""
echo "    location / {"
echo "        try_files \$uri \$uri/ =404;"
echo "    }"
echo ""
echo "    # Proxy API requests to backend"
echo "    location /api/ {"
echo "        proxy_pass http://localhost:3000;"
echo "        proxy_http_version 1.1;"
echo "        proxy_set_header Upgrade \$http_upgrade;"
echo "        proxy_set_header Connection 'upgrade';"
echo "        proxy_set_header Host \$host;"
echo "        proxy_set_header X-Real-IP \$remote_addr;"
echo "        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;"
echo "        proxy_set_header X-Forwarded-Proto \$scheme;"
echo "    }"
echo "}"