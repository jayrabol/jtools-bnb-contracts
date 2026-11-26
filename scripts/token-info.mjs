// Reads name, symbol, decimals and total supply of any BEP-20 token on BNB Smart Chain
// through the public RPC in bnbconfig.json.
// Usage: node scripts/token-info.mjs <tokenAddress>
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const network = JSON.parse(readFileSync(join(root, 'bnbconfig.json'), 'utf8')).networks.bscMainnet;

const token = process.argv[2];
if (!/^0x[0-9a-fA-F]{40}$/.test(token ?? '')) {
  console.error('Usage: node scripts/token-info.mjs <tokenAddress>');
  process.exit(1);
}

const SELECTORS = {
  name: '0x06fdde03',
  symbol: '0x95d89b41',
  decimals: '0x313ce567',
  totalSupply: '0x18160ddd',
};

async function call(data) {
  const res = await fetch(network.rpcUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: token, data }, 'latest'] }),
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error.message);
  return json.result;
}

function decodeString(hex) {
  const body = hex.slice(2);
  const length = parseInt(body.slice(64, 128), 16);
  return Buffer.from(body.slice(128, 128 + length * 2), 'hex').toString('utf8');
}

const [name, symbol, decimals, totalSupply] = await Promise.all([
  call(SELECTORS.name).then(decodeString),
  call(SELECTORS.symbol).then(decodeString),
  call(SELECTORS.decimals).then((h) => Number(BigInt(h))),
  call(SELECTORS.totalSupply).then((h) => BigInt(h)),
]);

const whole = totalSupply / 10n ** BigInt(decimals);
console.log(`Network:      ${network.name} (chain ID ${network.chainId})`);
console.log(`Token:        ${token}`);
console.log(`Name:         ${name}`);
console.log(`Symbol:       ${symbol}`);
console.log(`Decimals:     ${decimals}`);
console.log(`Total supply: ${whole.toLocaleString('en-US')}`);
console.log(`Explorer:     ${network.explorer}/token/${token}`);
