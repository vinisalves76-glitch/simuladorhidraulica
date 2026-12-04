'use strict';
const {app,BrowserWindow,protocol,session,net,shell,Menu,dialog,Notification}=require('electron');
const {autoUpdater}=require('electron-updater');
const path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs/promises');
const ROOT=path.join(__dirname,'web'),HOME='hidrolab://local/',smoke=process.argv.includes('--smoke-test');
protocol.registerSchemesAsPrivileged([{scheme:'hidrolab',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
function localUrl(s){try{const u=new URL(s);return u.protocol==='hidrolab:'&&u.hostname==='local'&&!u.username&&!u.password&&!u.port;}catch{return false;}}
function externalUrl(s){try{const u=new URL(s);return u.protocol==='https:'&&['simuladorhidraulica.vercel.app','contrem.vercel.app'].includes(u.hostname)&&!u.username&&!u.password&&!u.port;}catch{return false;}}
const error=status=>new Response('Recurso indisponível',{status,headers:{'Content-Type':'text/plain; charset=utf-8'}});
async function serve(req){
 if(!localUrl(req.url))return error(403);
 const u=new URL(req.url);
 if(u.pathname==='/api/help')return new Response(JSON.stringify({enabled:false,error:'Modo desktop offline'}),{status:req.method==='GET'?200:503,headers:{'Content-Type':'application/json'}});
 if(req.method!=='GET'&&req.method!=='HEAD')return error(405);
 let rel;
 try{rel=decodeURIComponent(u.pathname).replace(/^\/+/,'')||'index.html';}catch{return error(400);}
 if(rel.includes('\\')||rel.includes('\0')||rel.includes(':')||rel.split('/').some(p=>p==='..'||p.startsWith('.')))return error(403);
 const file=path.resolve(ROOT,rel),check=path.relative(ROOT,file);
 if(!check||check.startsWith('..')||path.isAbsolute(check))return error(403);
 try{if(!(await fs.stat(file)).isFile())return error(404);return await net.fetch(pathToFileURL(file).href);}catch{return error(404);}
}
let win;
function setupUpdates(){
 if(smoke||!app.isPackaged)return;
 autoUpdater.autoDownload=true;
 autoUpdater.autoInstallOnAppQuit=true;
 autoUpdater.allowDowngrade=false;
 autoUpdater.allowPrerelease=false;
 autoUpdater.disableDifferentialDownload=true;
 autoUpdater.on('error',err=>console.warn('Update unavailable:',err.message));
 autoUpdater.on('update-downloaded',info=>{
  if(win&&!win.isDestroyed())win.setTitle('HidroLab Desktop — atualização '+info.version+' pronta ao fechar');
  if(Notification.isSupported())new Notification({title:'HidroLab — nova versão pronta',body:'Salve seus circuitos. A atualização será instalada ao fechar o programa.'}).show();
 });
 const check=()=>autoUpdater.checkForUpdates().catch(err=>console.warn('Update:',err.message));
 setTimeout(check,3000).unref();setInterval(check,6*60*60*1000).unref();
}
async function start(){
 app.setAppUserModelId('br.contrem.hidrolab');
 const ses=session.fromPartition('persist:hidrolab-desktop');
 ses.protocol.handle('hidrolab',serve);
 ses.setPermissionRequestHandler((_wc,_permission,cb)=>cb(false));
 ses.setPermissionCheckHandler(()=>false);
 ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,cb)=>cb({cancel:true}));
 win=new BrowserWindow({show:!smoke,width:1440,height:900,minWidth:760,minHeight:520,title:'HidroLab Desktop',backgroundColor:'#f5f7fa',webPreferences:{partition:'persist:hidrolab-desktop',nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,webviewTag:false}});
 win.webContents.setWindowOpenHandler(({url})=>{if(externalUrl(url))shell.openExternal(url).catch(()=>{});return {action:'deny'};});
 win.webContents.on('will-navigate',(e,url)=>{if(localUrl(url))return;e.preventDefault();if(externalUrl(url))shell.openExternal(url).catch(()=>{});});
 win.webContents.on('will-redirect',(e,url)=>{if(!localUrl(url))e.preventDefault();});
 win.webContents.on('will-attach-webview',e=>e.preventDefault());
 Menu.setApplicationMenu(null);
 if(!smoke)win.maximize();
 await win.loadURL(HOME);
 if(smoke){
  const result=await win.webContents.executeJavaScript("({editor:!!document.getElementById('buildCanvas'),reconstruction:typeof reconOpen==='function',simulation:typeof integratedStart==='function',help:!!window.HidroLabHelp,offline:location.protocol==='hidrolab:',nodeHidden:typeof require==='undefined'})");
  if(!Object.values(result).every(Boolean))throw Error('Smoke test: '+JSON.stringify(result));
  const check=await win.webContents.executeJavaScript("(async()=>{let r=await fetch('/api/help');let j=await r.json();return r.ok&&j.enabled===false})()");
  if(!check)throw Error('Offline help check failed');
  app.exit(0);
 }else setupUpdates();
}
if(!app.requestSingleInstanceLock()&&!smoke)app.quit();else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
 app.whenReady().then(start).catch(e=>{console.error(e);if(!smoke)dialog.showErrorBox('HidroLab','Não foi possível abrir o aplicativo. '+e.message);app.exit(1);});
 app.on('window-all-closed',()=>app.quit());
}
