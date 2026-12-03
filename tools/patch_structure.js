// v50: patch individual items in structure-extra.js (one object literal per line) — called by apply_v50_item_fixes.py.
// argv: fixes.json path, "check"|"write". Prints JSON list of {id,field,old,new} changes.
const fs=require('fs'),vm=require('vm'),path=require('path');
const P=path.join(__dirname,'..','structure-extra.js');const fixes=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const write=process.argv[3]==='write';
const by={};fixes.forEach(f=>by[f.id]=f);const M={q:'s',o:'o',a:'a',why:'w'};const out=[];
const lines=fs.readFileSync(P,'utf8').split('\n');
for(let n=0;n<lines.length;n++){const m=/^(\s*){i:"(SX[^"]+)"/.exec(lines[n]);if(!m||!by[m[2]])continue;
  const tail=/},?\s*$/.exec(lines[n]);const comma=/,\s*$/.test(lines[n]);
  const obj=vm.runInNewContext('('+lines[n].trim().replace(/,\s*$/,'')+')');const f=by[m[2]];
  for(const [k,v] of Object.entries(f.set)){const kk=M[k];if(JSON.stringify(obj[kk])===JSON.stringify(v))continue;out.push({id:m[2],field:k,old:obj[kk],new:v});obj[kk]=v}
  lines[n]=m[1]+'{'+Object.keys(obj).map(k=>k+':'+JSON.stringify(obj[k])).join(',')+'}'+(comma?',':'');out.push({id:m[2],seen:true})}
if(write)fs.writeFileSync(P,lines.join('\n'));process.stdout.write(JSON.stringify(out));
