# 🚀 Cloudflare Deployment Guide

## Overview
Deploy your Stable Network admin panel to Cloudflare for global CDN performance and serverless backend.

## Architecture
- **Frontend:** Cloudflare Pages (static HTML/CSS/JS)
- **Backend:** Cloudflare Workers (serverless API)
- **Storage:** Cloudflare R2 (optional for assets)
- **Domain:** Your custom domain via Cloudflare

---

## Step 1: Frontend - Cloudflare Pages

### 1.1 Connect Repository
1. Go to [Cloudflare Pages](https://pages.cloudflare.com/)
2. Click "Create a project"
3. Connect your GitHub account
4. Select `JacksirBUILDS/StableNetwork` repository

### 1.2 Build Settings
```
Production branch: main
Build command: (leave empty)
Build output directory: /
Root directory: /
```

### 1.3 Environment Variables
Add these in Pages settings:
```
NODE_ENV = production
BACKEND_URL = https://api.yourdomain.com
```

### 1.4 Custom Domain
1. Go to Pages → Custom domains
2. Add your domain (e.g., `stable.yourdomain.com`)
3. Update DNS records as instructed

---

## Step 2: Backend - Cloudflare Workers

### 2.1 Install Wrangler
```bash
npm install -g wrangler
wrangler auth login
```

### 2.2 Configure Worker
```bash
# Edit wrangler.toml with your settings
nano wrangler.toml

# Update these values:
# - name: your-worker-name
# - zone_name: yourdomain.com
# - ADMIN_EMAIL: your-admin-email
# - RCON_HOST: your-minecraft-server-ip
```

### 2.3 Deploy Worker
```bash
wrangler deploy
```

### 2.4 Environment Variables
Set in Cloudflare Workers dashboard:
- `ADMIN_EMAIL` - Your admin email
- `RCON_HOST` - Minecraft server IP
- `RCON_PORT` - 25575 (default)
- `RCON_PASSWORD` - Your RCON password

---

## Step 3: DNS Configuration

### 3.1 Add Records
In Cloudflare DNS:
```
Type: CNAME
Name: api
Target: your-worker-name.your-subdomain.workers.dev

Type: CNAME
Name: stable (or your preferred subdomain)
Target: your-pages-site.pages.dev
```

### 3.2 SSL/TLS
- Enable "Always Use HTTPS"
- SSL/TLS encryption mode: Full (strict)

---

## Step 4: RCON Configuration

### Option A: Direct RCON (Limited)
Cloudflare Workers can't make raw TCP connections, so you'll need:

1. **RCON Proxy Service** - Deploy a small VPS just for RCON
2. **WebSocket RCON** - Use a WebSocket-based RCON client
3. **External API** - Use a service like mcrcon.net

### Option B: VPS RCON Proxy (Recommended)
```javascript
// Add to wrangler.toml
RCON_PROXY_URL = "https://rcon.your-vps.com"
RCON_PROXY_TOKEN = "your-secure-token"

// VPS proxy code (simple Express.js)
app.post('/rcon', (req, res) => {
  const { command } = req.body;
  // Execute RCON command and return result
});
```

---

## Step 5: Google OAuth Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `https://stable.yourdomain.com/`
   - `https://your-pages-site.pages.dev/`

---

## Step 6: Testing

### 6.1 Test Frontend
Visit: `https://stable.yourdomain.com`
- Should load the website
- Accept EULA overlay
- Google login should work

### 6.2 Test Backend
```bash
curl https://api.yourdomain.com/health
# Should return: {"status":"ok","platform":"cloudflare-workers"}
```

### 6.3 Test Admin Panel
1. Login with Google
2. Navigate to Admin Panel
3. Test ban/kick/say commands

---

## File Structure for Cloudflare

```
/ (Pages - static files)
├── index.html
├── flamefrags.png
├── wemmbu.png
└── config.json

/src (Workers - backend)
└── index.js

wrangler.toml (Workers config)
package-workers.json (Workers dependencies)
```

---

## Cost Estimation

- **Cloudflare Pages:** Free
- **Cloudflare Workers:** Free tier (100k requests/day)
- **Custom Domain:** Free with Cloudflare
- **RCON Proxy VPS:** ~$5/month (if needed)

---

## Troubleshooting

### Common Issues:
- **"Failed to fetch"**: Check backend URL in config
- **CORS errors**: Verify Workers CORS settings
- **RCON timeout**: Check RCON proxy configuration
- **OAuth redirect**: Verify authorized domains

### Logs:
- **Pages:** Cloudflare Pages dashboard → Functions
- **Workers:** `wrangler tail` or dashboard
- **DNS:** Cloudflare DNS dashboard

---

## Going Live Checklist

- ✅ Repository connected to Pages
- ✅ Worker deployed and configured
- ✅ DNS records added
- ✅ SSL enabled
- ✅ Google OAuth configured
- ✅ RCON connection working
- ✅ Admin email set correctly
- ✅ Frontend loads correctly
- ✅ Admin panel accessible

🎉 **Your Stable Network is now live on Cloudflare!**