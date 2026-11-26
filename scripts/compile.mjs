// Compiles the token templates with the same settings as the BNB Smart Chain deployment
// (bnbconfig.json) and writes one ABI file per contract to abi/.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import solc from 'solc';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const config = JSON.parse(readFileSync(join(root, 'bnbconfig.json'), 'utf8')).compiler;

const sources = {};
for (const file of readdirSync(join(root, 'contracts')).filter((f) => f.endsWith('.sol'))) {
  sources[`contracts/${file}`] = { content: readFileSync(join(root, 'contracts', file), 'utf8') };
}

function findImports(path) {
  try {
    return { contents: readFileSync(require.resolve(path), 'utf8') };
  } catch {
    return { error: `Not found: ${path}` };
  }
}

const input = {
  language: 'Solidity',
  sources,
  settings: {
    optimizer: config.optimizer,
    evmVersion: config.evmVersion,
    outputSelection: { '*': { '*': ['abi'] } },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
const errors = (output.errors ?? []).filter((e) => e.severity === 'error');
if (errors.length > 0) {
  for (const e of errors) console.error(e.formattedMessage);
  process.exit(1);
}

mkdirSync(join(root, 'abi'), { recursive: true });
for (const [source, contracts] of Object.entries(output.contracts)) {
  if (!source.startsWith('contracts/')) continue;
  for (const [name, artifact] of Object.entries(contracts)) {
    writeFileSync(join(root, 'abi', `${name}.json`), JSON.stringify(artifact.abi, null, 2) + '\n');
    console.log(`abi/${name}.json`);
  }
}
console.log(`Compiled with solc ${solc.version()}`);
