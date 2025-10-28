x402frog8s — Ready-to-deploy Base (ERC-1155) + x402 mint server
===============================================================

This project is configured for your inputs:

- Collection name: x402frog8s (ERC-1155)
- Mint price: 1 USDC (on Base)
- Treasury: 0x1DEf6d9E7ba7256dF17d01Bf7D8FA62d82A27Fc4
- Metadata base URI (IPFS): https://ipfs.io/ipfs/bafybeiabfisrq64kdbutc4ysjrgfjr3e56ggj3icqfnd5zuliuu3gmz4ti/
- USDC contract on Base: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913
- Chain: Base (chainId 8453)

What I prepared for you:
- Solidity contract: contracts/x402frog8sCollection.sol
- Hardhat config and deploy script (scripts/deploy.js)
- Express server implementing x402 402-flow endpoints (/api/mint/:id and /api/mint/confirm)
- Auto-registration to x402scan on server start (requires PUBLIC_URL env var to be set to your public domain)
- .env.example with env variables to set

What I CANNOT do from here:
- I cannot deploy the contract to Base or host the server under a public domain on your behalf (I don't have access to your private key or hosting provider).
- You must run the deploy and start the server (steps below).

Quick deploy & host guide (minimum steps):
1. Install dependencies:
   ```bash
   npm install
   npm install --save-dev hardhat @nomiclabs/hardhat-ethers
   npm install express ethers dotenv node-fetch @openzeppelin/contracts
   ```
2. Fill `.env` using `.env.example`. Required values:
   - PRIVATE_KEY (your deployer / server owner private key — MUST be kept secret)
   - BASE_RPC (optional, default https://mainnet.base.org)
   - TREASURY (already set to your address)
   - COLLECTION_ADDRESS (fill after deploy)
   - PUBLIC_URL (your public domain, e.g., https://yourproject.example.com)
3. Deploy contract (Hardhat):
   ```bash
   npx hardhat run --network base scripts/deploy.js
   ```
   Save the printed contract address and put it into `.env` as COLLECTION_ADDRESS.
4. Host server (examples):
   - Quick local test: `node server.js` (but local `localhost` won't be reachable by x402scan)
   - To go public: Deploy to Render, Railway, Fly, or Vercel. Set environment variables there (including PRIVATE_KEY, COLLECTION_ADDRESS, PUBLIC_URL).
5. After server starts, it will attempt to register resource with x402scan using PUBLIC_URL + /api/mint/1.
6. Mint URL (template):
   If your PUBLIC_URL is `https://yourproject.example.com`, then the ready mint link will be:
   `https://yourproject.example.com/api/mint/1`

Important security notes:
- Never share PRIVATE_KEY. Use a deploy-only key and rotate keys for production if needed.
- Consider using a backend Vault or secrets manager for PRIVATE_KEY in production.
- Require at least 1–3 confirmations before mint to avoid chain reorganizations.

If you want, I can provide step-by-step commands for deploying the server to Render or Vercel and show the exact env settings to paste.
