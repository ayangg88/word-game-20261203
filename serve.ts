import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=resolve(fileURLToPath(new URL('./game',import.meta.url)));
const at=process.argv.indexOf('--port');const given=at<0?8080:Number(process.argv[at+1]);const port=Number.isInteger(given)&&given>0&&given<65536?given:8080;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.jpg':'image/jpeg','.png':'image/png'};
createServer((req,res)=>{let pathname;try{pathname=decodeURIComponent(new URL(req.url||'/', 'http://localhost').pathname);}catch{res.writeHead(400).end('bad path');return;}
  if(pathname.endsWith('/'))pathname+='index.html';const path=resolve(join(root,normalize(pathname)));
  if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end('outside game');return;}
  try{const stat=statSync(path);if(!stat.isFile())throw new Error('not a file');res.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream','content-length':stat.size,'cache-control':'no-store','x-content-type-options':'nosniff'});if(req.method==='HEAD')res.end();else createReadStream(path).pipe(res);}catch{res.writeHead(404).end('not found');}
}).listen(port,'127.0.0.1',()=>console.log(`LETTERFALL served at http://localhost:${port}`));
