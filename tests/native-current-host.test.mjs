import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {RootCoordinator} from '../src/host/coordinator.js';

const installed=path.resolve('research/installed-next');
const moduleUrl=name=>pathToFileURL(path.join(installed,'node_modules',name,'lib/index.js')).href;
const {Context}=await import(moduleUrl('@deepseek-ai/cordis'));
const persistence=await import(moduleUrl('@deepseek-ai/dsh-session-persistence-jsonl'));
const {WebServer}=await import(moduleUrl('@deepseek-ai/dsh-host-webserver'));
const {default:NextWebServer}=await import(pathToFileURL(path.join(installed,'lib/webserver.js')).href);

async function fixture(t,serverClass) {
 const temporaryRoot=path.resolve(os.tmpdir());
 const root=await fs.mkdtemp(path.join(temporaryRoot,'cleaner-current-runtime-'));
 const ctx=new Context();
 ctx.provide('baseDir',installed);
 await ctx.plugin(persistence,{root,compression:'none'});
 await ctx.plugin(serverClass,{host:'127.0.0.1',port:0,compression:'none'});
 const coordinator=new RootCoordinator(ctx);
 t.after(async()=>{await coordinator.dispose();await ctx.fiber.dispose();assert.equal(path.dirname(root),temporaryRoot);await fs.rm(root,{recursive:true,force:true});});
 return {root,ctx,coordinator};
}

// Rejecting the installed, reviewed runtime must fail this test. Version facts
// come from the runtime package tree; install() receives no metadata override.
for(const [name,serverClass] of [['Web',WebServer],['NEXT',NextWebServer]])test(`current ${name} runtime discovers its exact versions and serializes mutations`,async t=>{
 const {ctx,coordinator}=await fixture(t,serverClass);
 ctx.webServer.register({kind:'exact',path:'/synthetic-current',handler(_req,res){res.end('accepted');}});
 assert.equal(coordinator.install(),true,coordinator.reason);
 assert.equal(coordinator.receiptBridgeSupported,true);
 const entered=Promise.withResolvers(),release=Promise.withResolvers();
 const held=coordinator.run(async()=>{entered.resolve();await release.promise;});
 await entered.promise;
 let mutated=false;
 const response=fetch(ctx.webServer.getOrigin()+'/synthetic-current',{method:'POST'}).then(res=>res.text()).then(text=>{mutated=true;return text;});
 try{await delay(50);assert.equal(mutated,false);}finally{release.resolve();await held;}
 assert.equal(await response,'accepted');
});

test('current runtime keeps resource method refusals and fallback handlers under coordination',async t=>{
 const {ctx,coordinator}=await fixture(t,WebServer);
 ctx.webServer.register({kind:'exact',path:'/synthetic-resource',resource:()=>new Response('read only')});
 ctx.webServer.registerFallback(async(_req,res)=>{res.end('fallback accepted');});
 assert.equal(coordinator.install(),true,coordinator.reason);
 const resource=await fetch(ctx.webServer.getOrigin()+'/synthetic-resource',{method:'POST'});
 assert.equal(resource.status,405);assert.equal(resource.headers.get('allow'),'GET, HEAD');
 const fallback=await fetch(ctx.webServer.getOrigin()+'/synthetic-fallback',{method:'POST'});
 assert.equal(await fallback.text(),'fallback accepted');
});
