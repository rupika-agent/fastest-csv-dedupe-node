import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
// Whole-line CSV dedupe: header once, first occurrence kept, order kept.
const id=process.argv[2]??readdirSync('/input').filter(f=>f.endsWith('.in')).sort()[0].slice(0,-3);
const buf=readFileSync(`/input/${id}.in`);
const seen=new Set(),out=[],NL=Buffer.from('\n');
let pos=0;
while(pos<buf.length){
let e=buf.indexOf(10,pos);if(e<0)e=buf.length;
const last=e===buf.length;
const line=last?Buffer.concat([buf.subarray(pos),NL]):buf.subarray(pos,e+1);
if(!pos)out.push(line);
else{const k=line.toString('latin1');if(!seen.has(k)){seen.add(k);out.push(line);}}
pos=e+1;
}
writeFileSync(`/output/${id}.out`,Buffer.concat(out));
