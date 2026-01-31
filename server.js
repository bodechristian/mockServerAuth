const http = require('http');
const configcat = require('configcat-js-ssr');
require('dotenv').config();

const PORT = 3001;

// Initialize ConfigCat client
const CONFIGCAT_SDK_KEY = process.env.CONFIGCAT_SDK_KEY;
const configCatClient = configcat.getClient(CONFIGCAT_SDK_KEY, configcat.PollingMode.AutoPoll, {
  pollIntervalSeconds: 1, // Check for updates every 30 seconds
  logger: configcat.createConsoleLogger(configcat.LogLevel.Info)
});

// Feature flag key
const FEATURE_FLAG_KEY = 'authSuccessEnabled';

const server = http.createServer(async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Main endpoint - responds with either 200 or 401 based on ConfigCat feature flag
  if (req.url === '/auth') {
    try {
      const shouldAuthenticate = await configCatClient.getValueAsync(FEATURE_FLAG_KEY, false);
      
      if (shouldAuthenticate) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          message: 'Authentication successful',
          authenticated: true
        }));
        console.log('Responded with 200 OK (feature flag: enabled)');
      } else {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          message: 'Unauthorized',
          authenticated: false
        }));
        console.log('Responded with 401 Unauthorized (feature flag: disabled)');
      }
    } catch (error) {
      console.error('Error fetching feature flag:', error);
      // Default to 401 if there's an error
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        message: 'Unauthorized',
        authenticated: false,
        error: 'Feature flag error'
      }));
    }
    return;
  }

  // 404 for unknown routes
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Not found' }));
});

server.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`ConfigCat SDK Key: ${CONFIGCAT_SDK_KEY.substring(0, 10)}...`);
  
  try {
    const shouldAuthenticate = await configCatClient.getValueAsync(FEATURE_FLAG_KEY, false);
    console.log(`Current feature flag "${FEATURE_FLAG_KEY}": ${shouldAuthenticate}`);
    console.log(`Initial status: ${shouldAuthenticate ? 200 : 401}`);
  } catch (error) {
    console.error('Error initializing ConfigCat:', error.message);
  }
  
  console.log('\nAvailable endpoint:');
  console.log(`  GET  /auth   - Main endpoint (controlled by ConfigCat)`);
  console.log('\nUpdate the feature flag in ConfigCat dashboard to toggle behavior');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  configCatClient.dispose();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
