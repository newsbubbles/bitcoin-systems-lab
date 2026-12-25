import { executeOperation,listOperations,errorJSON } from '../src/ops.js';
let [name='list_operations',raw]=process.argv.slice(2);
try{
 if(name==='list_operations'){console.log(JSON.stringify(listOperations(),null,2));process.exit(0)}
 if(raw==='-'){let chunks=[];for await(const c of process.stdin)chunks.push(c);raw=Buffer.concat(chunks).toString('utf8')}
 console.log(JSON.stringify(executeOperation(name,raw?JSON.parse(raw):{}),null,2));
}catch(e){console.error(JSON.stringify({error:errorJSON(e)},null,2));process.exitCode=2}
