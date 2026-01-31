# Mock Auth Server

A Node.js server that toggles between sending 401 (Unauthorized) and 200 (OK) responses using ConfigCat feature flags for secure, remote control.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure ConfigCat:**
   - Sign up at [ConfigCat](https://app.configcat.com) if you haven't already
   - Create a new config or use an existing one
   - Create a boolean feature flag named `authSuccessEnabled`
   - Copy your SDK key from the ConfigCat dashboard

3. **Set up environment variables:**
   - Edit the `.env` file and replace `YOUR_CONFIGCAT_SDK_KEY_HERE` with your actual ConfigCat SDK key:
   ```
   CONFIGCAT_SDK_KEY=your_actual_sdk_key_here
   ```

## Usage

Start the server:
```bash
npm start
```

The server runs on `http://localhost:3001` and uses the ConfigCat feature flag `authSuccessEnabled` to determine the response:
- `false` (default) = 401 Unauthorized
- `true` = 200 OK

## Endpoints

- **GET /auth** - Main endpoint that returns either 200 or 401 based on the ConfigCat feature flag
- **GET /status** - Check the current feature flag value and response status

## Examples

Test the auth endpoint:
```bash
curl http://localhost:3001/auth
```

Check current status:
```bash
curl http://localhost:3001/status
```

## Toggling the Response

Instead of using an insecure open endpoint, toggle the response by updating the `authSuccessEnabled` feature flag in your ConfigCat dashboard. The server checks for updates every 30 seconds automatically.

## Security

- The `/toggle` endpoint has been removed for security
- All configuration is managed securely through ConfigCat
- SDK key is stored in `.env` (gitignored) and never exposed
