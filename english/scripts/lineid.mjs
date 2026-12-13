import { lineId } from '../src/lib/speech.js';
import fs from 'node:fs';
const L = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
fs.writeFileSync(process.argv[3], JSON.stringify(L.map((x) => ({ ...x, id: lineId(x.lang, x.text) }))));
