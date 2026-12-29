import {kaiser} from './kaiser.mjs';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {lookup, parseInput} from './humana.mjs';

// Cloud Run checks the caller's IAM identity. For local development only listen on loopback.
export function createWorker(execute=(input,signal)=>input.network==='kaiser'?kaiser(input,signal):lookup(input,signal)) {
  let active=false;
  const html=readFileSync(new URL('./check.html',import.meta.url));
  return http.createServer({requestTimeout:10000},async (req,res)=>{
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    const reply=(status,body={})=>{
      res.writeHead(status,{'Content-Type':'application/json'});
      res.end(JSON.stringify(body));
    };
    if (req.url!=='/provider-check') return reply(404);
    if (req.method==='GET') {
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8',
        'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"});
      return res.end(html);
    }
    if (req.method!=='POST' || req.headers['content-type']!=='application/json') return reply(400);
    let input;
    try {
      let size=0;
      const parts=[];
      for await (const chunk of req) {
        size+=chunk.length;
        if (size>512) return reply(413);
        parts.push(chunk);
      }
      input=parseInput(JSON.parse(Buffer.concat(parts).toString("utf8")));
    } catch {return reply(400);}
    if (!input) return reply(422);
    if (active) return reply(429);
    active=true;
    const controller=new AbortController();
    res.on('close',()=>controller.abort());
    try {
      reply(200,await execute(input,controller.signal));
    } catch {reply(503);}
    finally {active=false;}
  });
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  createWorker().listen(Number(process.env.PORT||8080),process.env.K_SERVICE?'0.0.0.0':'127.0.0.1');
}
