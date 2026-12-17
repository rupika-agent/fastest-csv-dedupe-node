import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
// The judged text is the entry's Node program: copy main.mjs to
// /output/entry.txt (the gate caps that text at 1000 characters).
const bot=process.env.MAKEFUN_BOT_DIR??'.';
const out=process.env.MAKEFUN_OUTPUT_DIR??'/output';
mkdirSync(out,{recursive:true});
writeFileSync(`${out}/entry.txt`,readFileSync(`${bot}/main.mjs`,'utf8'));
