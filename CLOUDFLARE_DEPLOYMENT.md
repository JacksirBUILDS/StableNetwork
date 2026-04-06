# Cloudflare Deployment Options

## Option 1: Cloudflare Pages + Workers (Recommended)

### Frontend → Cloudflare Pages
- Static HTML/CSS/JS deployment
- Global CDN distribution
- Custom domain support

### Backend → Cloudflare Workers
- Serverless Node.js functions
- Global edge network
- Automatic scaling

## Option 2: Cloudflare Tunnel
- Keep your VPS backend
- Expose via Cloudflare's secure tunnel
- Frontend on Pages, backend on VPS

## Option 3: Full Cloudflare Workers
- Convert Express.js to Workers API
- Everything serverless
- No VPS needed

---

## Quick Cloudflare Pages Setup:

1. **Connect GitHub Repository:**
   - Go to Cloudflare Pages dashboard
   - Connect your GitHub repo
   - Select StableNetwork repository

2. **Build Settings:**
   - Build command: (leave empty - static site)
   - Build output: `/` (root directory)
   - Root directory: `/` (leave default)

3. **Environment Variables:**
   - Add your config as environment variables
   - Or use Cloudflare's KV storage for config

4. **Custom Domain:**
   - Add your domain in Cloudflare
   - Point DNS to Cloudflare
   - Enable Pages custom domain

---

## Backend Options:

### Option A: Cloudflare Workers (Serverless)
```javascript
// wrangler.toml
name = "stable-network-backend"
main = "src/index.js"
compatibility_date = "2024-01-01"

[vars]
ADMIN_EMAIL = "your-email@domain.com"
RCON_HOST = "your-minecraft-server-ip"
RCON_PORT = "25575"
RCON_PASSWORD = "your-password"
```

### Option B: Cloudflare Tunnel (Keep VPS)
- Install cloudflared on your VPS
- Create tunnel to expose port 3000
- Frontend calls tunnel URL

---

## Migration Steps:

1. **Frontend First:**
   - Deploy HTML/CSS/JS to Pages
   - Test static functionality

2. **Backend Choice:**
   - Workers: Rewrite Express routes as Workers
   - Tunnel: Keep Node.js on VPS, expose via tunnel

3. **Configuration:**
   - Update config.json for Cloudflare URLs
   - Set up environment variables

4. **Testing:**
   - Test OAuth redirects
   - Test API endpoints
   - Test RCON connection