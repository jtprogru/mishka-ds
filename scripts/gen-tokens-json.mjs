import { mkdirSync, writeFileSync } from 'node:fs';
import { formatTokens, readTokens, tokenFile } from './tokens.mjs';

const tokens = readTokens();
mkdirSync(new URL('.', tokenFile), { recursive: true });
writeFileSync(tokenFile, formatTokens(tokens));

const count = Object.keys(tokens.color.light).length + Object.keys(tokens.color.dark).length;
console.log(`tokens.json: ${count} цветовых токена, шкал — ${Object.keys(tokens.fontSize).length} размеров, ${Object.keys(tokens.space).length} отступов`);
