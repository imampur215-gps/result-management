/* Local IndexedDB durability + visible Google Drive My Drive backup.
 * The app creates/updates one JSON file inside My Drive/IRNPS Result Backup.
 * Configure a Google OAuth Web client ID in Settings before Drive backup can run.
 */
(function(){
  'use strict';
  const DB='irmps_local_db', STORE='kv', KEY='result_bundle_v1';
  const CFG='irmps_drive_client_id_v1';
  const FOLDER='IRNPS Result Backup', FILE='irmps_auto_backup.json';
  const SCOPE='https://www.googleapis.com/auth/drive.file';
  let dbPromise;
  function db(){
    if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{
      const req=indexedDB.open(DB,1);
      req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
      req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
    });
    return dbPromise;
  }
  async function putLocal(bundle){try{const d=await db();await new Promise((res,rej)=>{const tx=d.transaction(STORE,'readwrite');tx.objectStore(STORE).put(bundle,KEY);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});}catch(e){console.warn('IndexedDB mirror failed',e)}}
  async function getLocal(){try{const d=await db();return await new Promise((res,rej)=>{const r=d.transaction(STORE).objectStore(STORE).get(KEY);r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error)})}catch(e){return null}}
  function bundle(){const b=typeof window.irmpsGetBackupBundle==='function'?window.irmpsGetBackupBundle():{version:2,exportedAt:new Date().toISOString(),school:null,data:null}; b.localSettings={certOptions:localStorage.getItem('irmps_cert_opts'),samUI:localStorage.getItem('irmps_sam_ui_v1'),casUI:localStorage.getItem('irmps_cas_ui_v1')}; return b;}
  const originalSave=window.saveData;
  window.saveData=function(){
    if(typeof originalSave==='function')originalSave();
    try{putLocal(bundle())}catch(e){}
    scheduleDriveBackup();
  };
  function status(s){const el=document.getElementById('driveBackupStatus');if(el)el.textContent=s;}
  function clientId(){return localStorage.getItem(CFG)||''}
  let token=null, timer=null, busy=false, folderId=null;
  function scheduleDriveBackup(){if(!clientId()||!token)return;clearTimeout(timer);timer=setTimeout(()=>uploadBackup().catch(e=>{console.error(e);status('Drive ব্যাকআপ হয়নি: '+(e.message||e))}),1800)}
  function getToken(){return new Promise((resolve,reject)=>{
    if(!clientId())return reject(new Error('প্রথমে Google OAuth Client ID সংরক্ষণ করুন'));
    if(!window.google?.accounts?.oauth2)return reject(new Error('Google sign-in library লোড হয়নি; ইন্টারনেট সংযোগ পরীক্ষা করুন'));
    const c=google.accounts.oauth2.initTokenClient({client_id:clientId(),scope:SCOPE,callback:r=>{if(r.error)reject(new Error(r.error));else{token=r.access_token;resolve(token)}}});
    c.requestAccessToken({prompt:token?'':'consent'});
  })}
  async function api(url,opts={},retry=true){const t=token||await getToken();const r=await fetch(url,{...opts,headers:{Authorization:'Bearer '+t,...(opts.headers||{})}});if(r.status===401&&retry){token=null;await getToken();return api(url,opts,false)}if(!r.ok)throw new Error('Google Drive API '+r.status+': '+(await r.text()).slice(0,240));return r.status===204?null:r.json()}
  async function ensureFolder(){
    if(folderId)return folderId;
    const q="name='"+FOLDER.replace(/'/g,"\\'")+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
    const found=await api('https://www.googleapis.com/drive/v3/files?spaces=drive&q='+encodeURIComponent(q)+'&fields=files(id,name,mimeType)');
    if(found.files?.length){folderId=found.files[0].id;return folderId;}
    const created=await api('https://www.googleapis.com/drive/v3/files?fields=id,name',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FOLDER,mimeType:'application/vnd.google-apps.folder'})});
    folderId=created.id;return folderId;
  }
  async function uploadBackup(){if(busy||!token)return;busy=true;status('Google Drive-এর My Drive ফোল্ডারে ব্যাকআপ হচ্ছে…');try{
    const parent=await ensureFolder();
    const q="'"+parent+"' in parents and name='"+FILE+"' and trashed=false";
    const found=await api('https://www.googleapis.com/drive/v3/files?spaces=drive&q='+encodeURIComponent(q)+'&fields=files(id,name,modifiedTime)');
    const body=JSON.stringify(bundle());const boundary='irmps_'+Math.random().toString(36).slice(2);
    const meta={name:FILE,mimeType:'application/json'};if(!found.files?.length)meta.parents=[parent];
    const multipart='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+body+'\r\n--'+boundary+'--';
    const url='https://www.googleapis.com/upload/drive/v3/files'+(found.files?.length?'/'+found.files[0].id:'')+'?uploadType=multipart&fields=id,modifiedTime';
    await api(url,{method:found.files?.length?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:multipart});
    status('সর্বশেষ ব্যাকআপ My Drive/IRNPS Result Backup-এ সংরক্ষিত: '+new Date().toLocaleString('bn-BD'));
  }finally{busy=false}}
  async function connect(){try{await getToken();status('Google Drive সংযুক্ত। My Drive-এ ব্যাকআপ শুরু হচ্ছে…');await uploadBackup();}catch(e){status('সংযোগ সমস্যা: '+e.message);alert(e.message)}}
  function saveSettings(){const v=document.getElementById('driveClientId').value.trim();if(!v){alert('Google OAuth Client ID দিন');return}localStorage.setItem(CFG,v);alert('Client ID সংরক্ষিত হয়েছে। এখন Google Drive সংযোগ করুন।')}
  function init(){const input=document.getElementById('driveClientId');if(input)input.value=clientId();const b=document.getElementById('driveConnectBtn');if(b)b.addEventListener('click',connect);const s=document.getElementById('driveSaveClientBtn');if(s)s.addEventListener('click',saveSettings);
    // Keep a durable IndexedDB mirror and attempt Drive backup on each app open.
    putLocal(bundle());if(clientId()){status('My Drive ব্যাকআপের জন্য সংযোগ যাচাই হচ্ছে…');setTimeout(()=>{if(!token)connect()},2200)}else status('প্রথমবার Google OAuth Client ID সেট করে Drive সংযোগ করুন।');
  }
  window.addEventListener('load',init);
  window.irmpsLocalBackup={getLocal,putLocal}; window.irmpsTriggerDriveBackup=scheduleDriveBackup;
})();
