const express = require('express');
const cors = require('cors');
const net = require('net');
const fs = require('fs');
const path = require('path');

const app = express();

// Load configuration
const configPath = path.join(__dirname, 'config.json');
let config;
try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
} catch (err) {
    console.error('Config file not found, using defaults');
    config = {
        production: {
            backendUrl: "https://api.yourdomain.com",
            googleClientId: "your-google-client-id",
            adminEmail: "your-admin-email@domain.com",
            rcon: {
                host: "your-minecraft-server-ip",
                port: 25575,
                password: "your-rcon-password"
            }
        }
    };
}

// Use production config in production, development otherwise
const isProduction = process.env.NODE_ENV === 'production';
const currentConfig = isProduction ? config.production : config.development;

// RCON Configuration
const RCON_CONFIG = currentConfig.rcon;

// RCON Client Class
class RconClient {
    constructor(host, port, password) {
        this.host = host;
        this.port = port;
        this.password = password;
        this.socket = null;
        this.authenticated = false;
        this.requestId = 1;
        this.callbacks = new Map();
    }

    connect() {
        return new Promise((resolve, reject) => {
            this.socket = net.createConnection(this.port, this.host);

            this.socket.on('data', (data) => {
                this.handleData(data);
            });

            this.socket.on('error', (err) => {
                console.error('Socket error:', err);
                this.authenticated = false;
                reject(err);
            });

            this.socket.on('close', () => {
                console.log('RCON connection closed');
                this.authenticated = false;
            });

            // Authenticate after connection
            this.socket.on('connect', () => {
                console.log('Connected to RCON server');
                this.authenticate().then(() => {
                    resolve();
                }).catch(reject);
            });

            // Timeout
            setTimeout(() => {
                if (!this.authenticated) {
                    reject(new Error('Connection timeout'));
                }
            }, 5000);
        });
    }

    authenticate() {
        return this.sendCommand(this.password, 3); // Type 3 = login
    }

    sendCommand(command, type = 2) {
        return new Promise((resolve, reject) => {
            if (!this.socket || !this.socket.writable) {
                reject(new Error('Socket not available'));
                return;
            }

            const id = this.requestId++;
            const commandBuffer = Buffer.from(command + '\0');
            const size = 10 + commandBuffer.length;

            const packet = Buffer.alloc(4 + size);
            packet.writeInt32LE(size, 0);
            packet.writeInt32LE(id, 4);
            packet.writeInt32LE(type, 8);
            commandBuffer.copy(packet, 12);
            packet.writeInt32LE(0, 12 + commandBuffer.length); // Empty string terminator

            const callback = {
                resolve,
                reject,
                timeout: setTimeout(() => {
                    this.callbacks.delete(id);
                    reject(new Error('Command timeout'));
                }, 10000)
            };

            this.callbacks.set(id, callback);

            try {
                this.socket.write(packet);
            } catch (err) {
                this.callbacks.delete(id);
                reject(err);
            }
        });
    }

    handleData(data) {
        try {
            if (data.length < 12) return;

            const size = data.readInt32LE(0);
            const id = data.readInt32LE(4);
            const type = data.readInt32LE(8);

            // Extract response body
            const bodyStart = 12;
            const bodyEnd = Math.min(4 + size, data.length) - 1; // Exclude null terminator
            const body = data.toString('utf8', bodyStart, bodyEnd);

            if (type === 0 && id === 1) {
                // Login response
                console.log('RCON authenticated successfully');
                this.authenticated = true;
            }

            const callback = this.callbacks.get(id);
            if (callback) {
                clearTimeout(callback.timeout);
                this.callbacks.delete(id);
                callback.resolve(body);
            }
        } catch (err) {
            console.error('Error handling data:', err);
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.destroy();
            this.socket = null;
            this.authenticated = false;
        }
    }
}

// Global RCON connection
let rconClient = null;

// Initialize RCON connection on startup
async function initializeRcon() {
    try {
        rconClient = new RconClient(RCON_CONFIG.host, RCON_CONFIG.port, RCON_CONFIG.password);
        await rconClient.connect();
        console.log('RCON client ready');
    } catch (err) {
        console.error('Failed to initialize RCON:', err);
        // Retry in 5 seconds
        setTimeout(initializeRcon, 5000);
    }
}

// Admin verification middleware
function verifyAdmin(req, res, next) {
    const adminEmail = req.headers['x-admin-email'];
    if (adminEmail === currentConfig.adminEmail) {
        next();
    } else {
        res.status(403).json({ success: false, error: 'Admin access required' });
    }
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        rconConnected: rconClient && rconClient.authenticated
    });
});

// Generic command endpoint
app.post('/api/command', verifyAdmin, async (req, res) => {
    const { command } = req.body;

    if (!command) {
        return res.status(400).json({ success: false, error: 'No command provided' });
    }

    if (!rconClient || !rconClient.authenticated) {
        return res.status(503).json({ success: false, error: 'RCON not connected' });
    }

    try {
        const response = await rconClient.sendCommand(command);
        res.json({ success: true, message: 'Command executed', response });
    } catch (err) {
        console.error('Command error:', err);
        res.json({ success: false, error: err.message });
    }
});

// Ban endpoint
app.post('/api/ban', verifyAdmin, async (req, res) => {
    const { username, reason } = req.body;

    if (!username) {
        return res.status(400).json({ success: false, error: 'No username provided' });
    }

    if (!rconClient || !rconClient.authenticated) {
        return res.status(503).json({ success: false, error: 'RCON not connected' });
    }

    try {
        const command = reason ? `/ban ${username} ${reason}` : `/ban ${username}`;
        await rconClient.sendCommand(command);
        res.json({ success: true, message: `${username} has been banned` });
    } catch (err) {
        console.error('Ban error:', err);
        res.json({ success: false, error: err.message });
    }
});

// Kick endpoint
app.post('/api/kick', verifyAdmin, async (req, res) => {
    const { username, reason } = req.body;

    if (!username) {
        return res.status(400).json({ success: false, error: 'No username provided' });
    }

    if (!rconClient || !rconClient.authenticated) {
        return res.status(503).json({ success: false, error: 'RCON not connected' });
    }

    try {
        const command = reason ? `/kick ${username} ${reason}` : `/kick ${username}`;
        await rconClient.sendCommand(command);
        res.json({ success: true, message: `${username} has been kicked` });
    } catch (err) {
        console.error('Kick error:', err);
        res.json({ success: false, error: err.message });
    }
});

// Say endpoint
app.post('/api/say', verifyAdmin, async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ success: false, error: 'No message provided' });
    }

    if (!rconClient || !rconClient.authenticated) {
        return res.status(503).json({ success: false, error: 'RCON not connected' });
    }

    try {
        const command = `/say ${message}`;
        await rconClient.sendCommand(command);
        res.json({ success: true, message: 'Message sent to all players' });
    } catch (err) {
        console.error('Say error:', err);
        res.json({ success: false, error: err.message });
    }
});

// Start server
const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend server running on port ${PORT}`);
    initializeRcon();
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('Shutting down gracefully...');
    if (rconClient) {
        rconClient.disconnect();
    }
    process.exit(0);
});
