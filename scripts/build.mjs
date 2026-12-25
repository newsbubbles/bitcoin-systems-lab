import fs from 'node:fs/promises';
const read=p=>fs.readFile(p,'utf8');
const strip=src=>src.replace(/^import .*;\s*$/gm,'').replace(/^export \{.*\};\s*$/gm,'');
const [engine,ui,relationships,ops,api,html,css,guide]=await Promise.all(['src/engine.js','src/ui.js','src/relationships.js','src/ops.js','src/api.js','src/index.html','src/style.css','src/guide.html'].map(read));
let manifest='{"capabilities":["mcp"]}';
try{manifest=await read('.openai/hosting.json')}catch(e){if(e.code!=='ENOENT')throw e}
const assets={html,css,js:strip(engine)+'\n'+strip(ui),guide};
await fs.rm('dist',{recursive:true,force:true});
await fs.mkdir('dist/server',{recursive:true});await fs.mkdir('dist/.openai',{recursive:true});
await fs.writeFile('dist/server/index.js',strip(engine)+'\n'+strip(relationships)+'\n'+strip(ops)+'\nconst ASSETS='+JSON.stringify(assets)+';\n'+strip(api)+'\nexport default {fetch:handler};\n');
await fs.writeFile('dist/.openai/hosting.json',manifest);
console.log("Built shared engine + typed op registry + browser client + worker adapters");
