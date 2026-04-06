# AMP + Node.js Integration Guide

## Understanding Your Setup
- **Hostinger VPS** with AMP (Application Management Panel)
- AMP manages your Minecraft server
- You want to add our Node.js admin panel alongside AMP

## AMP Configuration Questions:
1. What AMP version are you running?
2. Is your Minecraft server already running through AMP?
3. What ports are currently in use?
4. Do you have access to the VPS command line?

## Integration Options:

### Option 1: Run Node.js Alongside AMP
```bash
# AMP typically uses ports 8080-8085 for its web interface
# We can run our Node.js on a different port (3000)

# On your VPS command line:
sudo apt update
sudo apt install nodejs npm

# Upload and run our application
cd /path/to/your/app
npm install --production
NODE_ENV=production node server.js
```

### Option 2: Use AMP's Built-in Web Server
- AMP has its own web server capabilities
- You might be able to deploy the HTML files directly in AMP
- The Node.js backend would still run separately

### Option 3: Docker Container (if AMP supports it)
- Run our Node.js app in a Docker container
- AMP might have Docker integration

## Quick Setup for Hostinger VPS:

1. **Connect via SSH:**
   ```bash
   ssh user@your-vps-ip
   ```

2. **Check what's running:**
   ```bash
   ps aux | grep -i amp
   netstat -tlnp | grep :80
   ```

3. **Install Node.js:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Upload our files:**
   ```bash
   # Use SCP or your preferred method
   scp stable-network-deploy.tar.gz user@your-vps-ip:~
   ```

5. **Extract and configure:**
   ```bash
   tar -xzf stable-network-deploy.tar.gz
   cd stable-network-deploy
   npm install --production
   nano config.json  # Configure your settings
   ```

6. **Start the application:**
   ```bash
   node server.js
   ```

## AMP Integration Notes:
- AMP typically reserves ports 8080-8085
- Our app uses port 3000 by default
- You might need to configure AMP's firewall to allow port 3000
- Check AMP's web interface for port management

## Need More Info:
Please tell me:
- Your AMP version
- Current AMP configuration
- Whether you can access VPS command line
- What ports AMP is using