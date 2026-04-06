# 🚀 Stable Network Production Deployment Guide

## Prerequisites
- Ubuntu/Debian server with sudo access
- Domain name (yourdomain.com)
- SSL certificate (Let's Encrypt recommended)
- Minecraft server with RCON enabled

## 1. Server Setup

### Backend Server (API)
```bash
# On your server
sudo apt update
sudo apt install nodejs npm nginx certbot

# Clone/upload your project
cd /var/www
sudo mkdir stable-network
sudo chown -R $USER:$USER stable-network
cd stable-network

# Upload your files (server.js, package.json, config.json)
# Install dependencies
npm install --production

# Configure firewall
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3000
```

### Frontend (Website)
Upload your `index.html`, `flamefrags.png`, `wemmbu.png` to your web server.

## 2. Configuration

### Update config.json
```json
{
  "production": {
    "backendUrl": "https://api.yourdomain.com",
    "googleClientId": "your-google-oauth-client-id",
    "adminEmail": "your-admin-email@yourdomain.com",
    "rcon": {
      "host": "your-minecraft-server-ip",
      "port": 25575,
      "password": "your-rcon-password"
    }
  }
}
```

### Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create/select a project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `https://yourdomain.com/`
   - `https://yourdomain.com/index.html`

## 3. Nginx Configuration

### Backend Proxy (api.yourdomain.com)
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Frontend (yourdomain.com)
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/stable-network;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

## 4. SSL Certificates

```bash
# Get SSL certificates
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com

# Auto-renewal (add to crontab)
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 5. Start Services

```bash
# Install PM2 for process management
sudo npm install -g pm2

# Start backend
cd /var/www/stable-network
NODE_ENV=production pm2 start server.js --name stable-network
pm2 save
pm2 startup

# Start nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

## 6. Minecraft Server RCON

### Enable RCON in server.properties
```
enable-rcon=true
rcon.port=25575
rcon.password=your-secure-password
```

### Test RCON Connection
```bash
# From your server
npm install -g mcrcon
mcrcon -H your-server-ip -P 25575 -p your-password "say Hello from production!"
```

## 7. Security Checklist

- ✅ Change default RCON password
- ✅ Use HTTPS everywhere
- ✅ Restrict admin email to specific address
- ✅ Configure firewall (ufw)
- ✅ Regular backups
- ✅ Monitor server resources
- ✅ Update dependencies regularly

## 8. Monitoring & Maintenance

```bash
# Check backend status
pm2 status

# View logs
pm2 logs stable-network

# Restart services
pm2 restart stable-network
sudo systemctl restart nginx

# Update deployment
cd /var/www/stable-network
git pull  # if using git
npm install --production
pm2 restart stable-network
```

## 9. Troubleshooting

### Common Issues:
- **"Failed to fetch"**: Check backend URL in config.json
- **RCON timeout**: Verify Minecraft server RCON settings
- **Admin access denied**: Check admin email in config.json
- **CORS errors**: Ensure nginx proxy headers are correct

### Logs to check:
- `/var/log/nginx/error.log`
- `pm2 logs stable-network`
- Minecraft server logs

## 10. Backup Strategy

```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
tar -czf /backups/stable-network_$DATE.tar.gz /var/www/stable-network
# Upload to cloud storage (AWS S3, Google Cloud, etc.)
```

## 🎉 You're Live!

Your Stable Network website is now running on your own domain with:
- ✅ Professional backend API
- ✅ Secure admin panel
- ✅ Live Minecraft server integration
- ✅ SSL encryption
- ✅ Production-ready deployment

Visit `https://yourdomain.com` to see your live site!