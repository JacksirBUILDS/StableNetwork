#!/bin/bash

# Stable Network Deployment Script
# Run this on your server to deploy the backend

echo "🚀 Deploying Stable Network Backend..."

# Install Node.js if not present
if ! command -v node &> /dev/null; then
    echo "Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# Install PM2 for process management
if ! command -v pm2 &> /dev/null; then
    echo "Installing PM2..."
    sudo npm install -g pm2
fi

# Create app directory
sudo mkdir -p /var/www/stable-network
sudo chown -R $USER:$USER /var/www/stable-network

# Copy files (you'll need to upload your files here)
# scp your-files.tar.gz user@your-server:/var/www/stable-network/
# cd /var/www/stable-network && tar -xzf your-files.tar.gz

# Install dependencies
cd /var/www/stable-network
npm install --production

# Configure firewall (allow port 3000)
sudo ufw allow 3000

# Start with PM2
pm2 start server.js --name "stable-network"
pm2 save
pm2 startup

echo "✅ Backend deployed! Running on port 3000"
echo "🌐 Configure your web server (nginx/apache) to proxy to localhost:3000"
echo "🔒 Don't forget to set up SSL certificates!"