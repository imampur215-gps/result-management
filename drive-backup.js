/* Local IndexedDB durability + visible Google Drive My Drive backup.
 * The app creates/updates one JSON file inside My Drive/IRNPS Result Backup.
 * Configure a Google OAuth Web client ID in Settings before Drive backup can run.
 * নতুন: Drive থেকে Restore, কোন Google অ্যাকাউন্টে ব্যাকআপ গেছে তার ঠিকানা ও লিংক,
 * এবং অন্য ডিভাইসের নতুন ব্যাকআপ নিঃশব্দে মুছে ফেলা ঠেকানোর সুরক্ষা।
 */
(function(){
  'use strict';
  const DB='irmps_local_db', STORE='kv', KEY='result_bundle_v1';
  const CFG='irmps_drive_client_id_v1', LAST='irmps_drive_last_sync_v1';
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
  async function putKey(key,val){try{const d=await db();await new Promise((res,rej)=>{const tx=d.transaction(STORE,'readwrite');tx.objectStore(STORE).put(val,key);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});}catch(e){console.warn('IndexedDB mirror failed',e)}}
  async function putLocal(bundle){return putKey(KEY,bundle)}
  async function getLocal(){try{const d=await db();return await new Promise((res,rej)=>{const r=d.transaction(STORE).objectStore(STORE).get(KEY);r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error)})}catch(e){return null}}
  function bundle(){const b=typeof window.irmpsGetBackupBundle==='function'?window.irmpsGetBackupBundle():{version:2,exportedAt:new Date().toISOString(),school:null,data:null}; b.localSettings={certOptions:localStorage.getItem('irmps_cert_opts'),samUI:localStorage.getItem('irmps_sam_ui_v1'),casUI:localStorage.getItem('irmps_cas_ui_v1')}; return b;}
  const originalSave=window.saveData;
  window.saveData=function(){
    if(typeof originalSave==='function')originalSave();
    try{putLocal(bundle())}catch(e){}
    scheduleDriveBackup();
  };
  function status(s){const el=document.getElementById('driveBackupStatus');if(el)el.textContent=s;}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function fmt(t){try{return new Date(t).toLocaleString('bn-BD')}catch(e){return t||''}}
  function clientId(){return localStorage.getItem(CFG)||''}
  function lastSync(){return localStorage.getItem(LAST)||''}
  function setLast(t){try{if(t)localStorage.setItem(LAST,t)}catch(e){}}
  let token=null, timer=null, busy=false, folderId=null, conflict=false, acct=null;
  function scheduleDriveBackup(){if(!clientId()||!token||conflict)return;clearTimeout(timer);timer=setTimeout(()=>uploadBackup().catch(e=>{console.error(e);status('Drive ব্যাকআপ হয়নি: '+(e.message||e))}),1800)}
  function getToken(){return new Promise((resolve,reject)=>{
    if(!clientId())return reject(new Error('প্রথমে Google OAuth Client ID সংরক্ষণ করুন'));
    if(!window.google?.accounts?.oauth2)return reject(new Error('Google sign-in library লোড হয়নি; ইন্টারনেট সংযোগ পরীক্ষা করুন'));
    const c=google.accounts.oauth2.initTokenClient({client_id:clientId(),scope:SCOPE,callback:r=>{if(r.error)reject(new Error(r.error));else{token=r.access_token;resolve(token)}}});
    c.requestAccessToken({prompt:token?'':'consent'});
  })}
  async function api(url,opts={},retry=true){const t=token||await getToken();const r=await fetch(url,{...opts,headers:{Authorization:'Bearer '+t,...(opts.headers||{})}});if(r.status===401&&retry){token=null;await getToken();return api(url,opts,false)}if(!r.ok)throw new Error('Google Drive API '+r.status+': '+(await r.text()).slice(0,240));return r.status===204?null:r.json()}
  async function apiText(url,retry=true){const t=token||await getToken();const r=await fetch(url,{headers:{Authorization:'Bearer '+t}});if(r.status===401&&retry){token=null;await getToken();return apiText(url,false)}if(!r.ok)throw new Error('Google Drive API '+r.status+': '+(await r.text()).slice(0,240));return r.text()}
  async function loadAccount(){if(acct)return;try{const r=await api('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)');acct=r&&r.user&&r.user.emailAddress||null}catch(e){console.warn('about failed',e)}}
  // কোন অ্যাকাউন্টে ও কোথায় ব্যাকআপ আছে — সরাসরি Drive-এ খোলার লিংকসহ দেখানো
  function showLinks(file){
    const el=document.getElementById('driveBackupLinks');if(!el)return;
    let h='';
    if(acct)h+='<div>👤 ব্যাকআপ যাচ্ছে এই Google অ্যাকাউন্টে: <b>'+esc(acct)+'</b> — Drive অন্য অ্যাকাউন্টে খোলা থাকলে ফাইল দেখা যাবে না।</div>';
    const links=[];
    if(folderId)links.push('<a href="https://drive.google.com/drive/folders/'+encodeURIComponent(folderId)+'" target="_blank" rel="noopener">📂 Drive-এ ফোল্ডার খুলুন</a>');
    if(file&&file.webViewLink)links.push('<a href="'+esc(file.webViewLink)+'" target="_blank" rel="noopener">📄 ব্যাকআপ ফাইল খুলুন</a>');
    if(links.length)h+='<div>'+links.join(' · ')+'</div>';
    el.innerHTML=h;
  }
  async function findFolder(create){
    if(folderId)return folderId;
    const q="name='"+FOLDER.replace(/'/g,"\\'")+"' and mimeType='application/vnd.google-apps.folder' and trashed=false";
    const found=await api('https://www.googleapis.com/drive/v3/files?spaces=drive&q='+encodeURIComponent(q)+'&fields=files(id,name,mimeType)');
    if(found.files?.length){folderId=found.files[0].id;return folderId;}
    if(!create)return null;
    const created=await api('https://www.googleapis.com/drive/v3/files?fields=id,name',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FOLDER,mimeType:'application/vnd.google-apps.folder'})});
    folderId=created.id;return folderId;
  }
  async function ensureFolder(){return findFolder(true)}
  async function listBackup(parent){
    const q="'"+parent+"' in parents and name='"+FILE+"' and trashed=false";
    return api('https://www.googleapis.com/drive/v3/files?spaces=drive&orderBy='+encodeURIComponent('modifiedTime desc')+'&q='+encodeURIComponent(q)+'&fields=files(id,name,modifiedTime,size,webViewLink)');
  }
  // force=false: Drive-এ এমন ব্যাকআপ থাকলে যা এই ডিভাইস থেকে যায়নি, সেটি মুছে ফেলা হবে না
  async function uploadBackup(force){if(busy||!token)return false;busy=true;status('Google Drive-এর My Drive ফোল্ডারে ব্যাকআপ হচ্ছে…');try{
    const parent=await ensureFolder();
    const found=await listBackup(parent);
    const ex=found.files?.[0];
    if(ex&&!force){
      const ls=lastSync();
      if(!ls||new Date(ex.modifiedTime).getTime()>new Date(ls).getTime()+1500){
        conflict=true;
        status('⚠️ Drive-এ একটি ব্যাকআপ আছে (সংরক্ষিত: '+fmt(ex.modifiedTime)+') যা এই ডিভাইসের ডাটার সাথে মেলানো হয়নি। ডাটা হারানো এড়াতে স্বয়ংক্রিয় ব্যাকআপ থামানো হয়েছে। এই ডিভাইসে Drive-এর ডাটা আনতে "Drive থেকে Restore করুন" চাপুন। আর এই ডিভাইসের ডাটাই সঠিক হলে "Google Drive সংযোগ / Backup" চেপে নিশ্চিত করুন।');
        showLinks(ex);return false;
      }
    }
    conflict=false;
    if(ex&&force){try{await api('https://www.googleapis.com/drive/v3/files/'+ex.id+'/copy?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'irmps_backup_before_overwrite_'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',parents:[parent]})})}catch(e){console.warn('copy before overwrite failed',e)}}
    const body=JSON.stringify(bundle());const boundary='irmps_'+Math.random().toString(36).slice(2);
    const meta={name:FILE,mimeType:'application/json'};if(!ex)meta.parents=[parent];
    const multipart='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+body+'\r\n--'+boundary+'--';
    const url='https://www.googleapis.com/upload/drive/v3/files'+(ex?'/'+ex.id:'')+'?uploadType=multipart&fields=id,modifiedTime,webViewLink';
    const res=await api(url,{method:ex?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:multipart});
    if(res&&res.modifiedTime)setLast(res.modifiedTime);
    status('সর্বশেষ ব্যাকআপ My Drive/IRNPS Result Backup-এ সংরক্ষিত: '+new Date().toLocaleString('bn-BD'));
    showLinks(res);
    return true;
  }finally{busy=false}}
  async function connect(auto){try{await getToken();status('Google Drive সংযুক্ত। My Drive-এ ব্যাকআপ শুরু হচ্ছে…');await loadAccount();
    const ok=await uploadBackup(false);
    if(!ok&&conflict&&!auto){
      if(confirm('Drive-এ থাকা ব্যাকআপটি এই ডিভাইসের ডাটার চেয়ে ভিন্ন/নতুন হতে পারে।\n\nOK = এই ডিভাইসের ডাটা দিয়ে Drive-এর ব্যাকআপ প্রতিস্থাপন করুন (আগেরটির একটি কপি Drive-এ থেকে যাবে)\nCancel = কিছু বদলাবে না (Drive-এর ডাটা আনতে "Restore" ব্যবহার করুন)'))await uploadBackup(true);
    }
  }catch(e){status('সংযোগ সমস্যা: '+e.message);if(!auto)alert(e.message)}}
  // Drive থেকে ব্যাকআপ নামিয়ে এই ডিভাইসে Restore
  async function restore(){try{
    status('Drive থেকে ব্যাকআপ খোঁজা হচ্ছে…');
    if(!token)await getToken();
    await loadAccount();
    const parent=await findFolder(false);
    if(!parent)throw new Error('Drive-এ "'+FOLDER+'" ফোল্ডার পাওয়া যায়নি।\nসংযুক্ত অ্যাকাউন্ট: '+(acct||'অজানা')+'\nএই অ্যাপের একই Client ID দিয়ে আগে ব্যাকআপ নেওয়া থাকতে হবে, আর একই Google অ্যাকাউন্টে সাইন-ইন করতে হবে।');
    const found=await listBackup(parent);const f=found.files?.[0];
    if(!f)throw new Error('ফোল্ডারে "'+FILE+'" ফাইল পাওয়া যায়নি।');
    showLinks(f);
    const b=JSON.parse(await apiText('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media'));
    if(!b||!b.data||!Array.isArray(b.data.students))throw new Error('Drive-এর ব্যাকআপ ফাইলটি অবৈধ বা নষ্ট');
    const cur=(typeof window.irmpsGetBackupBundle==='function'&&window.irmpsGetBackupBundle().data)||{students:[],results:{}};
    const cnt=d=>'শিক্ষার্থী '+(d.students||[]).length+' জন, রেজাল্ট এন্ট্রি '+Object.keys(d.results||{}).length+'টি';
    const msg='Drive-এর ব্যাকআপ (সংরক্ষিত: '+fmt(f.modifiedTime)+')\n'+cnt(b.data)+'\n\nএই ডিভাইসে এখন\n'+cnt(cur)+'\n\nRestore করলে এই ডিভাইসের বর্তমান সব ডাটা Drive-এর ডাটা দিয়ে প্রতিস্থাপিত হবে। (সুরক্ষার জন্য বর্তমান ডাটার একটি কপি এই ব্রাউজারের IndexedDB-তে রাখা হবে।)\n\nচালিয়ে যাবেন?';
    if(!confirm(msg)){status('Restore বাতিল করা হয়েছে।');return}
    await putKey('pre_restore_v1',bundle());
    window.irmpsApplyBackupBundle(b);
    const ls=b.localSettings||{};
    try{if(ls.certOptions!=null)localStorage.setItem('irmps_cert_opts',ls.certOptions);if(ls.samUI!=null)localStorage.setItem('irmps_sam_ui_v1',ls.samUI);if(ls.casUI!=null)localStorage.setItem('irmps_cas_ui_v1',ls.casUI)}catch(e){}
    setLast(f.modifiedTime);conflict=false;
    status('✅ Restore সম্পন্ন (Drive ব্যাকআপ: '+fmt(f.modifiedTime)+')। অ্যাপ নতুন করে লোড হচ্ছে…');
    setTimeout(()=>location.reload(),1200);
  }catch(e){status('Restore সমস্যা: '+e.message);alert('Restore করা যায়নি:\n'+e.message)}}
  function saveSettings(){const v=document.getElementById('driveClientId').value.trim();if(!v){alert('Google OAuth Client ID দিন');return}localStorage.setItem(CFG,v);alert('Client ID সংরক্ষিত হয়েছে। এখন Google Drive সংযোগ করুন।')}
  function init(){const input=document.getElementById('driveClientId');if(input)input.value=clientId();const b=document.getElementById('driveConnectBtn');if(b)b.addEventListener('click',()=>connect(false));const s=document.getElementById('driveSaveClientBtn');if(s)s.addEventListener('click',saveSettings);const r=document.getElementById('driveRestoreBtn');if(r)r.addEventListener('click',restore);
    // Keep a durable IndexedDB mirror and attempt Drive backup on each app open.
    putLocal(bundle());if(clientId()){status('My Drive ব্যাকআপের জন্য সংযোগ যাচাই হচ্ছে…');setTimeout(()=>{if(!token)connect(true)},2200)}else status('প্রথমবার Google OAuth Client ID সেট করে Drive সংযোগ করুন।');
  }
  window.addEventListener('load',init);
  window.irmpsLocalBackup={getLocal,putLocal}; window.irmpsTriggerDriveBackup=scheduleDriveBackup; window.irmpsDriveRestore=restore;
})();
