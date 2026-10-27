import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
const port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain'};
http.createServer((req,res)=>{
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return}
 if(pathname==='/__preview/mobile'){
  const params=new URL(req.url,'http://localhost').searchParams;
  const width=Math.min(800,Math.max(320,Number(params.get('width'))||390));
  const page=params.get('page')||'/';
  const safePage=/^\/[a-z0-9/#-]*$/i.test(page)?page:'/';
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
  res.end(`<!doctype html><html><head><title>Mobile layout preview</title><style>body{margin:0;background:#252525;display:flex;justify-content:center}iframe{width:${width}px;height:100vh;border:0;background:#101110}output{position:fixed;left:10px;bottom:10px;color:#ddd;font:11px monospace;max-width:240px}</style></head><body><iframe title="Portfolio mobile viewport" src="${safePage}"></iframe><output id="metrics">Checking layout…</output><script>document.querySelector('iframe').addEventListener('load',()=>{const d=document.querySelector('iframe').contentDocument;d.fonts.ready.then(()=>{document.querySelector('#metrics').textContent='Viewport: '+d.documentElement.clientWidth+'px. Content: '+d.documentElement.scrollWidth+'px. '+(d.documentElement.scrollWidth<=d.documentElement.clientWidth?'No horizontal overflow.':'OVERFLOW');});});</script></body></html>`);return;
 }
 let file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 let status=200;if(!fs.existsSync(file)){file=path.join(root,'404.html');status=404}
 res.writeHead(status,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});fs.createReadStream(file).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log(`Local: http://localhost:${port}`));
