require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { ethers } = require('ethers');

const ERC20_ABI = [
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "function decimals() view returns (uint8)"
];

const provider = new ethers.providers.JsonRpcProvider(process.env.BASE_RPC || "https://mainnet.base.org");
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const TREASURY = process.env.TREASURY || "0x1DEf6d9E7ba7256dF17d01Bf7D8FA62d82A27Fc4";
// USDC on Base (mainnet)
const USDC_ADDRESS = process.env.USDC_ADDRESS || "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const USDC = new ethers.Contract(USDC_ADDRESS, ERC20_ABI, provider);

const COLLECTION_ADDRESS = process.env.COLLECTION_ADDRESS;
const COLLECTION_ABI = [
  "function mintFor(address to, uint256 id, uint256 amount, bytes data) external"
];
const collection = new ethers.Contract(COLLECTION_ADDRESS, COLLECTION_ABI, wallet);

const app = express();
app.use(bodyParser.json());

const PRICE_USDC = ethers.BigNumber.from(1).mul(ethers.BigNumber.from(10).pow(6)); // 1 USDC (6 decimals)

app.get('/api/mint/:id', (req, res) => {
  const id = req.params.id;
  const payload = {
    amount: "1.0",
    currency: "USDC",
    tokenAddress: USDC_ADDRESS,
    receiver: TREASURY,
    chainId: 8453,
    resource: `/api/mint/${id}`,
    name: "x402frog8s mint",
    description: "Mint a x402frog8s collectible (ERC-1155) for 1 USDC on Base.",
    metadataURI: "https://ipfs.io/ipfs/bafybeiabfisrq64kdbutc4ysjrgfjr3e56ggj3icqfnd5zuliuu3gmz4ti/"
  };
  res.status(402).json(payload);
});

app.post('/api/mint/confirm', async (req, res) => {
  const { txHash, id, buyer } = req.body;
  if (!txHash || !id || !buyer) return res.status(400).json({ error: "txHash, id, buyer required" });

  try {
    const receipt = await provider.getTransactionReceipt(txHash);
    if (!receipt || !receipt.logs) return res.status(400).json({ error: "tx not found or pending" });

    const iface = new ethers.utils.Interface(ERC20_ABI);
    let found = false;
    for (const log of receipt.logs) {
      if (log.address.toLowerCase() === USDC_ADDRESS.toLowerCase()) {
        try {
          const parsed = iface.parseLog(log);
          if (parsed.name === 'Transfer') {
            const to = parsed.args[1];
            const value = parsed.args[2];
            if (to.toLowerCase() === TREASURY.toLowerCase() && value.gte(PRICE_USDC)) {
              found = true;
              break;
            }
          }
        } catch (e) {}
      }
    }

    if (!found) return res.status(402).json({ error: "payment not detected or insufficient" });

    const tx = await collection.mintFor(buyer, id, 1, "0x");
    const txr = await tx.wait();
    return res.json({ success: true, mintTx: txr.transactionHash });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: String(err) });
  }
});

// auto-register with x402scan
async function registerResource(port) {
  try {
    const publicUrl = process.env.PUBLIC_URL || `http://localhost:${port}`;
    const resourceUrl = `${publicUrl}/api/mint/1`;
    console.log("Registering resource:", resourceUrl);

    const res = await fetch("https://x402scan.com/resources/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: resourceUrl })
    });
    const text = await res.text();
    console.log("x402scan:", res.status, text);
  } catch (err) { console.error("x402scan registration failed:", err); }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server listening on", PORT);
  registerResource(PORT);
});
