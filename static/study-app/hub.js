/* Only the lock screen and an authenticated ciphertext are public. */
(function studyGate(){
'use strict';
const host=document.querySelector('#study-hub');
const bundle=window.studyVault;
const styleURL=document.getElementById('study-css')?.href;
const range=n=>Array.from({length:n},(_,i)=>i);
function landscape(){
 const fir=(x,y,h,color)=>`<path fill="${color}" d="M${x} ${y}l${-.22*h} ${.45*h}h${.1*h}l${-.18*h} ${.32*h}h${.12*h}l${-.19*h} ${.3*h}h${.74*h}l${-.19*h} ${-.3*h}h${.12*h}l${-.18*h} ${-.32*h}h${.1*h}Z"/>`;
 return `<svg class="scene" aria-hidden="true" viewBox="0 0 530 182" preserveAspectRatio="xMaxYMax meet"><defs>
 <linearGradient id="peak" x1="0" x2="1" y2="1"><stop stop-color="#99c1fc"/><stop offset="1" stop-color="#5687db"/></linearGradient>
 <linearGradient id="valley" x1="0" x2="1" y2="1"><stop stop-color="#b9dfff"/><stop offset="1" stop-color="#588bee"/></linearGradient>
 <linearGradient id="sun" x1="0" x2="0" y2="1"><stop stop-color="#ffcc77"/><stop offset="1" stop-color="#ffe3aa"/></linearGradient></defs>
 <circle cx="385" cy="63" r="42" fill="#fff7e1" opacity=".42"/><circle cx="385" cy="63" r="32" fill="url(#sun)"/>
 <path fill="white" opacity=".88" d="M95 65q4-6 24-6 3-11 16-10 14-24 34-3 12-4 16 9 24 0 26 10zM412 48q8-7 21-7c8-22 27-13 31-4 12-2 19 3 20 11z"/>
 <path d="M201 33q5-2 10 4 3-6 10-6m8-10q5-2 8 3 4-5 8-4m29 20q5-1 8 4 3-5 8-5" stroke="#698bcc" stroke-width="2" stroke-linecap="round" fill="none"/>
 <path fill="#c2dbff" d="M26 182 137 123l51-33 26 17 41-36 69 39 37-19 31 10 89-49 49 24v106z"/>
 <path fill="url(#peak)" d="m119 182 114-76 24-6 67-61 52 46 27 12 30 25 97 10v50z"/>
 <path fill="#d4eaff" d="m324 39-67 61-24 6-33 31 75-23 20-25 9 2z"/>
 <path fill="#f6fbff" d="M270 88l54-49 47 42-21-10-7 4-19-18-4 19-8-7-14 15-2-8z"/>
 <path fill="#92b9ef" d="m344 141 75-50 12-1 50-38 49 24v86z"/>
 <path fill="#edf7ff" d="m452 74 29-22 35 17-22-4-4 4-9-9-10 13 1-7z"/>
 <path fill="url(#valley)" d="M0 182q108-54 172-49c81 9 126 29 210-3s119-21 148-21v73z"/>
 <path fill="#5180cf" d="M137 182c69-28 90-37 144-30 64 9 148-39 249-46v76z"/>
 ${range(26).map(i=>fir(343+i*8,150-i*1.75-10*Math.sin(i*3),21+i%4*6,'#3e6bb8')).join('')}
 <path fill="#284f98" d="M263 183q122-9 158-33 79-40 109-25v58z"/>
 ${[ [498,58,81],[526,43,96],[465,88,57],[453,104,39],[205,116,54],[179,126,46],[161,140,33]].map(a=>fir(...a,'#2d569c')).join('')}
 <path fill="#f3faff" d="M84 182q68-26 126-24l48-14 31 1 42 15 38 22z"/>
 <path fill="#abcaf6" d="m190 182 50-19 44-9-13 10 29-5 56 23z"/>
 <g transform="translate(248 77) rotate(5 29 35)"><ellipse cx="30" cy="69" rx="32" ry="3" fill="#597ab0" opacity=".2"/>
 <path fill="#e99b39" d="M11 63h11l5 6H9q-3-2 2-6m21 1 8-2 10 6H32z"/>
 <path fill="#203653" d="M8 51Q8 29 14 15C18-4 43-5 47 13l1 15q13 25-2 36-19 8-34-2Z"/>
 <path fill="#f9fcff" d="M21 31C21 13 39 4 45 15l1 15c12 19 8 30-2 33-23 7-29-9-23-32"/>
 <circle cx="40" cy="17" r="2.5" fill="#15243b"/><path fill="#ffb544" d="M45 19l12 4-12 4z"/>
 <rect x="1" y="30" width="19" height="28" rx="7" fill="#3268d2"/><rect y="34" width="15" height="10" rx="4" fill="#5c99f3"/>
 <path fill="#253854" d="M28 36q-3 6 7 14 13 7 19-9-9 4-17-4z"/>
 <path d="M16 29q17 5 32 0M15 29l-13 9" fill="none" stroke="#f39a42" stroke-width="6" stroke-linecap="round"/>
 <path d="m49 38 5 30" stroke="#604e3a" stroke-width="2.3" stroke-linecap="round"/></g></svg>`
}

const lock='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/></svg>';
host.innerHTML=`<div class="study-lock"><section aria-labelledby="study-heading">
 <div class="lock-art">${landscape()}</div>
 <div class="lock-body">
 <h1 id="study-heading">Study Hub</h1>
 <p>输入访问密码，继续学习。</p>
 <form autocomplete="off">
  <div class="lock-field">${lock}
   <input type="password" aria-label="访问密码" aria-describedby="study-status" placeholder="访问密码" autocomplete="off" autocapitalize="none" spellcheck="false" required maxlength="512">
   <button type="button" aria-label="显示密码" aria-pressed="false">
    <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="m3 3 18 18"/></svg>
   </button>
  </div>
  <div id="study-status" role="status" aria-live="polite"></div>
  <button type="submit">解锁</button>
 </form>
 <small>刷新或关闭页面后会自动锁定</small>
 </div></section></div>`;
const form=host.querySelector('form'),entry=form.querySelector('input'),status=form.querySelector('[role=status]');
const toggle=form.querySelector('[type=button]'),submit=form.querySelector('[type=submit]');
let opened=false;
function visibility(show){
 entry.type=show?'text':'password';
 toggle.setAttribute('aria-pressed',String(show));
 toggle.setAttribute('aria-label',show?'隐藏密码':'显示密码');
}
function fail(message){
 status.textContent=message;
 entry.disabled=toggle.disabled=submit.disabled=true
}
function reset(){
 entry.value='';
 visibility(false)
}
toggle.addEventListener('click',()=>{visibility(entry.type==='password');entry.focus()});
entry.addEventListener('input',()=>{entry.removeAttribute('aria-invalid');status.textContent=''});
// Do not expose the previous view on a back/forward cache restoration.
window.addEventListener('pagehide',()=>{reset();host.hidden=true});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
async function decrypt(password){
 const bytes=Uint8Array.from(atob(bundle),v=>v.charCodeAt(0));
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({
  name:'PBKDF2',hash:'SHA-256',salt:bytes.slice(0,16),iterations:600000
 },material,{name:'AES-GCM',length:256},false,['decrypt']);
 const data=await crypto.subtle.decrypt({
  name:'AES-GCM',iv:bytes.slice(16,28),additionalData:new TextEncoder().encode('StudyHub-v1')
 },key,bytes.slice(28));
 const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).json()
}
// Keep the offline download locked too. Do not include runtime data or keys.
async function offline(){
 const response=await fetch(styleURL);
 if(!response.ok)throw Error('Styles unavailable');
 const css=await response.text();
 const code='window.studyVault='+JSON.stringify(bundle)+';('+studyGate.toString()+')();';
 return `<!doctype html><html lang="zh-CN" data-theme="auto"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Study Hub</title><style>body{max-width:1180px;margin:20px auto;padding:0 14px;background:#f4f6fa}@media(prefers-color-scheme:dark){body{background:#1d1e20}}${css}</style><body><div id="study-hub" lang="zh-CN"></div><script>${code.replace(/<\/script/gi,'<\\/script')}<\/script></body></html>`
}
function start(files){
 const script=document.createElement('script');
 script.studyKit={css:files['style.css'],offline,ready(){
  host.replaceChildren();
  opened=true;
  host.shadowRoot?.querySelector('h1')?.focus({preventScroll:true})
 }};
 script.textContent=files['course.js']+'\n'+files['hub.js'];
 document.body.append(script);
 script.remove()
}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(opened||submit.disabled||!entry.value)return;
 const pending=decrypt(entry.value);
 reset();
 entry.disabled=submit.disabled=toggle.disabled=true;
 submit.textContent='正在解锁…';
 status.textContent='';
 try{
  const files=await pending;
  start(files)
 }catch(error){
  if(error.name!=='OperationError'){
   fail('无法打开学习中心，请刷新页面后重试。');
   return
  }
  entry.disabled=submit.disabled=toggle.disabled=false;
  submit.textContent='解锁';
  status.textContent='密码不正确，请重新输入。';
  entry.setAttribute('aria-invalid','true');
  entry.focus()
 }
});
if(typeof bundle!=='string'||!bundle.length)fail('未能加载学习资料，请刷新后重试。');
else if(!window.crypto?.subtle||!window.DecompressionStream)fail('请使用支持安全解密的新版浏览器打开此页。')
})();
