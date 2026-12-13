# Amazon Creators API Setup Guide (Amazon India — amazon.in)

ELF COUNCIL uses the official **Amazon Creators API** (OAuth 2.0 via Login with Amazon), replacing the deprecated PA-API 5.0.

## 1. Prerequisites
1. An active, approved **Amazon Associates (`amazon.in`)** account in good standing.
2. Qualifying account status required by Amazon India to enable Creators API access.

## 2. Generate Creators API Credentials
1. Sign in to **Amazon.in Associates Central** (`https://affiliate-program.amazon.in/`).
2. Open **Tools → Creators API**.
3. Click **Create Application** and generate your **Credential ID** and **Credential Secret** (save the secret immediately; it is shown only once).
4. Note your **Associate Tracking ID / Partner Tag** (e.g., `yourtag-21`).

## 3. Configure `.env.local`
Create `.env.local` in the project root (`C:\Users\suhas\.gemini\antigravity\scratch\elf-council\.env.local`):

```env
GEMINI_API_KEY=your_gemini_api_key
AMAZON_CREATORS_API_CLIENT_ID=your_credential_id
AMAZON_CREATORS_API_CLIENT_SECRET=your_credential_secret
AMAZON_ASSOCIATE_TAG=your_amazon_in_associate_tag
```

Restart the server (`npm.cmd run build && npm.cmd run start`).

## 4. Fallback Behavior When Unconfigured
When `AMAZON_CREATORS_API_CLIENT_ID`, `AMAZON_CREATORS_API_CLIENT_SECRET`, or `AMAZON_ASSOCIATE_TAG` are omitted:
- ELF COUNCIL never fabricates product photos, ASINs, prices, or reviews.
- It runs in clearly labeled **Demo / Search-Link Mode** and provides real `https://www.amazon.in/s?k=...` search links labeled **"Search on Amazon"**.
