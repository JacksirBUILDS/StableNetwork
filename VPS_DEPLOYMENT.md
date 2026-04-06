# 🚀 Quick VPS Deployment Guide

## Prerequisites
- Ubuntu/Debian VPS with sudo access
- Domain name pointing to your VPS IP
- SSH access to your server

## Step 1: Upload Files to VPS

```bash
# On your local machine
scp stable-network-deploy.tar.gz user@your-vps-ip:/home/user/

# On your VPS
ssh user@your-vps-ip
tar -xzf stable-network-deploy.tar.gz -C /var/www/stable-network/
cd /var/www/stable-network
```

## Step 2: Configure Your Settings

Edit `config.json`:
```json
{
  "production": {
    "backendUrl": "https://your-vps-domain.com",
    "googleClientId": "your-google-oauth-client-id",
    "adminEmail": "your-admin-email@domain.com",
    "rcon": {
      "host": "your-minecraft-server-ip",
      "port": 25575,
      "password": "your-rcon-password"
    }
  }
}
```

## Step 3: Install Dependencies & Start

```bash
# Install Node.js dependencies
npm install --production

# Start the backend
NODE_ENV=production pm2 start server.js --name stable-network

# Save PM2 configuration
pm2 save
pm2 startup
```

## Step 4: Configure Nginx

```bash
# Copy nginx config
sudo cp nginx.conf /etc/nginx/sites-available/stable-network

# Edit the config with your domain
sudo nano /etc/nginx/sites-available/stable-network
# Change 'your-vps-domain.com' to your actual domain

# Enable the site
sudo ln -s /etc/nginx/sites-available/stable-network /etc/nginx/sites-enabled/

# Remove default nginx site
sudo rm /etc/nginx/sites-enabled/default

# Test nginx config
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

## Step 5: SSL Certificate (Optional but Recommended)

```bash
# Install certbot
sudo apt install snapd
sudo snap install core; sudo snap refresh core
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot

# Get SSL certificate
sudo certbot --nginx -d your-vps-domain.com

# Auto-renewal is automatic
```

## Step 6: Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create/select project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `https://your-vps-domain.com/`
   - `https://your-vps-domain.com/index.html`

## Step 7: Minecraft Server RCON

In your `server.properties`:
```
enable-rcon=true
rcon.port=25575
rcon.password=your-secure-password
```

## ✅ You're Live!

Visit `https://your-vps-domain.com` to see your site!

## Useful Commands

```bash
# Check backend status
pm2 status

# View backend logs
pm2 logs stable-network

# Restart backend
pm2 restart stable-network

# Check nginx status
sudo systemctl status nginx

# Reload nginx config
sudo nginx -s reload
```

## Troubleshooting

- **Can't access site?** Check nginx config and DNS
- **API not working?** Check PM2 logs and backend URL in config.json
- **RCON issues?** Verify Minecraft server RCON settings
- **Admin access denied?** Check admin email in config.json