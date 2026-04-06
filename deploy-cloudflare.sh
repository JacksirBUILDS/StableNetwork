#!/bin/bash
# Cloudflare Deployment Script

echo "🚀 Deploying Stable Network to Cloudflare..."

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "Installing Wrangler CLI..."
    npm install -g wrangler
fi

# Login to Cloudflare
echo "Please login to Cloudflare:"
wrangler auth login

# Deploy Workers backend
echo "Deploying backend to Cloudflare Workers..."
wrangler deploy

# Get the Worker URL
WORKER_URL=$(wrangler whoami | grep "Account" | cut -d' ' -f2)
echo "Backend deployed to: $WORKER_URL"

echo ""
echo "📋 Next steps:"
echo "1. Go to https://pages.cloudflare.com/"
echo "2. Connect your GitHub repository"
echo "3. Set build settings (see CLOUDFLARE_GUIDE.md)"
echo "4. Add custom domain"
echo "5. Update config.json with your URLs"
echo "6. Configure Google OAuth for your domain"
echo ""
echo "✅ Backend deployed! Frontend deployment next..."