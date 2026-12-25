import http from 'node:http';import fs from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const mod=new URL('../dist/server/index.js',import.meta.url);await fs.access(mod);const {default:worker}=await import(mod);
const port=Number(process.env.PORT??8787);const host='127.0.0.1';
http.createServer(async(req,res)=>{try{let parts=[],bytes=0;for await(const chunk of req){bytes+=chunk.length;if(bytes>100000){res.writeHead(413);res.end(JSON.stringify({error:{code:'REQUEST_TOO_LARGE',hint:'Split large requests.'}}));return}parts.push(chunk)}
const body=parts.length?Buffer.concat(parts):undefined;const response=await worker.fetch(new Request('http://'+host+':'+port+req.url,{method:req.method,headers:req.headers,body: ['GET','HEAD'].includes(req.method)?undefined:body}));res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
}catch(e){res.writeHead(400);res.end(JSON.stringify({error:{code:'REQUEST_ERROR',message:e.message,hint:'Check method, URL and JSON body.'}}))}}).listen(port,host,()=>console.log('Agent service (local only) http://'+host+':'+port));
