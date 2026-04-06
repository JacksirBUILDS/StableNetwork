/**
 * Cloudflare Workers version of Stable Network Backend
 * Deploy to Cloudflare Workers for serverless Minecraft admin panel
 */

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-admin-email',
    };

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health' && request.method === 'GET') {
      return new Response(JSON.stringify({
        status: 'ok',
        platform: 'cloudflare-workers',
        rconConfigured: !!(env.RCON_HOST && env.RCON_PASSWORD)
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // API endpoints
    if (url.pathname.startsWith('/api/')) {
      return handleApiRequest(request, env, corsHeaders);
    }

    // 404 for unknown routes
    return new Response('Not Found', {
      status: 404,
      headers: corsHeaders
    });
  }
};

async function handleApiRequest(request, env, corsHeaders) {
  const url = new URL(request.url);

  // Verify admin access
  const adminEmail = request.headers.get('x-admin-email');
  if (adminEmail !== env.ADMIN_EMAIL) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Admin access required'
    }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  try {
    // Ban endpoint
    if (url.pathname === '/api/ban' && request.method === 'POST') {
      const { username, reason } = await request.json();

      if (!username) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Username required'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const command = reason ? `/ban ${username} ${reason}` : `/ban ${username}`;
      const result = await sendRconCommand(env, command);

      return new Response(JSON.stringify({
        success: true,
        message: `${username} has been banned`,
        response: result
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Kick endpoint
    if (url.pathname === '/api/kick' && request.method === 'POST') {
      const { username, reason } = await request.json();

      if (!username) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Username required'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const command = reason ? `/kick ${username} ${reason}` : `/kick ${username}`;
      const result = await sendRconCommand(env, command);

      return new Response(JSON.stringify({
        success: true,
        message: `${username} has been kicked`,
        response: result
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Say endpoint
    if (url.pathname === '/api/say' && request.method === 'POST') {
      const { message } = await request.json();

      if (!message) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Message required'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const command = `/say ${message}`;
      const result = await sendRconCommand(env, command);

      return new Response(JSON.stringify({
        success: true,
        message: 'Message sent to all players',
        response: result
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Generic command endpoint
    if (url.pathname === '/api/command' && request.method === 'POST') {
      const { command } = await request.json();

      if (!command) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Command required'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const result = await sendRconCommand(env, command);

      return new Response(JSON.stringify({
        success: true,
        message: 'Command executed',
        response: result
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: false,
      error: 'Unknown endpoint'
    }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}

async function sendRconCommand(env, command) {
  // Cloudflare Workers don't support raw TCP sockets
  // We'll need to use a different approach:

  // Option 1: Use a WebSocket-based RCON client
  // Option 2: Call an external RCON service
  // Option 3: Use fetch to call a VPS-based RCON proxy

  if (env.RCON_PROXY_URL) {
    // If you have a VPS running the RCON proxy
    const response = await fetch(env.RCON_PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.RCON_PROXY_TOKEN}`
      },
      body: JSON.stringify({ command })
    });

    if (!response.ok) {
      throw new Error(`RCON proxy error: ${response.status}`);
    }

    const result = await response.json();
    return result.response;
  }

  // For now, return a placeholder response
  // You'll need to implement actual RCON communication
  console.log(`RCON Command: ${command}`);
  return `Command "${command}" would be sent to ${env.RCON_HOST}:${env.RCON_PORT}`;
}