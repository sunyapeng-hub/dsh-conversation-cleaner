import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {RootCoordinator} from '../src/host/coordinator.js';
import {SessionReleaseBridge} from '../src/host/session-release.js';
import {DshAdapter} from '../src/adapters/dsh.js';
import {Cleaner} from '../src/host/cleaner.js';

const installed=path.resolve('research/installed-next');
const load=name=>import(pathToFileURL(path.join(installed,'node_modules','@deepseek-ai',name,'lib/index.js')).href);
const {Context}=await load('cordis');
const {createUserMessage}=await load('dsh-llm');
const agentServices=['dsh-session','dsh-session-projection','dsh-agent','dsh-llm','dsh-system-prompt','dsh-tools','dsh-agent-loop'];

async function fixture(t,{withWorkspace=false}={}){
 const temporaryRoot=path.resolve(os.tmpdir());
 const root=await fs.mkdtemp(path.join(temporaryRoot,'cleaner-current-agent-'));
 const ctx=new Context();
 let coordinator;
 t.after(async()=>{
  await coordinator?.dispose();
  await ctx.fiber.dispose();
  assert.equal(path.dirname(root),temporaryRoot);
  await fs.rm(root,{recursive:true,force:true});
 });
 ctx.provide('baseDir',installed);
 for(const [name,config] of [['dsh-session-persistence-jsonl',{root:path.join(root,'sessions'),compression:'none'}],['dsh-host-webserver',{host:'127.0.0.1',port:0,compression:'none'}],...agentServices.map(name=>[name,{}]),...(withWorkspace?[['dsh-storage',{}],['dsh-storage-json',{root:path.join(root,'storages')}],['dsh-storage-domain',{backend:'json'}],['dsh-workspace',{}]]:[])]){
  const module=await load(name);
  const plugin=['dsh-session-persistence-jsonl','dsh-storage-json','dsh-storage-domain'].includes(name)?module:name==='dsh-host-webserver'?module.WebServer:module.default;
  const fork=ctx.plugin(plugin,config);
  await fork.await();
 }
 coordinator=new RootCoordinator(ctx);
 assert.equal(coordinator.install(),true,coordinator.reason);
 const bridge=new SessionReleaseBridge(ctx,coordinator);
 bridge.install();
 assert.equal(bridge.active,true,'the detected current runtime must enable native release');
 const create=(options={})=>ctx.get('agents').create({sessionId:'session-'+randomUUID(),...options});
 return {root,ctx,coordinator,bridge,create};
}

test('current native create captures its original handle and releases only the selected idle agent',async t=>{
 const {ctx,bridge,create}=await fixture(t);
 const selected=await create(),other=await create();
 assert.equal(bridge.describe(selected.agent.id).source,'captured-handle');
 assert.equal(bridge.blocker(selected.agent.id),undefined);
 await bridge.release([selected.agent.id]);
 assert.equal(ctx.get('agents').get(selected.agent.id),undefined);
 assert.equal(ctx.get('sessions').get(selected.agent.id),undefined);
 assert.equal(ctx.get('agents').get(other.agent.id),other.agent);
 assert.equal(ctx.get('sessions').get(other.agent.id),other.agent.session);
});

test('current native startup resume closes through the original lifecycle effect',async t=>{
 const {ctx,bridge,create}=await fixture(t);
 const original=await create(),id=original.agent.id;
 original.agent.session.append('session/title',{title:'Synthetic startup release fixture',messageSeqs:[],source:{kind:'user'}});
 await ctx.get('sessionPersistence').flush();
 await original.dispose();
 const factory=ctx.get('agents').requireFactory().target;
 const startup=await factory.resumeWith(ctx,ctx.get('sessionPersistence'),{resumeSessionId:id});
 assert.equal(bridge.handles.has(id),false,'configured resume bypasses the captured factory entry points');
 assert.equal(bridge.describe(id).source,'lifecycle-effect');
 assert.equal(bridge.blocker(id),undefined);
 await bridge.release([id]);
 assert.equal(ctx.get('agents').get(id),undefined);
 assert.equal(ctx.get('sessions').get(id),undefined);
 assert.ok(await ctx.get('sessionPersistence').stat(id),'release closes the runtime without deleting its stored conversation');
 await startup.dispose();
});

test('current native maintenance and queued input refuse release without closing the agent',async t=>{
 const {ctx,bridge,create}=await fixture(t);
 const {agent}=await create();
 const finish=Promise.withResolvers();
 const maintenance=agent.runMaintenance(()=>finish.promise);
 try{
  assert.equal(agent.status,'idle','maintenance shares the public idle status');
  assert.equal(bridge.blocker(agent.id),'SESSION_BUSY');
  await assert.rejects(bridge.release([agent.id]),{code:'SESSION_BUSY'});
  assert.equal(ctx.get('agents').get(agent.id),agent);
 }finally{finish.resolve();await maintenance;}
 assert.equal(bridge.blocker(agent.id),undefined);
 agent.send(createUserMessage({content:[{type:'text',text:'Synthetic queued input; never sent to a model.'}],source:{kind:'user'}}),'next-turn',false);
 assert.equal(agent.inbox.hasPending,true);
 await assert.rejects(bridge.release([agent.id]),{code:'SESSION_BUSY'});
 assert.equal(ctx.get('agents').get(agent.id),agent);
 agent.inbox.clear();
 await bridge.release([agent.id]);
 assert.equal(ctx.get('agents').get(agent.id),undefined);
});

test('current native permanent commit deletes only its selected conversation and preserves the other agent and workspace file',async t=>{
 const {root,ctx,coordinator,bridge,create}=await fixture(t,{withWorkspace:true});
 const cwd=path.join(root,'synthetic-workspace');
 await fs.mkdir(cwd);
 const keep=path.join(cwd,'keep.txt');
 await fs.writeFile(keep,'Preserved synthetic workspace file.');
 const workspace=await ctx.get('workspaceRegistry').create(cwd,'Synthetic cleanup workspace');
 const selected=await create({meta:{cwd}}),other=await create({meta:{cwd}});
 for(const [handle,title] of [[selected,'Synthetic selected conversation'],[other,'Synthetic surviving conversation']]){
  handle.agent.session.append('session/title',{title,messageSeqs:[],source:{kind:'user'}});
 }
 await ctx.get('sessionPersistence').flush();
 await workspace.attachSession(selected.agent.id);
 await workspace.attachSession(other.agent.id);
 const persistence=ctx.get('sessionPersistence');
 const selectedBefore=await persistence.stat(selected.agent.id),otherBefore=await persistence.stat(other.agent.id);
 const selectedLog=persistence.locate(selectedBefore.header).path,otherLog=persistence.locate(otherBefore.header).path;
 const otherBytes=await fs.readFile(otherLog);
 const adapter=new DshAdapter(ctx,{coordinator});
 adapter.releaseBridge=bridge;
 coordinator.beforeMutation=()=>adapter.checkRegistry();
 const cleaner=new Cleaner(adapter);
 const plan=await cleaner.plan({sessionId:selected.agent.id,mode:'chat_only',includeDescendants:false});
 assert.deepEqual(plan.blockers,[]);
 assert.ok(plan.candidates.length>0);
 assert.ok(plan.candidates.every(unit=>unit.kind==='session'));
 assert.equal(ctx.get('agents').get(selected.agent.id),selected.agent,'preview never closes its target');
 const result=await cleaner.commit({planId:plan.planId,confirmation:plan.confirmation,acknowledged:true,permanent:true});
 assert.equal(result.state,'PERMANENT');
 assert.equal(result.restorable,false);
 assert.equal(ctx.get('agents').get(selected.agent.id),undefined);
 assert.equal(await persistence.stat(selected.agent.id),undefined);
 await assert.rejects(fs.stat(selectedLog),{code:'ENOENT'});
 assert.equal(workspace.sessionIds.includes(selected.agent.id),false);
 assert.equal(ctx.get('agents').get(other.agent.id),other.agent);
 assert.equal(workspace.sessionIds.includes(other.agent.id),true);
 assert.deepEqual(await fs.readFile(otherLog),otherBytes);
 assert.equal(await fs.readFile(keep,'utf8'),'Preserved synthetic workspace file.');
 assert.deepEqual(await cleaner.pending(),[]);
});
