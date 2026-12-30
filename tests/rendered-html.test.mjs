import { createRequire } from "node:module";
import test from "node:test";
const require = createRequire(import.meta.url);
const {Miniflare}=require('miniflare');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('dist'),server=path.join(root,'server'),client=path.join(root,'client');
const files=fs.readdirSync(server,{recursive:true}).filter(f=>f.endsWith('.js')).sort((a,b)=>a==='index.js'?-1:b==='index.js'?1:0);
const mods=files.map(f=>({type:'ESModule',path:path.join(server,f)}));
const {d1,r2}=JSON.parse(fs.readFileSync(path.join(root,'.openai/hosting.json')));
const denied=[];
const mf=new Miniflare(require('miniflare').convertV4MiniflareOptions({host:'127.0.0.1',port:0,modules:mods,modulesRoot:server,compatibilityDate:'2026-12-17',compatibilityFlags:['nodejs_compat'],d1Databases:[d1],r2Buckets:r2?[r2]:[],assets:{directory:client,binding:'ASSETS',routerConfig:{has_user_worker:true}},outboundService:()=>{denied.push(1);return new Response('Offline',{status:403})}}));
test('production entry and routes',async()=>{
 try{
  for(const route of ['/']){
   const r=await mf.dispatchFetch('http://localhost'+route,{headers:{accept:'text/html'}});
   assert.equal(r.status,200,route);
   const html=await r.text();
   assert.match(html,/Christian Singles/i);
   assert.doesNotMatch(html,/Your site is taking shape|Building your site/);
  }
  assert.equal(denied.length,0);
 }finally{await mf.dispose()}
});
