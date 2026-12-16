/* Study Hub · the curriculum, tasks and review history share one local record. */
(async function initStudy(){
'use strict';
const host=document.querySelector('#study-hub'),root=host.attachShadow({mode:'open'});
const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
const dark=()=>host.toggleAttribute('dark',document.documentElement.dataset.theme==='dark'||(document.documentElement.dataset.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches));
dark();new MutationObserver(dark).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',dark);
// Old cached HTML has no preload. Resolve relative to this script in that case.
// The standalone HTML uses an inline script and a bundled stylesheet.
const cssURL=document.querySelector('#study-css')?.href ||
 (document.currentScript?.src ? new URL('style.css?v=4',document.currentScript.src).href : '');
if(cssURL){
 const placeholder=document.createElement('slot'),link=document.createElement('link');
 link.rel='stylesheet';link.href=cssURL;
 const ready=new Promise(resolve=>{
  link.onload=()=>resolve(true);
  link.onerror=()=>resolve(false);
 });
 root.append(placeholder,link);
 if(!await ready){
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='重新加载';
  retry.onclick=()=>location.reload();
  host.replaceChildren('学习中心样式加载失败，请检查网络后重试。 ',retry);
  return
 }
 placeholder.remove();
}else{
 root.append(document.querySelector('#inline').content.querySelector('#inline-style').cloneNode(true))
}
const base=document.createElement('div');base.className='app';
base.innerHTML='<div class="mobilehead"></div><aside class="side"></aside><div class="workspace"><div id="alert" role="alert"></div><div id="main"></div></div><dialog id="dialog" aria-label="学习中心"></dialog><div role="status" id="notice"></div>';root.append(base);
const main=$('#main'),dialog=$('#dialog');
const {links,algorithms:algo,legacy,modulesLLM,syllabus,weeksLLM,readingGuide=[],workshops=[]}=window.studyCourses;
const icons={
map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
folder:'<path d="M2 7a3 3 0 0 1 3-3h5l2.5 3H19a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3zM2.5 10h19"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
play:'<path d="M7 5a1 1 0 0 1 1.6-.9l11 7c.7.4.7 1.4 0 1.8l-11 7A1 1 0 0 1 7 19z" fill="currentColor"/>',
check:'<path d="m5 12 4.5 4.5L19 7"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
book:'<path d="M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
flag:'<path d="M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0"/>',
list:'<path d="M10 5h11M10 12h11M10 19h11M3 5h1M3 12h1M3 19h1"/>',
config:'<path d="M3 6h3m4 0h11M3 18h3m4 0h11M3 12h11m4 0h3"/><circle cx="8" cy="6" r="2"/><circle cx="8" cy="18" r="2"/><circle cx="16" cy="12" r="2"/>',
down:'<path d="m7 10 5 5 5-5"/>',save:'<path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M12 3v12m-5-5 5 5 5-5"/>',
chip:'<rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
net:'<rect x="9" y="2" width="6" height="6" rx="1.4"/><rect x="2" y="16" width="6" height="6" rx="1.4"/><rect x="16" y="16" width="6" height="6" rx="1.4"/><path d="M12 8v4H5v4m7-4h7v4"/>',
link:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
pencil:'<path d="m3 21 5-1L21 7l-4-4L4 16zM14 6l4 4"/>',
layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>'
};
const ico=(n,s=19)=>'<svg class="ico" aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>';
function art(n,id='node'){
 const uid=id+n,g=n>=6&&n<=11;
 const palette=g?['#e6fff7','#a5f3db','#49d4ae','#15ae88','#008769','#096152','#075448']:['#f3f8ff','#c2dbff','#81b1ff','#5689ff','#345eec','#2448c4','#1d3a9e'];
 const grad=k=>'url(#'+uid+'x'+k+')';
 const [w,a,b,c,d,e,h]=palette;
 const def=[ [w,a],[a,c],[b,d],[c,e],[d,h],['#fff',w],[w,b] ].map(([x,y],k)=>'<linearGradient id="'+uid+'x'+k+'" x1=".16" y1="0" x2=".72" y2="1"><stop stop-color="'+x+'"/><stop offset="1" stop-color="'+y+'"/></linearGradient>').join('');
 const box=(x,y,l,r,f,rad=3,s='none',u=1)=>'<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+r+'" rx="'+rad+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+u+'"/>';
 const path=(p,f='none',s='none',u=1)=>'<path d="'+p+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+u+'"/>';
 const circ=(x,y,r,f,s='none',u=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+u+'"/>';
 const line=(x,y,xx,yy,f,l)=>path('M'+x+' '+y+'L'+xx+' '+yy,'none',f,l);
 const loop=(k,fun)=>Array.from({length:k},(_,i)=>fun(i)).join('');
 function cube(x,y,r,s=1){
   let half=r*.51;return '<g transform="translate('+x+' '+y+')">'+path('M0 0 '+r+' '+half+' 0 '+2*half+' -'+r+' '+half+'Z',grad(s-1),'#ffffff',.8)+path('M-'+r+' '+half+' 0 '+2*half+'v'+r+'l-'+r+' -'+half+'Z',grad(s),'#ffffff',.8)+path('M'+r+' '+half+' 0 '+2*half+'v'+r+'l'+r+' -'+half+'Z',grad(s+1),'#ffffff',.8)+'</g>';
 }
 function tile(y,k){
 return '<g transform="translate(0 '+y+')">'+path('M10 19v6q0 2 5 4l29 14q4 2 8 0l29-14q5-2 5-4v-6',grad(k+1))+path('M13 16 44 2Q48 0 52 2L83 16Q90 19 83 22L52 37Q48 39 44 37L13 22Q6 19 13 16',grad(k),w,1.3)+'</g>';
 }
 function pin(x,y,r=8,hl=false){return circ(x,y+2,r,hl?d:e)+circ(x,y,r,grad(hl?0:2),w,1.7)+circ(x-1.5,y-2,1.8,'#ffffffbb')}
 let out='';
 if(n===0){out=loop(2,j=>loop(2,i=>loop(2,k=>cube(48+(k-i)*17,26-j*18+(i+k)*9,16.9, (i===0&&k===1&&j===1)?1:2))))}
 if(n===1){out=tile(38,3)+tile(23,2)+tile(8,0)+'<g transform="translate(48 27) scale(1 .48) rotate(45)">'+loop(3,i=>loop(3,j=>box(-17+i*12,-17+j*12,10,10,i===j?d:c,1.5)))+'</g>'}
 if(n===2){out='<g transform="rotate(-9 48 45)">'+loop(4,i=>{let v=28+i*13;return line(12,v,84,v,b,5)+line(v,9,v,81,b,5)})+box(18,18,60,58,grad(4),11)+box(18,14,60,58,grad(1),11,w,1.3)+box(24,20,48,46,grad(3),8,w,1.4)+'<text x="48" y="49" fill="#fff" font-family="Arial,sans-serif" text-anchor="middle" font-size="17" font-weight="bold">GPT</text></g>'}
 if(n===3){out='<g transform="rotate(-10 43 44)">'+box(17,15,47,60,grad(3),6)+box(24,10,47,60,grad(1),6,w,1.4)+box(30,15,42,56,grad(5),5,b,1.2)+line(39,27,53,27,c,4)+line(39,36,62,36,b,3)+line(39,44,59,44,b,3)+'</g>'+line(68,61,81,74,e,8)+circ(57,51,16,grad(0),d,5)+path('M49 50q1-6 8-7','none','#fff',3)}
 if(n===12){out='<g transform="rotate(-8 48 44)">'+box(15,16,68,60,grad(3),9)+box(12,11,68,60,grad(0),9,w,1.4)+path('M22 20v41h49','none',b,2.4)+line(24,54,68,22,d,3.5)+[41,48,34,38,23].map((y,i)=>pin(29+i*9,y,4,i%2===1)).join('')+'</g>'}
 if(n===13){out=loop(2,k=>loop(3,i=>loop(2,j=>line(48,17+26*i,18+60*k,30+28*j,b,2.5))))+loop(3,i=>pin(48,17+26*i,8))+loop(2,k=>loop(2,j=>pin(18+60*k,30+28*j,8,k===0)))}
 if(n===14){out='<g transform="skewY(-9) translate(1 8)">'+box(12,15,72,60,grad(3),10)+box(10,10,72,60,grad(0),10,w,1.3)+box(16,16,60,48,grad(5),6)+loop(4,i=>box(22+i*13,58-[16,28,22,36][i],9,[16,28,22,36][i],grad(i%2===0?1:3),2.5))+'</g>'}
 if(n===5){out='<g transform="skewY(-9) translate(0 8)">'+box(17,17,64,58,grad(3),9)+box(14,14,63,57,grad(0),9,w,1.5)+loop(3,i=>line(26,29+i*14,65,29+i*14,b,4)+line(26,29+i*14,[40,57,35][i],29+i*14,d,4)+pin([40,57,35][i],29+i*14,5.8))+'</g>'}
 if(n===6){out=loop(3,i=>cube(28+20*i,46-10*i,18.8,1+(i%2)))+path('M17 39 69 13','none',c,2)+circ(17,39,3,d)+circ(69,13,3,d)}
 if(n===7){out='<g transform="rotate(-10 48 47)">'+loop(4,i=>box(15+i*16,51-i*11,13,22+i*11,grad(i===3?3:1),3,w,1.3))+'</g>'+line(33,41,45,54,e,7)+circ(29,31,15,grad(5),d,4)+path('M23 31h12','none',c,2.5)}
 if(n===8){out=path('M48 19V32H29V46M48 32h20v14M29 46V58H16v10M29 58h13v10M68 46v12H57v10M68 58h13v10','none',c,3)+pin(48,17,10)+pin(29,44,9,true)+pin(68,44,9,true)+[16,42,57,81].map(x=>pin(x,68,7)).join('')}
 if(n===9){out=path('M24 28 53 14 78 43 58 70 20 62 24 28 58 70 53 14 20 62 78 43 24 28','none',c,2.6)+pin(24,28,8,true)+pin(53,14,8)+pin(78,43,9,true)+pin(58,70,9)+pin(20,62,8)}
 if(n===10){out='<g transform="rotate(-9 48 44)">'+box(15,14,65,64,grad(3),9)+box(15,10,65,63,grad(0),9,w,1.3)+loop(3,i=>loop(3,j=>box(21+j*18,16+i*17,16,15,grad(((i===0&&j===0)||(j===1&&i<2)||(j===2&&i>=1))?2:5),3,'#ffffff',.7)))+path('M29 23h18v17h18v17','none',w,2.4)+circ(29,23,3,w)+circ(65,57,3,w)+'</g>'}
 if(n===11){out='<g transform="skewY(-7) translate(0 4)">'+box(13,17,71,56,grad(3),8)+box(11,13,71,55,grad(0),8,w,1.2)+box(15,27,63,37,grad(4),4)+[21,27,33].map(x=>circ(x,20,1.9,d)).join('')+path('M34 39l-8 7 8 7M58 39l8 7-8 7M50 35l-7 21','none',w,3.4)+'</g>'}
 return '<svg class="art" aria-hidden="true" viewBox="0 0 96 91" fill="none" stroke-linejoin="round" stroke-linecap="round"><defs>'+def+'</defs>'+out+'</svg>';
}


const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const oldKey='studymap.python.24.v1', storageKey='studymap.independent.v2';
const algKeys=['ds','p0','p1','note','d2','d7'], llmKeys=['learn','build','test'];
// Existing tasks retain user-entered estimates and dates.
const minutes={learn:180,build:300,test:120,ds:60,p0:60,p1:60,p2:60,note:10,d2:20,d7:30};
const offsets={learn:0,build:2,test:5,ds:0,p0:1,p1:2,note:2,d2:1,d7:6};
const validIndex='(?:[0-9]|1[0-9]|2[0-3])', dsFlag=new RegExp('^'+validIndex+'-(ds|p[012]|note|d[27])$');
function validRecord(collection,obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('invalid');
 for(const [k,v] of Object.entries(obj)){
  const old=collection==='archive',a=collection==='algo';
  if(typeof v==='boolean'&&((a||old)&&dsFlag.test(k)||old&&/^(?:[0-9]|1[0-9]|2[0-3])-(learn|test)$/.test(k)||collection==='llm'&&/^(?:[0-9]|1[0-9])-(learn|build|test)$/.test(k))) continue;
  if(typeof v==='string'&&(/^memo(?:[0-9]|1[0-9]|2[0-3])$/.test(k)||old&&/^(exp[01]|res[01]-[0-4]-[01])$/.test(k)||collection==='llm'&&/^lab[0-4]$/.test(k))) continue;
  throw Error('invalid record');
 }
 return obj;
}
function convertOld(v){
 const archive=validRecord('archive',v),algo={};
 for(const [k,val] of Object.entries(v))if(dsFlag.test(k))algo[k]=val;
 return {algo,llm:{},archive};
}
function parseData({format,values}){
 if(format===oldKey)return convertOld(values);
 if(format!==storageKey)throw Error('unknown');
 return Object.fromEntries(['llm','algo','archive'].map(c=>[c,validRecord(c,values[c])]));
}
const algoShort=['数组与哈希','排序与查找','树与堆','图与回溯','贪心与动规','综合练习'];
const courses={
 llm:{name:'大语言模型原理与实现',short:'大语言模型',keys:llmKeys,modules:modulesLLM,hours:'10–12',weeks:weeksLLM.map(([title,question,learn,build,test,answer,refs],i)=>({title,question,learn,build,test,answer,refs,guide:readingGuide[i],output:workshops[i]?.[0]||build,prep:workshops[i]?.[1],before:workshops[i]?.[2]||'能解释上周的主要结果吗？',
  steps:workshops[i]?[...workshops[i].slice(3,8),test,workshops[i][8]]:[learn,'整理原理并手算一个例子。',build,'变更一个参数，观察结果。','记录输入、输出和测试。',test,'合上材料重做。']})),about:'从 Python 起步，亲手训练一个能续写文本的小型 GPT。'},
 algo:{name:'数据结构与算法',short:'数据结构与算法',keys:algKeys,hours:'4–5',modules:algo.modules.map(([name,topics,goal],i)=>[algoShort[i],name,4,6+i,topics,goal]),weeks:algo.weeks.map(w=>({title:w.algorithm,question:w.algoTask,refs:w.algoRefs,questions:w.questions,check:w.check,guide:w.guide||'先读概念，再合上材料练习。',output:w.output||w.algorithm,before:w.before||'能从例子解释问题吗？',prep:w.prep})),about:'用 Python 实现常用结构，练习从分析题意到独立写出解法。'}
};
for(const c of Object.values(courses)){
 let start=0;
 c.stages=c.modules.map(([short,title,len,icon,why,goal],i)=>{
  const m={short,title,len,icon,why,goal,start,i,end:start+len,range:`第 ${start+1}–${start+len} 周`};
  for(let j=start;j<m.end;j++)c.weeks[j].stage=m;
  start=m.end;return m
 });
}
let course='llm',C=courses.llm,isLLM=true,page='map',week=0,stage=0;
const defaults={q:'',stage:'all',kind:'all',status:'all'};
const filters={...defaults};
const record=()=>mem[course],key=(i,k)=>i+'-'+k,done=(i,k)=>record()[key(i,k)]===true;
const nweek=(i,keys=C.keys)=>keys.filter(k=>done(i,k)).length,finished=i=>nweek(i)===C.keys.length;
const count=(keys=C.keys)=>C.weeks.reduce((s,_,i)=>s+nweek(i,keys),0);
function nextWeek(){return courseStatus(course).wi}
const wk=i=>`#${course}/week/${i+1}`,mapLink=m=>`#${course}/part/${m+1}`;
const label=(i,t)=>`<span class="label">${ico(i,19)}${t}</span>`;
const select=(field,value,items,name)=>`<label class="select"><select data-select="${field}" aria-label="${name}">${items.map(([v,t])=>`<option value="${v}" ${String(value)===String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select>${ico('down',18)}</label>`;
const external=(text,k)=>`<a class="chip" href="${links[k]}" target="_blank" rel="noopener noreferrer">${ico('link',15)}${esc(text)}</a>`;
const refs=rr=>`<div class="refs">${rr.map(([text,k])=>external(text,k)).join('')}</div>`;
const note=(name,placeholder,key,rows=4)=>`<label class="noteform"><strong>${name}</strong><textarea rows="${rows}" data-note="${key}" aria-label="${name}" placeholder="${esc(placeholder)}">${esc(record()[key])}</textarea></label>`;
const progress=(n,d)=>`<span class="track" aria-hidden="true"><i style="width:${n*100/d}%"></i></span>`;
const btn=(i,t)=>`<a class="btn primary start" href="${wk(i)}">${ico('play',16)}${t}</a>`;
const checkbox=(i,k,title)=>`<input type="checkbox" aria-label="${esc(title)}" data-task="${key(i,k)}" ${done(i,k)?'checked':''}>`;
const closeBtn=`<button class="close" data-action="close" aria-label="关闭">${ico('x')}</button>`;
function summary(){
 const w=C.weeks.length,{n,total:max}=courseStatus(course),completed=C.weeks.filter((_,i)=>finished(i)).length;
 return `<div class="sumstat">${ico('flag',18)}<span>已完成 <b>${completed} / ${w}</b> 周</span></div>
 <div class="sumstat">${ico(isLLM?'list':'code',18)}<span>${isLLM?'必做任务':'核心题'} <b>${isLLM?n:count(['p0','p1'])} / ${isLLM?max:48}</b></span></div>
 ${isLLM?'':`<div class="sumstat">${ico('book',18)}<span>选做题 <b>${count(['p2'])} / 24</b></span></div>`}
 <div class="pct"><span>课程进度</span>${progress(n,max)}<b>${Math.round(n/max*100)}%</b></div>`;
}
function stageWeek(m){
 const next=nextWeek();
 if(next>=m.start&&next<m.end)return next;
 const n=C.weeks.findIndex((_,i)=>i>=m.start&&i<m.end&&!finished(i));
 return n<0?m.start:n
}
function stageActions(m){
 const resume=nextWeek(),target=stageWeek(m),complete=C.weeks.every((_,i)=>finished(i));
 const started=courseStatus(course).n>0;
 const original=complete?'回顾最后一周':(started?'继续学习':'开始学习')+' · 第 '+(resume+1)+' 周';
 return resume===target?btn(resume,original):
  btn(target,'进入所选阶段 · 第 '+(target+1)+' 周')+`<a class="action" href="${wk(resume)}">${complete?'回顾最后一周':'原进度 · 第 '+(resume+1)+' 周'}</a>`
}
function renderMap(){
 const m=C.stages[stage];
 main.innerHTML=`<section class="intro">
 <div><h1 tabindex="-1">${C.name}</h1><p>${C.about}</p>
 <div class="meta"><span>${ico('layers',17)}${C.stages.length} 个模块</span><span>${ico('calendar',17)}${C.weeks.length} 周</span><span>${ico('clock',17)}每周约 ${C.hours} 小时</span>${isLLM?'':`<span>${ico('code',17)}72 道题</span>`}</div></div>
 <div class="stageactions">${stageActions(m)}</div></section>
 <section class="card board" aria-label="模块路线">
 <div class="path">${C.stages.map(s=>{
 const full=C.weeks.slice(s.start,s.end).every((_,j)=>finished(s.start+j));
 return `<button class="node" data-stage="${s.i}" aria-pressed="${m===s}" aria-controls="detail"><span class="picture">${art(s.icon,'route')}</span><span class="dot ${full?'full':''}">${full?ico('check',13):''}</span><strong>${s.short}</strong><small>${s.range}</small></button>`}).join('')}</div>
 <div class="strip">${summary()}</div></section>
 <div id="detail">${detail(m)}</div>
 <details class="card reading"><summary>${ico('flag')}这条路线怎么学${ico('down')}</summary>
 <p>${isLLM?'先尝试回答本周问题，再按本周主读材料补缺。第 1–4 周用 NumPy 建立直觉，第 5–7 周用《深入浅出 PyTorch》写训练循环。第 8 周开始固定语料，贯穿统计基线、解码器与最终评测。':'用 Python 跟着《Hello 算法》画图和手写，先练两道核心题。每 4 周回看一个模块，选一题去掉标签重写。暂缓带权最短路与平衡树。'}</p>
 <p>${isLLM?'每周 10 小时是时间预算。读过的章先做验收，能独立写出代码并解释结果就可以前进。卡住时用第一组小数据重测，再回到相应的先修周。':'每题保留一份可运行代码，写出适用条件、正确性理由、反例和时空复杂度。若有积压，先补错题，选做题可以跳过。'}</p>
 <p>打开每周计划，选择「安排本周任务」并设置起始日。每天从「今日概览」进入，周末用「学习统计」对照实际用时。时间不足时顺延未完成的练习，保留自测。</p></details>
 ${isLLM?syllabusBlock():methodBlock()}`;
}
function detail(m){
 return `<section class="module card"><div class="target">
 ${label(isLLM?'layers':'net',m.range)}<h2>${m.title}</h2><p>${m.why}</p>
 <div class="goal">${ico('flag',17)}<div><b>模块验收</b><p>${m.goal}</p></div></div></div>
 <div class="list"><div class="between"><h3>每周计划</h3><a href="${wk(stageWeek(m))}" class="action">进入第 ${stageWeek(m)+1} 周 ${ico('play',14)}</a></div>
 ${C.weeks.slice(m.start,m.end).map((w,j)=>{
 const i=m.start+j,lessons=weekLessons(course,i);
 return `<a class="weekrow" href="${wk(i)}"><span class="weekno">第 ${i+1} 周</span><div><strong>${w.title}</strong><p>${w.question}</p></div><span class="frac ${finished(i)?'complete':''}">${finished(i)?ico('check',15)+'完成':lessons.filter(l=>l.ok).length+' / '+lessons.length}</span></a>`
 }).join('')}</div></section>`;
}
function syllabusBlock(){
 return `<details class="card reading"><summary>${ico('book')}大学课程与阅读指南${ico('down')}</summary><p>这份 20 周计划按 Python 起点重新编排。按每周的阅读提示选章节。第 1–7 周先补数学和训练循环，再借用大学课程的语言建模实验。大学课程只选相关章节，无需修完全部课程或原版作业。</p>
 <div class="syllabus">${syllabus.map(([t,k,w,d])=>`<div>${external(t,k)}<b>${w}</b><p>${d}</p></div>`).join('')}</div>
 <p>中文主线采用《深入浅出 PyTorch》和《Happy-LLM》选章。SLP 指 Jurafsky 与 Martin 的《Speech and Language Processing》。Karpathy 的 Zero to Hero 用于卡住时对照反向传播、二元模型或 GPT 代码。Self-LLM 可在需要部署模型时查阅。本阶段只学习通用原理与小规模实验。</p>${refs([['深入浅出 PyTorch','py'],['Happy-LLM','happy'],['SLP · 在线教材','slp'],['Zero to Hero','karpathy'],['Self-LLM','self']])}</details>`
}
function methodBlock(){
 return `<details class="card reading"><summary>${ico('book')}刷题与复习方法${ico('down')}</summary><div class="method">${algo.method.map(([t,d])=>`<p><b>${t}</b>${d}</p>`).join('')}</div></details>`
}


function problem(q,i,j,bank=false){
 return `<div class="${bank?'prob':'pq'}">${checkbox(i,'p'+j,`完成 ${q.id} ${q.name}`)}
 <a href="${q.url}" target="_blank" rel="noopener noreferrer">${q.id}. ${esc(q.name)}</a>
 ${bank?`<span class="muted">${C.weeks[i].title}</span>`:''}
 <span class="mark ${j===2?'opt':''}">${j===2?'选做':'核心'}</span>
 ${bank?`<a class="action" href="${wk(i)}">第 ${i+1} 周</a>`:''}</div>${bank?'':scheduleAction(i,'p'+j)}`;
}
// A lesson is a view of an existing record. The task IDs and backup schema stay stable.
const reviewHelp={
 note:'选一道核心题，记下最初的想法、一个反例、修正理由和时空复杂度。',
 d2:'不看题解，每题用 10 分钟写出关键步骤和一个边界样例。标出较弱的一题。',
 d7:'选较弱的一题，从空白重写、跑边界样例并口述复杂度。卡住的步骤下次优先复习。'
};
function weekLessons(c,i){
 const cc=courses[c],w=cc.weeks[i];
 return cc.keys.flatMap(k=>{
  const id=courseID(c,i,k),t=mem.tasks[id]||makeTask(id);
  if(c==='llm')return blocks(t).map(b=>({...b,t,k,phase:{learn:'理解原理',build:'动手实验',test:'独立验收'}[k]}));
  const q=k[0]==='p'?w.questions[+k[1]]:null;
  const phase=q?'核心题 '+(+k[1]+1):{ds:'理解与实现',note:'整理错题',d2:'次日重做',d7:'第 7 天重做'}[k];
  return [{t,k,q,phase,minutes:t.minutes,date:t.date,ok:t.state===2,
   text:q?`${q.id}. ${q.name}`:reviewHelp[k]||w.question}]
 }).map((l,j)=>({...l,num:j+1}))
}
function nextLesson(items){
 const pending=items.filter(l=>!l.ok);
 return pending.find(l=>!(session(l.t)&&l.date>today()))||pending[0]
}
function lessonLink(l){
 const {c,i}=origin(l.t.id);
 return `#${c}/week/${i+1}/${l.num}`
}
function lessonDuration(l){
 return l.minutes?l.minutes+' 分钟':'未设时长'
}
function lessonCheck(l){
 const {i,c}=origin(l.t.id);
 const title=`第 ${l.num} 次 · ${l.phase} · ${l.text}`;
 if(c==='algo')return checkbox(i,l.k,title);
 return `<input type="checkbox" data-block="${l.t.id}" data-idx="${l.index}" aria-label="${esc(title)}" ${l.ok?'checked':''}>`
}
function canScheduleToday(l){
 return !l.ok&&!l.date&&(!l.index||blocks(l.t).slice(0,l.index).every(b=>b.ok))
}
function scheduleLesson(l){
 const llm=origin(l.t.id).c==='llm';
 const addNow=canScheduleToday(l);
 return `<div class="lessonactions">${addNow?button('today','加入今天','add','action',l.t.id):''}
 ${button('edit',l.ok?'查看记录':llm?(l.date?'调整本段':'安排本段'):(l.date?'调整日期':'安排日期'),'calendar','action',l.t.id)}</div>`
}
const readingCount=i=>isLLM?({2:2,7:3,14:2}[i+1]||1):({5:2,8:2,20:2}[i+1]||1);
function reading(w,i){
 const mainCount=readingCount(i);
 const blind=!isLLM&&i>=22;
 return `<section class="readnow"><h3>${ico('book',17)}${blind?'练完再查':'本周主读'}</h3><p>${esc(w.guide)}</p>
 ${blind?'':refs(w.refs.slice(0,mainCount))}</section>`
}
function extraGuide(w,i){
 const mainCount=readingCount(i);
 const more=!isLLM&&i>=22?[]:w.refs.slice(mainCount);
 return `<details class="knowledge"><summary>${ico('layers',17)}本周知识与补充材料${ico('down',17)}</summary>
 ${isLLM?`<p><b>原理</b> ${esc(w.learn)}</p><p><b>实验</b> ${esc(w.build)}</p>
 <p>按 7 次练习推进，基础预算 10 小时。提前通过验收就继续，另留 0–2 小时补缺。</p>`:
 `<p>先实现结构，再独立完成两道核心题。用较晚的做题日作为第 1 天，第 7 天重做可以排在下周。</p>
 <p>每题先用 5 分钟写样例，独立尝试 25 分钟。卡住时只看一个提示，合上后用 20 分钟重写，最后 10 分钟测边界、讲复杂度。</p>`}
 ${more.length?refs(more):''}</details>`
}
function lessonFocus(l,w,i){
 const first=l.num===1,blind=!isLLM&&i>=22;

 const practice=l.q?`<a class="problemLink" href="${l.q.url}" target="_blank" rel="noopener noreferrer">${esc(l.text)} ${ico('link',18)}</a>`:esc(l.text);
 const quiz=l.k==='test'&&l.index===0;
 return `<section class="focuslesson" id="lesson" tabindex="-1">
 <div class="lessonmeta"><b>${l.ok?'回顾':l.date===today()?'今天':'本次'} · 第 ${l.num} 次</b><span>${l.phase}</span><span>${ico('clock',15)}${lessonDuration(l)}</span>${l.date&&l.date!==today()?`<span>${pretty(l.date)}</span>`:''}</div>
 <h2>${practice}</h2>
 ${l.q?`<p class="brief">${blind?'计时独立完成，交卷后再看资料。':'先写样例，再独立作答。提交后用边界样例检验，说出时间和空间复杂度。'}</p>`:''}
 ${l.k==='build'&&!l.index?`<p class="brief"><b>实验要求</b> ${esc(w.build)}</p>`:''}
 ${quiz?`<details class="answer"><summary>对照参考答案 ${ico('down',17)}</summary><p>${esc(w.answer)}</p></details>`:''}
 <div class="focusfoot"><label>${lessonCheck(l)}${l.ok?'已完成':'完成本次'}</label>${scheduleLesson(l)}</div>
 </section>
 ${first?`<p class="prereq"><b>先自查</b> ${esc(w.before)} ${w.prep?`<a class="action" href="${wk(w.prep-1)}">回看第 ${w.prep} 周</a>`:''}</p>`:''}
 ${(first&&!blind)?reading(w,i):`<details class="readback"><summary>${ico('book',17)}${blind?'练后查阅':'回看本周主读'}${ico('down',17)}</summary>
 ${!first?`<p class="prereq"><b>先修</b> ${esc(w.before)} ${w.prep?`<a class="action" href="${wk(w.prep-1)}">回看第 ${w.prep} 周</a>`:''}</p>`:''}
 ${blind?'<p class="brief">'+esc(w.guide)+'</p>'+refs(w.refs):reading(w,i)}</details>`}
 `
}
function lessonRow(l){
 return `<div class="lessonrow ${l.ok?'wasdone':''}">
 ${lessonCheck(l)}<a href="${lessonLink(l)}"><small>第 ${l.num} 次 · ${l.phase} · ${lessonDuration(l)}${l.date?' · '+pretty(l.date):''}</small>
 <span>${esc(l.text)}</span></a>
 <button class="iconbtn" data-action="edit" data-id="${l.t.id}" aria-label="调整第 ${l.num} 次所在任务">${ico('more')}</button></div>`
}
function weekContent(i,w){
 const items=weekLessons(course,i),completed=items.filter(l=>l.ok),hasDates=items.some(l=>l.date);
 const current=items.find(l=>l.num===+location.hash.split('/')[3])||nextLesson(items);
 const past=completed.filter(l=>l!==current),rest=items.filter(l=>!l.ok&&l!==current);
 const labIndex=lab.findIndex(([,from,to])=>i+1>=from&&i+1<=to);
 const optional=isLLM?null:w.questions[2];
 return `<div class="weekbar">
 <div id="weekstat"><div class="between"><span>本周进度</span><b>${completed.length} / ${items.length} 次</b></div>${progress(completed.length,items.length)}</div>
 <small class="weekload">${timeText(sum(items,'minutes'))}${isLLM?'':' · 选做另计'}</small>
 ${completed.length===items.length?'<b class="action">本周已完成</b>':button('plan',hasDates?'调整本周安排':'安排本周任务','calendar','btn')}</div>
 <div class="guidegrid"><article class="card lessoncard">
 ${current?lessonFocus(current,w,i):`<section class="focuslesson" id="lesson" tabindex="-1">
 <div class="lessonmeta"><b>${ico('check',16)} 本周已完成</b></div><h2>${esc(w.output)}</h2>
 ${i<C.weeks.length-1?`<a class="btn primary" href="${wk(i+1)}">进入第 ${i+2} 周</a>`:`<a class="action" href="#${course}">回顾整条路线</a>`}</section>${reading(w,i)}`}
 <section class="checkpoint"><h3>${ico('flag',17)}本周验收</h3>
 ${isLLM?`<p>${esc(w.question)}</p><p>${esc(w.output)}</p>
 <a class="action" href="#llm/lab">综合实验 · ${lab[labIndex][0]}</a>`:`<p>${esc(w.output)}</p><p>${esc(w.check[0])}</p>
 <details class="answer"><summary>对照思路 ${ico('down',17)}</summary><p>${esc(w.check[1])}</p></details>`}</section>
 </article>
 <aside class="card lessonplan"><div class="between"><h2>本周安排</h2><small>剩余 ${timeText(sum(items.filter(l=>!l.ok),'minutes'))}</small></div>
 ${current?`<a class="nowrow" href="${lessonLink(current)}"><b>${current.ok?'回顾':'当前'} · 第 ${current.num} 次</b><span>${current.phase}</span></a>`:''}
 ${rest.map(lessonRow).join('')}
 ${past.length?`<details class="past"><summary>已完成 · ${past.length} 次${ico('down',17)}</summary>${past.map(lessonRow).join('')}</details>`:''}
 ${optional?`<div class="optional">${problem(optional,i,2)}<small>选做不计入本周进度</small></div>`:''}
 </aside>
 <div class="card extras">${extraGuide(w,i)}
 ${note('本周笔记',isLLM?'记录实验文件、运行结果和下次要解决的问题……':'记录题号、反例、解法、复杂度和下次要重写的步骤……','memo'+i,3)}</div></div>`
}
function renderWeek(){
 const i=week,w=C.weeks[i],m=w.stage;
 const link=d=>`<a class="btn" href="${wk(i+d)}">${d<0?'上一周':'下一周'}</a>`;
 main.innerHTML=`<div class="intro weekintro"><div><a class="action breadcrumb" href="${mapLink(stage)}">${C.short}　/　${m.title}</a><h1 tabindex="-1">第 ${i+1} 周 · ${esc(w.title)}</h1></div>
 ${select('week',i,C.weeks.map((w,j)=>[j,`第 ${j+1} 周`]),'选择周次')}</div>
 ${weekContent(i,w)}
 <div class="between botnav">${i?link(-1):`<a class="btn" href="#${course}">学习路线</a>`}
 ${i<C.weeks.length-1?link(1):`<a class="btn primary" href="#${isLLM?'llm/lab':'algo/bank'}">${isLLM?'综合实验':'算法题库'}</a>`}</div>`;
}
function renderBank(){
 main.innerHTML=`<div class="intro"><div><h1 tabindex="-1">算法题库</h1><p id="bank-summary"></p></div><b class="label" id="count"></b></div>
 <div class="filters"><input type="search" class="field" id="query" placeholder="搜题号、题名或知识点" aria-label="搜索题目" value="${esc(filters.q)}">
 ${select('stage',filters.stage,[['all','全部模块'],...C.stages.map(m=>[m.i,m.title]),...C.weeks.map((w,i)=>['w'+i,'第 '+(i+1)+' 周 · '+w.title])],'按模块或周次筛选')}
 ${select('kind',filters.kind,[['all','全部题目'],['core','核心题'],['opt','选做题']],'按类型筛选')}
 ${select('status',filters.status,[['all','全部状态'],['todo','未完成'],['done','已完成']],'按状态筛选')}</div>
 <section class="card bank"><div class="probhead"><span></span><span>题号与题名</span><span>知识点</span><span>类型</span><span>周计划</span></div><div id="rows"></div></section>${methodBlock()}`;
 bankRows()
}
function bankRows(){
 const all=[];
 C.weeks.forEach((w,i)=>w.questions.forEach((q,j)=>{
  if(filters.stage!=='all'&&Number(filters.stage)!==w.stage.i&&filters.stage!=='w'+i)return;
  if(filters.kind!=='all'&&(filters.kind==='opt')!==(j===2))return;
  if(filters.status!=='all'&&(filters.status==='done')!==done(i,'p'+j))return;
  if(!`${q.id} ${q.name} ${w.title} ${w.stage.title}`.toLowerCase().includes(filters.q.trim().toLowerCase()))return;
  all.push(problem(q,i,j,true))
 }));
 $('#count').textContent=`共 ${all.length} 题`;
 $('#bank-summary').textContent=`已完成 ${count(['p0','p1'])} / 48 道核心题，${count(['p2'])} / 24 道选做题。点击题名可打开力扣。`;
 $('#rows').innerHTML=all.join('')||'<div class="empty">没有匹配的题目。<button class="action" data-action="clear">清除筛选</button></div>'
}
const lab=[
 ['写出训练循环',1,7,'用小数据集检查矩阵形状、损失与梯度，保存可加载的模型。','学习率、训练和验证损失、重载前后的预测差异'],
 ['建立统计基线',8,10,'保留同一份文档清单和字符词表，记录平滑二元模型的验证困惑度。','训练、验证和测试文档数，词表大小，未知字符率，基线 PPL'],
 ['实现因果解码器',11,15,'固定随机种子和输入，确认未来字符不影响前缀输出，单批次训练能降低损失。','结构配置、参数量、前缀输出最大差异、单批次损失变化'],
 ['训练与恢复',16,18,'清洗文本，复查划分。按验证集选择检查点，恢复训练一次。单独演示问答样本的标签掩码。','数据版本、有效批量、最佳步数、验证损失、检查点文件名'],
 ['比较、生成与复现',19,20,'在固定测试集上比较二元模型与 GPT。提交三组生成样例、两类失败分析、配置与复现命令。','两个模型的测试损失与 PPL，采样参数、生成片段、局限与结论']
];
function renderLab(){
 main.innerHTML=`<div class="intro"><div><h1 tabindex="-1">从零训练一个小型 GPT</h1><p>综合实验沿用 20 周的练习。把关键结果记在这里，最后整理成一份可复现的报告。</p></div>
 <button class="btn primary" data-action="report">${ico('save',17)}导出实验记录</button></div>
 <div class="split lab"><div class="panel card">${lab.map(([title,from,to,d,ph],j)=>`<section><div class="between"><h3>${title}</h3><a class="action" href="${wk(from-1)}">第 ${from}–${to} 周</a></div><p>${d}</p>
 ${note('实验记录',ph,'lab'+j,3)}</section>`).join('')}</div>
 <aside class="panel card">
 <section>${label('chip','建议起步配置')}<dl>${[['语料','自选有使用权的短文'],['分词','字符级，预留未知字符'],['解码层数','2 层'],['隐藏维度','64'],['注意力头数','4 个'],['上下文长度','64 个 token'],['批大小','8 条序列']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <p class="tip">先在 CPU 上试跑一个批次。运行较慢时，可把上下文缩短至 32，批大小减至 4。模型训练在你自己的 Python 环境中完成。</p></section>
 <section><h3>报告里需要回答</h3><ol><li>哪个验证结果让你选中了这个检查点？</li><li>两个模型是否用了相同的词表、文本和计分位置？</li><li>损失最低的模型在哪些场景仍然失败？</li><li>别人能否凭配置与命令复现实验？</li></ol></section>
 <section><h3>实现参考</h3>${refs([['Happy-LLM · 手搭模型','c5'],['CS336 · 基础作业选读','a1']])}</section></aside></div>`
}
function exportReport(){
 const report=lab.map(([title,from,to],j)=>`## ${title}（第 ${from}–${to} 周）\n\n${mem.llm['lab'+j]||'暂未记录'}\n`).join('\n');
 download('小型GPT实验记录.md','# 小型 GPT 实验记录\n\n'+report,'text/markdown')
}


function show(html){
 dialog.innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0
}
function oldArchive(){
 const old=mem.archive;
 const block=(t,s)=>`<h3>${esc(t)}</h3><p class="old">${esc(s)}</p>`;
 const notes=legacy.weeks.map((t,i)=>{
  const line=[old[i+'-learn']?'已学习':'',old[i+'-test']?'已自测':'',old['memo'+i]].filter(Boolean).join('\n');
  return line?block(`第 ${i+1} 周 · ${t}`,line):''
 }).join('');
 const experiments=Object.keys(old).sort().filter(k=>/^(exp|res)/.test(k)&&old[k]).map(k=>block(k.startsWith('exp')?`实验 ${Number(k.slice(3))+1} 笔记`:`实验记录 ${k.slice(3)}`,old[k])).join('');
 show(popupTitle('旧版记录')+`<p>原始笔记与实验仅供查阅。</p>`+(notes||experiments?notes+experiments:'<p>没有旧笔记。算法勾选已转入对应课程。</p>')+`<button class="btn" data-action="options">返回备份</button>`)
}
function download(name,content,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
 a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function courseSearch(){
 const ph=isLLM?'搜索本课的知识点、周次或教材':'搜索本课的题号、题名或知识点';
 show(`<div class="searchbox">${ico('search',22)}<input id="find" type="search" placeholder="${ph}" aria-label="${ph}">${closeBtn}</div><div id="hits"></div>`);
 $('#find').focus();hits('')
}
function hits(q){
 const needle=q.toLowerCase().trim(),results=[];
 C.weeks.forEach((w,i)=>{
  const text=[`第 ${i+1} 周`,`第${i+1}周`,w.title,w.question,w.stage.title,w.learn,w.build,w.test,w.answer,w.guide,w.before,w.output,...(w.steps||[]),...(w.check||[]),...w.refs.map(r=>r[0])].join(' ').toLowerCase();
  if(!needle||text.includes(needle))results.push(`<a class="result" href="${wk(i)}"><span>${w.title}</span><small>第 ${i+1} 周</small></a>`);
  if(needle&&!isLLM)w.questions.forEach(q=>{
   if((q.id+' '+q.name).toLowerCase().includes(needle))results.push(`<a class="result" href="${wk(i)}"><span>${q.id}. ${q.name}</span><small>第 ${i+1} 周 · 题目</small></a>`)
  })
 });
 $('#hits').innerHTML=results.join('')||'<p>本课程没有匹配内容，试试更短的关键词。</p>'
}

Object.assign(icons,{
 home:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 add:'<path d="M5 12h14M12 5v14"/>',todo:'<rect x="3" y="3" rx="4" width="18" height="18"/><path d="m7 12 3 3 7-7"/>',
 chart:'<path d="M5 20v-6m7 6V4m7 16V9" stroke-width="3"/>',repeat:'<path d="M3 11a9 9 0 1 1 1.2 6M3 5v6h6M12 7v5l3 2"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 spark:'<path d="M10 3c1 7 2 8 9 9-7 1-8 2-9 9-1-7-2-8-8-9 6-1 7-2 8-9Zm9-2v6m-3-3h6"/>',
 done:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
});
const fmt='hidewood.studyhub.v1',today=()=>ymd(new Date()),dt=s=>new Date(s+'T12:00:00'),ymd=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map((n,i)=>i?String(n).padStart(2,'0'):n).join('-');
const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return ymd(d)},monday=s=>add(s,-((dt(s).getDay()+6)%7));
const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&ymd(dt(s))===s;
const weekDays='日一二三四五六',dayText=s=>`${dt(s).getMonth()+1} 月 ${dt(s).getDate()} 日 · 星期${weekDays[dt(s).getDay()]}`;
const pretty=s=>s===today()?'今天':s===add(today(),1)?'明天':s?.slice(5).replace('-','/')||'未安排';
const timeText=n=>n>=60?`${Math.floor(n/60)} 小时${n%60?' '+n%60+' 分':''}`:`${n||0} 分钟`;
const range=n=>Array.from({length:n},(_,i)=>i),sum=(a,k)=>a.reduce((n,t)=>n+Number(t[k]||0),0);
const uid=()=>crypto.randomUUID(),blank=()=>({...convertOld({}),tasks:{},projects:[],journal:{},focus:'llm'});
const states=['待完成','进行中','已完成'],priorities=['普通','重要','优先'],levels=['没掌握','基本掌握','已掌握'];
let mem=blank(),db,transient=false,flashing,pending,writeQueue=Promise.resolve(),syncTab;
let screen='today',scope='all',viewMode='list',project='',query='',calendarDay=today(),reviewTab='now',logDay=monday(today());
const list=()=>Object.values(mem.tasks),pendingTasks=()=>list().filter(t=>t.state!==2),complete=()=>list().filter(t=>t.state===2);
// Weekly D2/D7 sessions and individual problem reviews share a single queue.
const session=t=>/^algo\.\d+-d[27]$/.test(t.id);
const planned=t=>t?.date&&t.state!==2;
function covers(review,t){
 if(!planned(review)||!t?.repeat||t.state!==2||!t.next||!t.finished||review.date<t.finished)return false;
 const group=origin(review.id);
 if(!group||!['p0','p1'].includes(origin(t.id)?.k)||origin(t.id).i!==group.i)return false;
 if(review.date===t.next)return true;
 // Keep specific follow-ups after a self-rating independent of the group.
 if(t.reviews.length)return false;
 if(group.k==='d2')return true;
 return !!mem.algo[key(group.i,'d2')];
}
function reviewQueue(){
 const queue=pendingTasks().filter(t=>session(t)&&t.date).map(t=>({...t,next:t.date}));
 for(const t of complete()){
  if(!t.repeat||!t.next)continue;
  const o=origin(t.id);
  if(o&&['p0','p1'].includes(o.k)&&['d2','d7'].some(k=>covers(mem.tasks[courseID('algo',o.i,k)],t)))continue;
  queue.push(t)
 }
 return queue.sort((a,b)=>a.next.localeCompare(b.next))
}
const dueReviews=()=>reviewQueue().filter(t=>t.next<=today());
// Scheduled blocks are views of the original task. No duplicate tasks or progress IDs.
const blocks=t=>{
 const o=origin(t.id);
 if(o?.c!=='llm'||!o.w.steps)return [];
 const n=o.k==='build'?3:2;
 return range(n).map(j=>({
  index:j,text:o.w.steps[offsets[o.k]+j],
  date:t.date?add(t.date,j):'',
  minutes:Math.round(t.minutes*(j+1)/n)-Math.round(t.minutes*j/n),
  ok:t.state===2||!!t.sessions?.[j]
 }))
};
function toggleBlock(id,j,checked){
 const t=mem.tasks[id]||makeTask(id),parts=blocks(t);
 if(!parts[j])return;
 t.sessions=parts.map((p,n)=>n===j?(checked?today():''):p.ok?t.sessions?.[n]||t.finished||today():'');
 mark(t,t.sessions.every(Boolean)?2:t.sessions.some(Boolean)?1:0,true)
}
const partAt=(t,s)=>t.date&&s?blocks(t).find(b=>b.date===s):undefined;
const onDay=(t,s)=>t.date===s||!!(t.date&&t.date<s&&partAt(t,s))||(t.state!==2&&t.due===s)||t.finished===s;
const doneOn=(t,s)=>partAt(t,s)?.ok??(t.state===2);
const endDay=t=>t.date&&(blocks(t).at(-1)?.date||t.date);
const late=t=>t.state!==2&&!!(t.due||t.date)&&(t.due||endDay(t))<today();
const dayList=s=>list().filter(t=>onDay(t,s));
const neededToday=()=>dayList(today()).filter(t=>!doneOn(t,today())).sort((a,b)=>b.priority-a.priority);


const courseID=(c,i,k)=>`${c}.${i}-${k}`;
const origin=id=>{
 const m=/^(llm|algo)\.(\d+)-(learn|build|test|ds|p[012]|note|d[27])$/.exec(id);
 if(!m)return null;
 const [,c,x,k]=m,i=Number(x),w=courses[c].weeks[i];
 if(!w||(!courses[c].keys.includes(k)&&!(c==='algo'&&k==='p2')))return null;
 return {c,i,k,w,name:courses[c].short}
};
function makeTask(id=uid()){
 const t={id,title:'',date:'',due:'',priority:0,minutes:0,actual:0,state:0,finished:'',project:'个人',note:'',kids:[],url:'',repeat:false,next:'',reviews:[],created:today(),first:''};
 const o=origin(id);if(!o)return t;
 const {k,i,w,name}=o,q=k[0]==='p'&&w.questions[Number(k[1])];
 const names={learn:'学习',build:'实验',test:'自测',ds:'理解与实现',note:'整理错题',d2:'第 2 天重做',d7:'第 7 天重做'};
 return {...t,title:q?`LeetCode ${q.id} · ${q.name}`:`${names[k]} · ${w.title}`,project:name,minutes:minutes[k],repeat:!!q||k==='test',url:q?q.url:'',state:mem[o.c][key(i,k)]?2:0}
}
function mark(t,state,partial=false){
 if(!partial&&t.sessions&&(state===2||state===0||t.state===2))delete t.sessions;
 const o=origin(t.id),prior=t.state;
 if(state===2&&prior!==2&&session(t)){
  for(const k of ['p0','p1']){
   const question=mem.tasks[courseID('algo',o.i,k)];
   if(covers(t,question))question.next=add(today(),o.k==='d2'?5:7)
  }
 }
 t.state=state;
 if(state===2&&prior!==2){t.finished=today();if(t.repeat)t.next=add(today(),1)}
 if(state!==2){t.finished='';t.next=''}
 if(o)mem[o.c][key(o.i,o.k)]=state===2;
 mem.tasks[t.id]=t
}
function onDate(id,date){const t=mem.tasks[id]||makeTask(id);t.date=date;mem.tasks[id]=t}
const safeUrl=s=>/^https?:\/\/[^\s<>"]+$/i.test(s);
function normalized(input){
 if(input.format===oldKey||input.format===storageKey){
  const old=parseData(input),v=structuredClone(mem);
  for(const c of ['llm','algo','archive'])for(const [k,b] of Object.entries(old[c])){
   if(c==='archive'||typeof b==='string'){
    if(!v[c][k])v[c][k]=b;else if(b&&typeof b==='string'&&!String(v[c][k]).includes(b))v[c][k]+='\n\n'+b;
   }else if(b&&origin(c+'.'+k)){
    v[c][k]=true;const id=c+'.'+k,t=v.tasks[id]||makeTask(id);t.state=2;v.tasks[id]=t
   }
  }return v
 }
 if(input.format!==fmt)throw Error('format');
 const v=input.values,validObj=o=>o&&typeof o==='object'&&!Array.isArray(o),str=x=>typeof x==='string',day=x=>x===''||validDay(x);
 if(!validObj(v)||!validObj(v.tasks)||!validObj(v.journal)||!Array.isArray(v.projects)||!v.projects.every(str)||!['llm','algo'].includes(v.focus))throw Error();
 for(const c of ['llm','algo','archive'])validRecord(c,v[c]);
 if(!Object.entries(v.journal).every(([k,t])=>validDay(k)&&str(t)))throw Error();
 for(const [id,t] of Object.entries(v.tasks)){
  const o=origin(id);
  if(!(o||/^[a-f0-9-]{36}$/.test(id))||!validObj(t)||t.id!==id||!['title','project','note','url','first'].every(k=>str(t[k]))||
    !['date','finished','due','next','created'].every(k=>day(t[k]))||![t.minutes,t.actual].every(x=>Number.isFinite(x)&&x>=0)||
    ![t.state,t.priority].every(x=>[0,1,2].includes(x))||typeof t.repeat!=='boolean'||!Array.isArray(t.kids)||!t.kids.every(k=>str(k.title)&&typeof k.ok==='boolean')||
    !Array.isArray(t.reviews)||!t.reviews.every(r=>validDay(r.date)&&[0,1,2].includes(r.level)))throw Error();
  if(t.sessions!==undefined&&(!Array.isArray(t.sessions)||o?.c!=='llm'||t.sessions.length!==(o.k==='build'?3:2)||!t.sessions.every(day)))throw Error('sessions');
  if(o)v[o.c][key(o.i,o.k)]=t.state===2
 }
 return v
}
const envelope=v=>({format:fmt,values:v}),DB_KEY='workspace';
function readDb(){return new Promise((resolve,reject)=>{
 const req=db.transaction('records').objectStore('records').get(DB_KEY);
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
})}
function warn(){$('#alert').innerHTML=transient?`本次更改暂时只保存在页面中，请先<button class="action" data-action="export">导出备份</button>。`:''}
let lastData;
try{
 db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('hidewood-study-hub',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('records');
  req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)
 });
 const found=await readDb();if(found)mem=normalized(envelope(found));
 if(window.BroadcastChannel)syncTab=new BroadcastChannel('hidewood-study-updates')
}catch{transient=true;db=null}
lastData=structuredClone(mem);
function save(replace=false){
 if(!db){warn();return}
 const before=lastData,snap=structuredClone(mem);lastData=snap;
 writeQueue=writeQueue.then(()=>new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readwrite'),store=tx.objectStore('records'),r=store.get(DB_KEY);
  tx.oncomplete=()=>resolve(true);tx.onabort=()=>reject(tx.error);
  r.onsuccess=()=>{
   const v=r.result;
   if(replace||!v){store.put(snap,DB_KEY);return}
   for(const k of ['projects','focus'])if(JSON.stringify(before[k])!==JSON.stringify(snap[k]))v[k]=snap[k];
   for(const k of ['tasks','llm','algo','archive','journal']){
    for(const name of new Set([...Object.keys(before[k]),...Object.keys(snap[k])])){
     if(JSON.stringify(before[k][name])===JSON.stringify(snap[k][name]))continue;
     if(Object.hasOwn(snap[k],name))v[k][name]=snap[k][name];else delete v[k][name]
    }
   }store.put(v,DB_KEY)
  }
 })).then(()=>syncTab?.postMessage('saved')).catch(()=>{transient=true;db=null;warn()});
 return writeQueue
}
if(syncTab)syncTab.onmessage=async()=>{
 if(!db)return;await writeQueue;
 const fresh=await readDb();if(!fresh)return;
 mem=fresh;lastData=structuredClone(fresh);
 if(!dialog.open&&!root.activeElement?.matches('input,textarea,select'))render()
};
function flash(message){
 const el=$('#notice');el.textContent=message;el.className='show';clearTimeout(flashing);flashing=setTimeout(()=>el.className='',2700)
}


const button=(a,t,icon='',cls='btn',value='')=>`<button type="button" ${a==='search'?'aria-label="搜索课程" ':''}class="${cls}" data-action="${a}" data-id="${esc(value)}">${icon?ico(icon,17):''}${esc(t)}</button>`;
const popupTitle=t=>`<div class="between"><h2>${esc(t)}</h2>${closeBtn}</div>`;
const addBtn=()=>button('add','添加任务','add','btn primary');
const head=(title,d,actions='')=>`<div class="pagehead"><div><h1>${esc(title)}</h1>${d?`<p>${esc(d)}</p>`:''}</div><div class="actions">${actions}</div></div>`;
const empty=(t,sub)=>`<div class="placeholder">${ico('done',31)}<b>${t}</b><span>${sub}</span></div>`;
const brand=`<a class="hubbrand" href="#today"><svg width="31" height="31" viewBox="0 0 36 36" aria-hidden="true"><path fill="#3768ec" d="M2 10 14 4v22L2 32z"/><path fill="#2347bb" d="M14 4l10 6v22l-10-6z"/><path fill="#6696ff" d="M24 10l10-6v22L24 32z"/><path d="M7 21l8-7 7 6 7-9" fill="none" stroke="white" stroke-width="2.4"/></svg>Study Hub</a>`;
const navItems=[['today','今日概览','home'],['tasks','任务清单','todo'],['calendar','日历','calendar'],['projects','项目','folder'],['review','复习','repeat'],['stats','学习统计','chart']];
function sidebar(){
 const counts={today:neededToday().length,review:dueReviews().length,tasks:pendingTasks().flatMap(occurrences).filter(x=>x.state!==2).length};
 const link=([slug,t,icon])=>`<a class="sideitem ${screen===slug?'active':''}" href="#${slug}" ${screen===slug?'aria-current="page"':''}>${ico(icon,19)}<span>${t}</span>${counts[slug]?`<small>${counts[slug]}</small>`:''}</a>`;
 $('.side').innerHTML=`<div class="sidebrand">${brand}${button('menu','关闭','','closemenu')}</div><div class="navgroup">${navItems.map(link).join('')}</div><h3>学习路线</h3><div class="navgroup">${[['llm','大语言模型','layers'],['algo','数据结构与算法','code']].map(link).join('')}</div><div class="sidebottom">${link(['settings','设置与备份','config'])}<div class="mini line">${ico('db',14)}${transient?'请导出备份':'数据保存在本机'}</div></div>`;
 $('.mobilehead').innerHTML=`${brand}${button('menu','菜单','menu')}`;warn()
}
function route(){
 const [a,b,n]=location.hash.slice(1).split('/');
 screen=[...navItems.map(x=>x[0]),'llm','algo','settings'].includes(a)?a:'today';
 if(screen==='review')reviewTab='now';
 if(screen==='tasks'){scope=['inbox','next','today','late','finished','all'].includes(b)?b:'all';query='';project=''}
 if(['llm','algo'].includes(screen)){
  course=screen;C=courses[course];isLLM=course==='llm';
  const num=Number(n);
  page=b==='week'?'week':b===(isLLM?'lab':'bank')?b:'map';
  week=page==='week'&&Number.isInteger(num)&&num>=1&&num<=C.weeks.length?num-1:nextWeek();
  stage=b==='part'&&Number.isInteger(num)&&num>=1&&num<=C.stages.length?num-1:C.weeks[week].stage.i;
 }
}
function render(top=false){
 base.className='app '+screen;sidebar();
 if(['llm','algo'].includes(screen)){
  ({week:renderWeek,lab:renderLab,bank:renderBank,map:renderMap})[page]();
  const tabs=[['学习路线','#'+course,'map'],['每周计划',wk(page==='week'?week:page==='map'?stageWeek(C.stages[stage]):nextWeek()),'week'],isLLM?['综合实验','#llm/lab','lab']:['算法题库','#algo/bank','bank']];
  main.insertAdjacentHTML('afterbegin',`<div class="courseheader"><div class="tabs">${tabs.map(([name,h,p])=>`<a class="${page===p?'sel':''}" href="${h}">${name}</a>`).join('')}</div>${button('search','搜索','search','action')}</div>`);
 }else ({today:dashboard,tasks:taskPage,calendar:calendarPage,projects:projectPage,review:reviewPage,stats:statsPage,settings})[screen]();
 document.title=(main.querySelector('h1')?.textContent||'Study')+" · Study Hub";
 if(top){
  window.scrollTo(0,0);
  const l=$('#lesson');
  if(l&&location.hash.split('/')[3]){
   l.focus({preventScroll:true});
   if(l.getBoundingClientRect().bottom>window.innerHeight-16)l.scrollIntoView({block:'start'})
  }
 }
}
function navigate(){if(dialog.open)dialog.close();route();render(true)}
function changed(msg=''){save();if(dialog.open)dialog.close();render();if(msg)flash(msg)}
function scheduleAction(i,k){
 const id=courseID(course,i,k),t=mem.tasks[id];
 return `<div class="rowbuttons">${!done(i,k)&&t?.date!==today()?button('today','加入今天','add','action',id):''}${button('edit',done(i,k)?'查看记录':t?.date?pretty(t.date)+' · 调整安排':'安排日期','calendar','action',id)}</div>`
}
// Decorative mountain illustration drawn for the dashboard.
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
const metric=(icon,k,v,d='')=>`<div class="metric"><span>${ico(icon,17)}${k}</span><strong>${v}</strong><small>${d}</small></div>`;
function courseStatus(c){
 const cc=courses[c],total=c==='llm'?cc.weeks.reduce((a,w)=>a+w.steps.length,0):cc.keys.length*cc.weeks.length;
 let n=0,wi=-1,first=-1;
 cc.weeks.forEach((_,i)=>cc.keys.forEach(k=>{
  const id=courseID(c,i,k);
  if(c==='llm')n+=blocks(mem.tasks[id]||makeTask(id)).filter(b=>b.ok).length;
  else if(mem[c][key(i,k)])n++;
  if(mem[c][key(i,k)])return;
  if(first<0)first=i;
  const deferred=c==='algo'&&['d2','d7'].includes(k)&&mem.tasks[courseID(c,i,k)]?.date>today();
  if(wi<0&&!deferred)wi=i
 }));
 return {n,total,wi:wi>=0?wi:first>=0?first:cc.weeks.length-1,pc:Math.round(n*100/total)}
}
function lessonSummary(text){
 const end=text.indexOf('。',24);
 return end<0?text:text.slice(0,end+1)
}
function dashboard(){
 const day=today(),todo=neededToday(),finishedNow=dayList(day).filter(t=>doneOn(t,day)&&(t.finished===day||partAt(t,day)?.ok));
 const all=todo.concat(finishedNow),c=mem.focus,cc=courses[c],{n,wi}=courseStatus(c);
 // Follow today's actual schedule, including reviews from a previous week.
 const scheduled=todo.find(t=>origin(t.id)?.c===c&&origin(t.id)?.k!=='p2'&&t.date&&(!blocks(t).length||partAt(t,day)));
 const i=scheduled?origin(scheduled.id).i:wi,items=weekLessons(c,i),w=cc.weeks[i];
 const active=items.find(l=>l.t===scheduled&&l.date===day&&!l.ok)||nextLesson(items);
 const doneCount=items.filter(l=>l.ok).length,over=pendingTasks().filter(t=>late(t)&&!todo.includes(t));
 const reviews=dueReviews(),recorded=sum(finishedNow.filter(t=>t.finished===day),'actual');
 const days=range(7).map(j=>{const s=add(monday(day),j);return {s,tasks:dayList(s)}});
 const plans=list().flatMap(occurrences).filter(x=>days.some(d=>d.s===(x.date||x.t.due)));
 const start=!n&&!doneCount;
 const addNow=active&&canScheduleToday(active);
 main.innerHTML=head('今日概览',dayText(day),button('add','添加任务','add'))+
 `<section class="banner ${c==='algo'?'green':''}">${landscape()}<div class="bannertext">
 <div class="eyebrow">${ico(c==='algo'?'code':'layers',17)}${cc.short} · 第 ${i+1} 周
 ${button('switch','切换课程','repeat','action')}</div>
 <h2>${active?esc(w.title):'本课程已完成'}</h2>
 ${active?`<p class="mission">${esc(lessonSummary(active.text))}</p>
 <div class="nextmeta"><b>${active.date?pretty(active.date)+' · ':''}第 ${active.num} 次 · ${active.phase}</b>
 <span>${ico('clock',15)}${lessonDuration(active)}</span><span>本周 ${doneCount}/${items.length} 次</span></div>`:'<p class="mission">可以回看学习笔记，或切换课程继续学习。</p>'}
 <div class="rowbuttons"><a class="btn primary" href="${active?lessonLink(active):'#'+c}">${ico('play',15)}${active?(start?'开始学习':'继续学习'):'回顾路线'}</a>
 ${addNow?button('today','加入今天','add','action',active.t.id):`<a class="action" href="#${c}/week/${i+1}">查看周计划</a>`}</div></div></section>
 <div class="todaygrid"><section class="card sheet agenda"><div class="between"><h2>今日任务 ${all.length?`<small>${finishedNow.length} / ${all.length}</small>`:''}</h2><a class="action" href="#tasks">全部任务</a></div>
 ${todo.map(t=>row(t,false,day)).join('')}
 ${!all.length?`<p class="quiet">${addNow?'把上方练习加入今天，或在此添加自己的任务。':'今天还没有安排，可以先查看周计划。'}</p>`:''}
 ${over.length?`<a class="over" href="#tasks/late">还有 ${over.length} 项逾期任务，查看安排</a>`:''}
 ${finishedNow.length?`<details class="past"><summary>今天已完成 · ${finishedNow.length} 项 ${ico('down',16)}</summary>${finishedNow.map(t=>row(t,false,day)).join('')}</details>`:''}
 ${quick(day)}
 ${all.length?`<div class="recap"><a class="action" href="#stats">${ico('chart',16)}学习统计</a><span>${recorded?'已记录 '+timeText(recorded):'今日完成 '+finishedNow.length+' 项'}</span></div>`:''}</section>
 <aside class="card sheet days"><div class="between"><h2>本周日程</h2><a class="action" href="#calendar">日历</a></div>
 <div class="weekdays">${days.map(({s,tasks:a})=>`<button class="dayline ${s===day?'cur':''}" data-action="date" data-id="${s}" aria-label="${s}，${a.length} 项任务，完成 ${a.filter(t=>doneOn(t,s)).length} 项"><span>${weekDays[dt(s).getDay()]}</span><b>${dt(s).getDate()}</b><i class="${a.length?a.every(t=>doneOn(t,s))?'alldone':'planned':''}"></i></button>`).join('')}</div>
 ${plans.length?`<a class="weeklink" href="#stats">本周完成 <b>${plans.filter(x=>x.state===2).length} / ${plans.length} 项</b></a>`:`<a class="weeklink" href="#${c}/week/${i+1}">从周计划安排学习 ${ico('calendar',16)}</a>`}
 <a href="#review" class="reviewlink"><span>${ico('repeat',17)}待复习</span><b>${reviews.length?reviews.length+' 项':'暂无'}</b></a>
 ${reviews.length?`<a class="reviewhint" href="#review">${esc(reviews[0].title)}</a>`:''}</aside></div>`
}
const projects=()=>[...new Set(['个人','大语言模型','数据结构与算法',...mem.projects,...list().map(t=>t.project)])];
function quick(date=''){
 return `<form id="quick" data-day="${date}">${ico('add')}<input aria-label="快速添加任务" placeholder="输入任务，回车添加" maxlength="200" name="title" required><button type="submit">添加</button></form>`
}
// Use one checkbox per occurrence in every task view, including the board.
function occurrences(t){
 const parts=blocks(t);
 if(!parts.length)return [{t,date:t.date,state:t.state}];
 const first=parts.find(b=>!b.ok);
 return parts.map(part=>({t,part,date:part.date,state:part.ok?2:t.state===1&&part===first?1:0}))
}
function row(t,compact=false,day='',part=partAt(t,day)){
 const o=origin(t.id),parts=blocks(t);
 if(parts.length&&!part)part=parts.find(b=>!b.ok)||parts.at(-1);
 const done=part?part.ok:t.state===2;
 const tick=part?`data-block="${t.id}" data-idx="${part.index}"`:`data-tick="${t.id}"`;
 const date=part?.date||t.date,estimate=part?.minutes??t.minutes;
 const num=part?offsets[o.k]+part.index+1:o?courses[o.c].keys.indexOf(o.k)+1:0;
 const link=o?`#${o.c}/week/${o.i+1}${num?'/'+num:''}`:'';
 return `<article class="trow ${done?'struck':''} ${compact?'compact':''}"><input type="checkbox" ${tick} aria-label="完成 ${esc(t.title)}${part?' 第 '+num+' 次':''}" ${done?'checked':''}>
 <div class="tmain">${o?`<a class="ttitle" href="${link}">${esc(t.title)}</a>`:button('edit',t.title,'','ttitle',t.id)}
 ${part?`<div class="sessionline"><b>第 ${num} 次</b> · ${esc(part.text)}</div>`:''}
 <div class="tags">${o?`<a href="${link}">${o.name} · 第 ${o.i+1} 周</a>`:`<span>${esc(t.project)}</span>`}
 ${t.state===1&&!part?'<b>进行中</b>':''}${t.priority?`<b class="prio${t.priority}">${priorities[t.priority]}</b>`:''}
 ${date?`<span class="${!done&&late(t)?'due':''}">${pretty(date)}</span>`:''}${t.due?`<span class="${!done&&late(t)?'due':''}">${pretty(t.due)} 截止</span>`:''}
 ${t.actual&&!part?`<span>用时 ${timeText(t.actual)}</span>`:estimate?`<span>${part?'本次 '+estimate+' 分钟':'预计 '+timeText(estimate)}</span>`:''}
 ${t.kids.length?`<span>子任务 ${t.kids.filter(k=>k.ok).length}/${t.kids.length}</span>`:''}${safeUrl(t.url)?`<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">资料</a>`:''}</div></div>
 <button data-action="edit" data-id="${t.id}" aria-label="编辑 ${esc(t.title)}" class="iconbtn">${ico('more')}</button></article>`
}
const scopes=[['all','全部'],['inbox','收集箱'],['today','今天'],['next','近七天'],['late','已逾期'],['finished','已完成']];
function taskPage(){
 main.innerHTML=head('任务清单','安排课程练习、个人待办和项目任务。',button('ai','智能拆分','spark')+addBtn())+`<section class="card sheet">
 <div class="tabbox"><div class="tabs">${scopes.map(([s,name])=>`<a class="${scope===s?'sel':''}" href="#tasks/${s}">${name}</a>`).join('')}</div><div class="mode">${button('list','清单','',viewMode==='list'?'on':'')}${button('board','看板','',viewMode==='board'?'on':'')}</div></div>
 <div class="filters"><input class="field" type="search" aria-label="搜索任务" id="qtask" placeholder="搜索任务" value="${esc(query)}">${select('project',project,[['','全部项目'],...projects().map(p=>[esc(p),p])],'筛选项目')}</div>
 ${quick(scope==='today'?today():'')}<div id="tasks"></div></section>`;taskRows()
}
function taskRows(){
 const day=today(),until=add(day,6),q=query.toLowerCase().trim();
 const subset=list().filter(t=>!project||t.project===project).flatMap(occurrences)
  .filter(({t,part})=>(t.title+t.note+(part?.text||'')).toLowerCase().includes(q))
  .filter(({t,part,date,state})=>{
   const due=t.due&&(!part||!partAt(t,t.due)&&part.index===blocks(t).find(b=>!b.ok)?.index)?t.due:'';
   switch(scope){
    case 'inbox':return !date&&!t.due&&state!==2;
    case 'today':return part?date===day||due===day||(!partAt(t,day)&&t.finished===day&&part.index===blocks(t).length-1):onDay(t,day);
    case 'next':return state!==2&&[date,due].some(d=>d>=day&&d<=until);
    case 'late':return state!==2&&late(t);
    case 'finished':return state===2;
    default:return true
   }
  }).sort((a,b)=>(a.state===2)-(b.state===2)||b.t.priority-a.t.priority||(a.date||'z').localeCompare(b.date||'z'));
 $('#tasks').innerHTML=viewMode==='board'?`<div class="kanban">${states.map((s,i)=>{
 const ts=subset.filter(x=>x.state===i);return `<section data-lane="${i}"><h3>${s} · ${ts.length}</h3>${ts.map(({t,part})=>part?
  `<div class="blocktile">${row(t,true,'',part)}</div>`:
  `<div draggable="true" data-drag="${t.id}">${row(t,true)}${select('move:'+t.id,t.state,states.map((s,j)=>[j,s]),'移动任务')}</div>`).join('')}</section>`
 }).join('')}</div>`:subset.map(({t,part})=>row(t,false,'',part)).join('')||empty('此处没有任务',scope==='inbox'?'未安排日期的待办会留在这里。':'换一个筛选条件，或添加新任务。')
}
function calendarPage(){
 const mo=calendarDay.slice(0,7),first=mo+'-01',start=monday(first),nd=new Date(dt(first).getFullYear(),dt(first).getMonth()+1,0).getDate();
 const cells=range(Math.ceil((nd+(dt(first).getDay()+6)%7)/7)*7).map(i=>{const s=add(start,i),a=dayList(s);
 return `<button class="calday ${s===today()?'now':''} ${s===calendarDay?'sel':''} ${s.slice(0,7)!==mo?'outside':''}" data-action="date" data-id="${s}" aria-label="${s}，${a.length} 项任务"><b>${dt(s).getDate()}</b>${a.length?`<small>${a.length} 项</small>`:''}</button>`}).join('');
 main.innerHTML=head('日历','按计划日期查看和调整任务。',addBtn())+`<div class="card sheet"><div class="between caltitle"><h2>${mo.split('-')[0]} 年 ${+mo.slice(5)} 月</h2><div class="actions">${button('prev','上月')}${button('now','今天')}${button('next','下月')}</div></div><div class="calgrid">${[...'一二三四五六日'].map(s=>`<span>${s}</span>`).join('')}${cells}</div></div>
 <div class="card sheet"><h2>${dayText(calendarDay)}</h2>${quick(calendarDay)}${dayList(calendarDay).map(t=>row(t,false,calendarDay)).join('')||'<p class="quiet">当天没有安排。</p>'}</div>`
}
function projectPage(){
 main.innerHTML=head('项目','用项目组织任务，也可以把它当成自己的学习路线。',button('newProject','新建项目','add','btn primary'))+`<div class="projectgrid">
 ${projects().filter(p=>!['大语言模型','数据结构与算法'].includes(p)||list().some(t=>t.project===p)).map(p=>{
  const tasks=list().filter(t=>t.project===p).flatMap(occurrences),n=tasks.filter(x=>x.state===2).length;
  return `<section class="card sheet"><div class="between"><h2>${esc(p)}</h2>${button('projectTask','添加','add','action',p)}</div>
  <div class="projectbar">${progress(n,tasks.length||1)}<small>${n} / ${tasks.length}</small></div>
  ${tasks.map(({t,part})=>row(t,false,'',part)).join('')||'<p class="quiet">添加第一项任务，开始规划。</p>'}
  ${!tasks.length&&mem.projects.includes(p)?button('deleteProject','移除空项目','','action danger',p):''}</section>`}).join('')}</div>`
}
const field=(label,input)=>`<label>${label}${input}</label>`;
function textField(k,val='',type='text',attrs=''){return `<input class="field" name="${k}" type="${type}" value="${esc(val)}" ${attrs}>`}
function choices(k,options,v){return `<span class="select"><select name="${k}">${options.map((x,i)=>`<option value="${i}" ${i===v?'selected':''}>${esc(x)}</option>`).join('')}</select>${ico('down',17)}</span>`}
function child(k={title:'',ok:false}){return `<div class="child"><input type="checkbox" aria-label="子任务完成" ${k.ok?'checked':''}>${textField('sub',k.title,'text','placeholder="输入子任务，留空即移除" aria-label="子任务标题" maxlength="200"')}</div>`}
const actions=t=>`<div class="actions formend">${button('close','取消')}<button type="submit" class="btn primary">${t}</button></div>`;
const initialDate=()=>screen==='calendar'?calendarDay:screen==='today'||screen==='tasks'&&scope==='today'?today():'';
function editTask(id='',p=screen==='tasks'?project:''){
 const t=id?mem.tasks[id]||makeTask(id):{...makeTask(),date:initialDate(),project:p||'个人'},o=origin(id),names=projects();
 show(popupTitle(id?'任务详情':'添加任务')+`<form id="editor" data-id="${t.id}">${field('任务名称',textField('title',t.title,'text','required maxlength="200" placeholder="今天要完成什么？"'))}
 ${o?`<div class="source"><a class="action" href="#${o.c}/week/${o.i+1}">${o.name} · 第 ${o.i+1} 周</a><p>${esc(o.w[o.k]||reviewHelp[o.k]||(o.k.startsWith('p')&&o.w.questions[+o.k[1]].name)||o.w.question)}</p></div>`:''}
 <div class="pair">${field(o?.c==='llm'?'本段开始日':'计划日期',textField('date',t.date,'date'))}${field('截止日期',textField('due',t.due,'date'))}</div>
 <div class="actions">${button('setToday','今天','','action')}${button('setTomorrow','明天','','action')}${button('unset','清空计划日期','','action')}</div>
 <div class="pair">${o?.c==='llm'?`<div class="segmentInfo">本段进度 <b>${blocks(t).filter(b=>b.ok).length} / ${blocks(t).length} 次</b><small>请按次勾选练习</small></div>`:field('状态',choices('state',states,t.state))}${field('优先级',choices('priority',priorities,t.priority))}
 ${field(o?.c==='llm'?'整段预计分钟':'预计分钟',textField('minutes',t.minutes||'','number','min="0" max="99999"'))}${field(o?.c==='llm'?'整段实际分钟':'实际分钟',textField('actual',t.actual||'','number','min="0" max="99999"'))}</div>
 ${!o?field('所属项目',choices('project',names,names.indexOf(t.project))):''}
 ${o?.k.startsWith('p')?field('首次解题情况',choices('first',['未记录','独立完成','阅读提示','阅读题解'],Number(t.first)||0)):''}
 <label class="linecheck"><input name="repeat" type="checkbox" ${t.repeat?'checked':''}>完成后安排间隔复习</label>
 <details ${t.kids.length?'open':''}><summary>子任务${ico('down')}</summary><div id="children">${t.kids.map(child).join('')}</div>${button('child','添加子任务','add','action')}</details>
 ${field('相关资料',textField('url',t.url,'url','placeholder="https://"'))}
 ${field('备注',`<textarea name="note" rows="2" placeholder="记录卡住的地方或今天的收获">${esc(t.note)}</textarea>`)}
 <div class="between">${mem.tasks[id]?button('delete',o?'移出任务清单':'删除任务','','action danger',id):'<span></span>'}${actions('保存任务')}</div></form>`);
 if(!id)$('#editor [name=title]').focus()
}
function commitTask(form,d){
 const id=form.dataset.id,t=mem.tasks[id]||makeTask(id);
 if(!d.title.trim())return form.elements.title.focus();
 if(d.url&&!safeUrl(d.url)){form.elements.url.setCustomValidity('请使用 HTTP 或 HTTPS 链接');form.elements.url.reportValidity();return}
 Object.assign(t,{title:d.title.trim(),date:d.date,due:d.due,note:d.note,minutes:+d.minutes,actual:+d.actual,priority:+d.priority,url:d.url,repeat:!!d.repeat,first:d.first||'',project:origin(id)?.name||projects()[Number(d.project)]||'个人',kids:$$('.child').map(el=>({title:el.lastElementChild.value.trim(),ok:el.firstElementChild.checked})).filter(x=>x.title)});
 if(origin(id)?.c==='llm')mem.tasks[id]=t;
 else mark(t,+d.state);
 if(!t.repeat)t.next='';else if(t.state===2&&!t.next)t.next=add(today(),1);
 changed('任务已保存')
}
function planWeek(){
 const keys=C.keys.filter(k=>!done(week,k));
 const existing=k=>mem.tasks[courseID(course,week,k)];
 const priorStart=week?mem.tasks[courseID(course,week-1,C.keys[0])]?.date:'';
 const initial=existing(C.keys[0])?.date||(priorStart&&add(priorStart,7)>today()?add(priorStart,7):today());
 const rows=keys.map(k=>{
  const id=courseID(course,week,k),t=existing(k)||makeTask(id);
  const remaining=isLLM?sum(blocks(t).filter(b=>!b.ok),'minutes'):t.minutes;
  return `<label class="planline"><span>${esc(t.title)}<small>${remaining!==t.minutes?'剩余 ':''}${timeText(remaining)}${t.date?' · 原安排':''}</small></span>
   ${textField(id,t.date||add(initial,offsets[k]),'date',`data-slot="${k}" data-minutes="${remaining}" ${t.date?'data-keep':''}`)}</label>`
 }).join('');
 const note=isLLM?'每项填写整段开始日，三段依次占 2、3、2 天。日历按次显示，每次均可单独勾选。':'前 3 天依次学结构、做题一、做题二。以较晚的练习日为第 1 天，自动排出次日和第 7 天，末次复习通常在下周。';
 show(popupTitle(`安排第 ${week+1} 周`)+(rows?`<form id="plan">
 <label class="planline"><b>起始日期</b>${textField('start',initial,'date','required')}</label>
 <p class="quiet">${note}</p>${rows}
 <p id="planTotal" aria-live="polite"></p><p class="quiet">只排未完成的必做项。改起始日保留已有和手调日期，清空单项可跳过，原安排不会被删除。</p>
 ${actions('保存安排')}</form>`:'<p>本周必做任务已全部完成。</p>'));
 if(rows)refreshPlan()
}
function refreshPlan(changedField){
 const form=$('#plan'),start=form.elements.start.value,slots=$$('#plan [data-slot]');
 if(changedField?.dataset.slot)changedField.dataset.keep='';
 const auto=(el,value)=>{if(el&&!el.hasAttribute('data-keep'))el.value=value};
 if(start&&changedField?.name==='start')for(const el of slots)auto(el,add(start,offsets[el.dataset.slot]));
 if(course==='algo'){
  const field=k=>form.elements.namedItem(courseID(course,week,k));
  const practice=['p0','p1'].map(k=>{
   const t=mem.tasks[courseID(course,week,k)];
   return field(k)?.value??(t?.finished||t?.date)
  }).filter(Boolean).sort().at(-1);
  if(practice){
   auto(field('note'),practice);
   for(const k of ['d2','d7'])auto(field(k),add(practice,offsets[k]))
  }
 }
 const selected=slots.filter(el=>el.value);
 const ranges=selected.map(el=>[el.value,add(el.value,course==='llm'?(el.dataset.slot==='build'?2:1):0)]);
 const conflict=ranges.some(([start],i)=>i>0&&(isLLM?start<=ranges[i-1][1]:start<ranges[i-1][1]));
 $('#planTotal').textContent=`已选 ${selected.length} 项 · 预计 ${timeText(selected.reduce((n,el)=>n+Number(el.dataset.minutes),0))}`+(conflict?'。有日期重叠或先后颠倒，请核对自定义安排。':'')
}
function reviewItem(t){
 const o=origin(t.id),group=session(t)&&reviewTab!=='history';
 const status=reviewTab==='history'?'复习记录':reviewTab==='later'?'即将复习':'待复习';
 const name=esc(t.title);
 const num=o?.c==='llm'?offsets[o.k]+1:o?courses[o.c].keys.indexOf(o.k)+1:0;
 const link=o?`#${o.c}/week/${o.i+1}${num?'/'+num:''}`:'';
 return `<article class="reviewrow">
 <div class="reviewmeta"><b>${status}</b>${t.next&&reviewTab!=='history'?`<span>${pretty(t.next)}${t.next<today()?' · 已到期':''}</span>`:''}
 ${o?`<a class="action" href="${link}">${o.name} · 第 ${o.i+1} 周</a>`:''}</div>
 <div class="between"><h3>${name}</h3><button class="iconbtn" data-action="edit" data-id="${t.id}" aria-label="编辑 ${name}">${ico('more')}</button></div>
 ${group?`<p class="quiet">${reviewHelp[o.k]}</p><div class="refs">${o.w.questions.slice(0,2).map(q=>`<a class="chip" target="_blank" rel="noopener noreferrer" href="${q.url}">${q.id}. ${esc(q.name)}${ico('link',14)}</a>`).join('')}</div>
 ${button('redone','完成本次重做','check','btn',t.id)}`:
 `<div class="tags">${safeUrl(t.url)?`<a target="_blank" rel="noopener noreferrer" href="${esc(t.url)}">打开资料</a>`:''}${t.first&&+t.first?`<span>首次${['','独立完成','阅读提示','阅读题解'][+t.first]||''}</span>`:''}<span>已复习 ${t.reviews.length} 次</span></div>
 ${reviewTab==='history'?t.reviews.map(r=>`<p class="quiet">${r.date}　${levels[r.level]}</p>`).join(''):`<div class="actions">${levels.map((s,i)=>button('rate',s,'','btn level'+i,t.id+'|'+i)).join('')}</div>`}`}
 </article>`
}
function reviewPage(){
 const showItems=reviewTab==='now'?dueReviews():reviewTab==='later'?reviewQueue().filter(t=>t.next>today()):complete().filter(t=>t.reviews.length);
 main.innerHTML=head('复习',`今天还有 ${dueReviews().length} 项待复习。回忆或重写后，评价掌握程度。整组重做会同步到周计划。`)+`<section class="card sheet">
 <div class="tabs">${[['now','待复习'],['later','即将复习'],['history','复习记录']].map(([a,t])=>button('reviewTab',t,'',reviewTab===a?'sel':'',a)).join('')}</div>
 ${showItems.map(reviewItem).join('')||empty('暂无记录','完成算法题、LLM 自测或开启了复习的个人任务后，这里会自动更新。')}
 </section><div class="card sheet"><h3>如何安排复习</h3><p class="quiet">按周安排的算法核心题合并为第 2 天和第 7 天两轮复习，与任务清单共用同一条记录。第 7 天完成后，开启复习的核心题在 7 天后转为单题复习。额外复习优先占用选学时间，积压时先做错题。单独完成的题目和自测从次日开始复习。连续选“已掌握”时，后续间隔依次为 5、7、16、30 天。选择“没掌握”会重置到明天，“基本掌握”安排在 3 天后。可在任务中关闭复习。</p></div>`
}
function rate(id){
 const [k,s]=id.split('|'),t=mem.tasks[k],n=+s;t.reviews.push({level:n,date:today()});
 let streak=0;for(const r of t.reviews)streak=r.level===2?streak+1:0;
 t.next=add(today(),[1,3,[5,7,16,30][Math.min(3,Math.max(0,streak-1))]][n]);changed('已安排到 '+t.next)
}


function statsPage(){
 const days=range(7).map(i=>add(logDay,i));
 const ts=list().flatMap(occurrences).filter(x=>days.includes(x.date||x.t.due));
 const finished=complete().filter(t=>days.includes(t.finished));
 const hours=days.map(s=>sum(finished.filter(t=>t.finished===s),'actual')),max=Math.max(...hours,30);
 const tally={},addDay=d=>{if(d)tally[d]=(tally[d]||0)+1};
 for(const t of list()){
  if(t.sessions?.some(Boolean))t.sessions.forEach(addDay);
  else addDay(t.finished);
  t.reviews.forEach(r=>addDay(r.date))
 }
 let streak=0;for(let d=tally[today()]?today():add(today(),-1);tally[d];d=add(d,-1))streak++;
 const cells=range(7*21).map(i=>{const s=add(monday(today()),i-140),n=tally[s]||0;return `<i title="${s} · ${n} 项" class="heat${s>today()?'x':Math.min(n,4)}"></i>`}).join('');
 main.innerHTML=head('学习统计',`${logDay} 至 ${days[6]}`,button('prevWeek','上周')+button('thisWeek','本周')+button('nextWeek','下周'))+
 `<div class="metrics card">${metric('todo','计划完成率',ts.length?Math.round(ts.filter(t=>t.state===2).length*100/ts.length)+'%':'—')}${metric('clock','计划用时',timeText(ts.reduce((sum,x)=>sum+(x.part?.minutes??x.t.minutes),0)))}${metric('done','实际用时',timeText(sum(finished,'actual')))}${metric('flag','当前连续学习',streak+' 天')}</div>
 <div class="todaygrid"><div><section class="sheet card"><h2>每日学习时长</h2><div class="bars">${hours.map((n,i)=>`<div><small>${n} 分</small><i style="height:${n/max*110+3}px"></i><small>周${weekDays[dt(days[i]).getDay()]}</small></div>`).join('')}</div><p class="quiet">完成率按计划日期统计，实际用时按任务完成日统计。LLM 各次练习合并为整段计时。在任务详情中填写实际分钟。</p></section>
 <section class="card sheet"><div class="between"><h2>学习热力图</h2><small>近 21 周</small></div><div class="heat">${cells}</div><div class="line heatkey"><small>少</small>${range(5).map(i=>`<i class="heat${i}"></i>`).join('')}<small>多</small></div><p class="quiet">按实际勾选日统计练习与复习次数。只有整段日期的旧记录计为一次，缺少日期时只计入课程进度。</p></section></div>
 <aside><section class="card sheet"><h2>学习进度</h2>${['llm','algo'].map(c=>{const r=courseStatus(c);return `<div class="statlink"><a class="between" href="#${c}">${courses[c].short}<b>${r.pc}%</b></a>${progress(r.n,r.total)}<small>${r.n} / ${r.total} 项必做</small></div>`}).join('')}<p class="quiet">已完成 ${complete().filter(t=>origin(t.id)?.k.startsWith('p')).length} / 72 道算法题</p></section>
 <div class="sheet card"><h2>每周复盘</h2><textarea id="journal" aria-label="每周复盘" rows="6" placeholder="这周学到了什么？还有什么疑问？下周打算怎样调整？">${esc(mem.journal[logDay])}</textarea>${button('markdown','导出周报','save')}</div></aside></div>`
}
function markdown(all=false){
 const start=logDay,end=add(logDay,6),tasks=list().filter(t=>all||[t.date,t.finished,t.due,...blocks(t).map(b=>b.date),...(t.sessions||[])].some(d=>start<=d&&d<=end));
 const md=s=>String(s||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 let body=`# ${all?'Study Hub 学习笔记':start+' 学习周报'}\n\n`;
 for(const p of projects()){
  const group=tasks.filter(t=>t.project===p);if(!group.length)continue;
  body+=`## ${md(p)}\n\n`+group.map(t=>`- [${t.state===2?'x':' '}] ${md(t.title)}${blocks(t).length?'（完成 '+blocks(t).filter(b=>b.ok).length+'/'+blocks(t).length+' 次）':''}　${t.finished||t.date||''}　${t.actual||0} 分钟${t.note?'\n  '+md(t.note):''}`+t.kids.map(k=>`\n  - [${k.ok?'x':' '}] ${md(k.title)}`).join('')).join('\n')+'\n\n'
 }
 if(all){
  for(const [c,v] of Object.entries(courses))v.weeks.forEach((w,i)=>{const s=mem[c]['memo'+i];if(s)body+=`## ${v.short} · ${w.title}\n\n${md(s)}\n\n`});
  lab.forEach(([name],i)=>{if(mem.llm['lab'+i])body+=`## ${name}\n\n${md(mem.llm['lab'+i])}\n\n`})
 }
 for(const d of Object.keys(mem.journal).sort())if(all||d===start)body+=`## ${d} 每周复盘\n\n${md(mem.journal[d])}\n\n`;
 download(all?'StudyHub-notes.md':start+'-study.md',body,'text/markdown')
}
function settings(){
 main.innerHTML=head('设置与备份','学习数据仅保存在当前浏览器中。清除网站数据或更换设备前，请先导出备份。')+
 `<section class="card sheet"><h2>数据管理</h2><p class="quiet">支持导入旧版 StudyMap 的 JSON 备份。从原站「进度与备份」导出，再在这里导入。导入前会先展示预览。</p>
 <div class="actions">${button('export','导出全部备份','save','btn primary')}${button('import','导入备份','folder')}${button('notes','导出 Markdown 笔记','pencil')}${Object.keys(mem.archive).length?button('old','旧版记录'):''}<input type="file" id="file" hidden accept=".json,application/json"></div></section>
 <section class="card sheet"><h2>可选云同步</h2><p class="quiet">默认关闭。可连接自己的 Supabase 项目，在已登录设备之间手动上传或恢复快照。使用前请为该项目配置行级安全策略。当前页面不会自动上传。</p>
 ${cloud?`<p>已连接 ${esc(cloud.email)} · ${esc(cloud.ref)}</p><div class="actions">${button('upload','上传快照')}${button('pull','从云端恢复')}${button('logout','退出登录')}</div>`:button('connect','配置与登录','db')}
 </section><section class="card sheet"><h2>离线与隐私</h2><p class="quiet">网页和课程资料公开。任务、笔记及备份不会写入博客仓库。共享设备上的同一浏览器配置可以访问本机记录，请妥善保存导出的文件。</p>${button('offline','下载离线 HTML','save')}</section>`
}
function importPreview(data){
 try{
  pending=normalized(data);const full=data.format===fmt;
  show(popupTitle('导入预览')+`<p>导入后共有 ${Object.keys(pending.tasks).length} 项任务。${full?'即将用此快照替换本机记录，建议先备份。':'保留现有任务，合并原学习进度和笔记。'}</p><div class="actions">${button('export','先备份本机')}${button('close','取消')}${button('restore','确认导入','','btn primary')}</div>`)
 }catch{pending=null;flash('格式不正确，请选择 Study Hub 或 StudyMap 的 JSON 备份。')}
}
async function offline(){
 if(!cssURL){flash('当前就是离线版本。');return}
 try{
  const [css,data,code]=await Promise.all([cssURL,...[...document.scripts].filter(s=>/\/study-app\/(course|hub)\.js/.test(s.src)).map(s=>s.src)].map(async u=>{const r=await fetch(u);if(!r.ok)throw Error();return r.text()}));
  if(!code||!data.includes('window.studyCourses'))throw Error();
  const clean=s=>s.replace(/<\/script/gi,'<\\/script');
  download('StudyHub.html',`<!doctype html><html lang="zh-CN" data-theme="auto"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Study Hub</title><style>body{max-width:1180px;margin:20px auto;padding:0 14px;background:#f4f6fa}@media(prefers-color-scheme:dark){body{background:#1d1e20}}</style><body><div id="study-hub"></div><template id="inline"><style id="inline-style">${css}</style></template><script>${clean(data)}\n${clean(code)}<\/script></body></html>`,'text/html')
 }catch{flash('下载未完成，请联网后重试。')}
}
let cloud=null;
const sql=`create table public.study_snapshots (
 owner uuid primary key references auth.users(id) on delete cascade,
 snapshot jsonb not null, revision uuid not null
);
alter table public.study_snapshots enable row level security;
revoke all on public.study_snapshots from anon, authenticated;
grant select, insert, update on public.study_snapshots to authenticated;
create policy "own study snapshots" on public.study_snapshots
 for all to authenticated using ((select auth.uid()) = owner)
 with check ((select auth.uid()) = owner);`;
function connect(){
 show(popupTitle('连接自己的 Supabase')+`<details class="answer"><summary>首次配置与 SQL${ico('down')}</summary><p>在你管理的 Supabase 项目中执行以下 SQL 创建私有表，再从 Authentication 创建自己的邮箱用户。只填写该项目的公开密钥。账号密码和会话仅在本页面使用，关闭页面后重新登录。</p><pre>${sql}</pre></details>
 <form id="login">${field('项目 Reference ID',textField('ref','','text','required pattern="[a-z0-9]{12,40}" placeholder="项目域名的第一段"'))}${field('Publishable key',textField('pk','','text','required pattern="sb_publishable_.+" placeholder="sb_publishable_…"'))}${field('邮箱',textField('email','','email','required autocomplete="username"'))}${field('该项目的用户密码',textField('pass','','password','required autocomplete="current-password"'))}<p id="error" role="alert"></p>${actions('登录')}</form>`)
}
async function login(d){
 try{
  if(!/^[a-z0-9]{12,40}$/.test(d.ref)||!/^sb_publishable_/.test(d.pk))throw Error();
  const host=`https://${d.ref}.supabase.co`;
  const res=await fetch(host+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:d.pk,'Content-Type':'application/json'},body:JSON.stringify({email:d.email,password:d.pass}),redirect:'error'});
  if(!res.ok)throw Error();const data=await res.json();
  cloud={host,ref:d.ref,email:d.email,owner:data.user.id,headers:{apikey:d.pk,Authorization:'Bearer '+data.access_token,'Content-Type':'application/json'}};
  dialog.close();settings()
 }catch{if($('#error'))$('#error').textContent='连接失败，请核对项目、公开密钥和登录信息。'}
}
async function sync(direction,expected){
 try{
  if(!cloud)throw Error();
  const {host,headers,owner}=cloud,path=host+'/rest/v1/study_snapshots',where='?owner=eq.'+encodeURIComponent(owner);
  if(direction==='confirm'){
   const r=await fetch(path+(expected?where+'&revision=eq.'+encodeURIComponent(expected):''),{method:expected?'PATCH':'POST',headers:{...headers,Prefer:'return=representation'},body:JSON.stringify({owner,snapshot:envelope(mem),revision:uid()}),redirect:'error'});
   if(!r.ok||!(await r.json()).length)throw Error();dialog.close();flash('云端快照已更新');return
  }
  const r=await fetch(path+where,{headers,redirect:'error'});if(!r.ok)throw Error();
  const [item]=await r.json();
  if(direction==='pull'){if(!item)return flash('该账号暂无快照');importPreview(item.snapshot);return}
  show(popupTitle('上传到个人云端')+`<p>将所有任务、笔记、旧记录和复习数据发送到 ${esc(host)}，${item?'覆盖先前快照':'创建首个快照'}。请确认目标项目由你管理。</p><div class="actions">${button('close','取消')}${button('push','确认上传','','btn primary',item?.revision||'')}</div>`)
 }catch{if(dialog.open)dialog.close();flash('同步失败或快照已变更，请核对配置、重新登录或先恢复最新快照。')}
}
function planner(){
 show(popupTitle('智能拆分')+`<p>输入一个学习目标。可以按本地规则拆分，或使用浏览器已安装的内置 AI。不会将内容发送给第三方模型。</p>
 ${field('学习目标',textField('goal','','text','id="goal" placeholder="例如，理解自注意力并手写一个最小实现"'))}
 <div class="actions">${button('rules','快速拆分','list')}${button('localAi','本机 AI 拆分','spark')}</div>
 <p id="aiInfo">也可复制提示词到常用的 AI 助手，再把结果粘贴到下方。</p>${button('prompt','复制提示词','','action')}
 <form id="aiPlan">${field('预览与编辑，每行一项',`<textarea name="draft" required rows="6" placeholder="阅读并整理关键概念&#10;完成一个最小例子&#10;独立复述并自测"></textarea>`)}
 <div class="pair">${field('开始日期',textField('start',today(),'date','required'))}${field('项目',choices('project',projects(),0))}</div>${actions('按天创建任务')}</form>`)
}
async function assist(type){
 const goal=$('#goal').value.trim(),info=$('#aiInfo'),box=$('#aiPlan textarea');
 if(!goal){$('#goal').focus();return}
 const prompt=`请将学习目标「${goal}」拆成 3–7 个可执行的每日任务，每行一项，包含一个能检验成果的练习。只返回任务名称。`;
 if(type==='rules'){box.value=['阅读并梳理概念','完成最小练习','独立实现与自测','整理问题和结论'].map(s=>goal+' · '+s).join('\n');return}
 if(type==='prompt'){try{await navigator.clipboard.writeText(prompt);info.textContent='提示词已复制。'}catch{info.textContent=prompt}return}
 let model;
 try{
  if(!window.LanguageModel||await LanguageModel.availability()!=='available')throw Error();
  info.textContent='本机模型正在生成草稿…';model=await LanguageModel.create();
  box.value=await model.prompt(prompt);info.textContent='请检查并修改草稿，确认后再创建。'
 }catch{info.textContent='本机模型暂不可用。可以选择快速拆分，或复制提示词到 AI 助手。'}finally{model?.destroy()}
}


dialog.addEventListener('close',()=>{if(!dialog.open){dialog.replaceChildren();pending=null}});
root.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
 switch(f.id){
 case 'quick':{
  if(!d.title.trim())break;
  const t={...makeTask(),title:d.title.trim(),date:f.dataset.day,project:screen==='tasks'&&project?project:'个人'};mem.tasks[t.id]=t;changed('已添加');$('#quick input')?.focus();break
 }
 case 'editor':commitTask(f,d);break;
 case 'login':f.elements.pass.value='';login(d);break;
 case 'project':{
  const p=d.name.trim();if(!p||projects().includes(p)){$('#projectError').textContent='请填写新的项目名称。';return}
  mem.projects.push(p);changed('已创建项目');break
 }
 case 'plan':for(const [id,date] of Object.entries(d))if(date&&origin(id))onDate(id,date);changed('安排已更新');break;
 case 'aiPlan':{
  const lines=d.draft.split(/\r?\n/).map(x=>x.replace(/^[-*•\d.、)）\s]+/,'').trim()).filter(Boolean);
  if(!lines.length||lines.length>60){$('#aiInfo').textContent='请提供 1–60 行任务。';return}
  lines.forEach((s,i)=>{const t=makeTask();t.title=s.slice(0,200);t.date=add(d.start,i);t.project=projects()[+d.project];mem.tasks[t.id]=t});
  scope='all';query='';project='';changed(`已创建 ${lines.length} 个任务`);location.hash='tasks/all';break
 }
 }
});
root.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.note){record()[t.dataset.note]=t.value;save()}
 if(t.id==='find')hits(t.value);
 if(t.id==='query'){filters.q=t.value;bankRows()}
 if(t.id==='qtask'){query=t.value;taskRows()}
 if(t.id==='journal'){mem.journal[logDay]=t.value;save()}
 if(t.name==='url')t.setCustomValidity('')
});
root.addEventListener('change',async e=>{
 const t=e.target,k=t.dataset.select;
 if(t.closest('#plan')){refreshPlan(t);return}
 if(k==='week'){location.hash=wk(+t.value);return}
 if(k==='project'){project=t.value;taskRows();return}
 if(k?.startsWith('move:')){const item=mem.tasks[k.slice(5)];if(!blocks(item).length){mark(item,+t.value);changed()}return}
 if(k){filters[k]=t.value;bankRows();return}
 if(t.dataset.tick){
  const item=mem.tasks[t.dataset.tick];
  if(!blocks(item).length){mark(item,t.checked?2:0);changed()}
  return
 }
 if(t.dataset.block||t.dataset.task){
  const current=!!t.closest('#lesson'),past=t.closest('.past')?.open;
  const lessonView=!!$('.guidegrid');
  const keep=$$('.guidegrid details[open]').map(el=>el.className);
  if(t.dataset.block)toggleBlock(t.dataset.block,+t.dataset.idx,t.checked);
  else{
   const id=course+'.'+t.dataset.task;
   mark(mem.tasks[id]||makeTask(id),t.checked?2:0);
   if(page==='bank'){save();bankRows();sidebar();return}
  }
  if(current&&location.hash!==wk(week)){
   try{history.replaceState(null,'',wk(week))}catch{location.hash=wk(week)}
  }
  changed();
  if(lessonView){
   for(const el of $$('.guidegrid details')){
    if(keep.includes(el.className)&&(!current||el.matches('.knowledge')))el.open=true
   }
   if(current){
    const target=$('#lesson');
    target.focus({preventScroll:true});
    if(target.getBoundingClientRect().top<0)target.scrollIntoView({block:'start'});
    flash(t.checked?'本次已完成':'已撤销本次完成')
   }
  }else if(past&&$('.past'))$('.past').open=true;
  return
 }
 if(t.id==='file'){
  try{if(t.files[0])importPreview(JSON.parse(await t.files[0].text()))}catch{flash('未能读取 JSON 文件。')}t.value=''
 }
});
root.addEventListener('dragstart',e=>{const t=e.target.closest('[data-drag]');if(t)e.dataTransfer.setData('text/study-task',t.dataset.drag)});
root.addEventListener('dragover',e=>{if(e.target.closest('[data-lane]'))e.preventDefault()});
root.addEventListener('drop',e=>{
 const lane=e.target.closest('[data-lane]'),id=e.dataTransfer.getData('text/study-task');
 if(lane&&Object.hasOwn(mem.tasks,id)&&!blocks(mem.tasks[id]).length){e.preventDefault();mark(mem.tasks[id],+lane.dataset.lane);changed()}
});
root.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 if(el.matches('a')){
  if(el.getAttribute('href')===location.hash){e.preventDefault();navigate()}
  if(dialog.open)dialog.close();return
 }
 if(el.dataset.stage!==undefined){
  stage=+el.dataset.stage;
  for(const node of $$('[data-stage]'))node.setAttribute('aria-pressed',String(node===el));
  $('#detail').innerHTML=detail(C.stages[stage]);
  $('.stageactions').innerHTML=stageActions(C.stages[stage]);
  $('.courseheader .tabs a:nth-child(2)').href=wk(stageWeek(C.stages[stage]));
  try{history.replaceState(null,'',mapLink(stage))}catch{location.hash=mapLink(stage)}
  if(window.innerWidth<760)$('#detail').scrollIntoView({block:'start'});
  return
 }
 const {action:a,id}=el.dataset;
 switch(a){
 case 'menu':base.classList.toggle('opened');break;
 case 'switch':mem.focus=mem.focus==='llm'?'algo':'llm';changed();break;
 case 'search':courseSearch();break;
 case 'close':dialog.close();break;
 case 'report':exportReport();break;
 case 'clear':Object.assign(filters,defaults);render();break;
 case 'add':editTask();break;
 case 'projectTask':editTask('',id);break;
 case 'edit':editTask(id);break;
 case 'child':$('#children').insertAdjacentHTML('beforeend',child());$('#children .child:last-child input[name=sub]').focus();break;
 case 'setToday':case 'setTomorrow':case 'unset':$('#editor [name=date]').value=a==='unset'?'':add(today(),a==='setToday'?0:1);break;
 case 'delete':show(popupTitle('确认移除')+`<p>将移除这项任务和关联的复习记录。${origin(id)?'课程仍会保留相应练习，完成标记将重置。':''}</p><div class="actions">${button('edit','返回','','btn',id)}${button('remove','确认移除','','btn danger',id)}</div>`);break;
 case 'remove':mark(mem.tasks[id],0);delete mem.tasks[id];changed('已移除');break;
 case 'today':{
  const parts=blocks(mem.tasks[id]||makeTask(id));
  const start=parts.find(b=>!b.ok)?.index||0;
  onDate(id,add(today(),-start));
  const remaining=parts.filter(b=>!b.ok&&b.index>start).length;
  changed(remaining?'本次已加入今天，其余 '+remaining+' 次按天顺排':'已加入今天');break
 }
 case 'plan':planWeek();break;
 case 'board':case 'list':viewMode=a;taskPage();break;
 case 'newProject':show(popupTitle('新建项目')+`<form id="project">${field('项目名称',textField('name','','text','required maxlength="60" placeholder="例如，论文阅读"'))}<p id="projectError"></p>${actions('创建项目')}</form>`);$('#project input').focus();break;
 case 'deleteProject':mem.projects=mem.projects.filter(p=>p!==id);changed();break;
 case 'date':calendarDay=id;if(screen==='calendar')calendarPage();else location.hash='calendar';break;
 case 'now':calendarDay=today();calendarPage();break;
 case 'prev':case 'next':{const d=dt(calendarDay.slice(0,7)+'-01');d.setMonth(d.getMonth()+(a==='next'?1:-1));calendarDay=ymd(d);calendarPage();break}
 case 'reviewTab':reviewTab=id;reviewPage();break;
 case 'redone':{
  const item=mem.tasks[id];
  if(item&&session(item)&&item.state!==2){mark(item,2);changed('已完成本次重做，周计划已同步')}
  break
 }
 case 'rate':rate(id);break;
 case 'prevWeek':case 'nextWeek':case 'thisWeek':logDay=a==='thisWeek'?monday(today()):add(logDay,a==='nextWeek'?7:-7);statsPage();break;
 case 'markdown':case 'notes':markdown(a==='notes');break;
 case 'options':dialog.close();break;
 case 'old':oldArchive();break;
 case 'export':download('StudyHub-'+today()+'.json',JSON.stringify(envelope(mem),null,2),'application/json');break;
 case 'import':$('#file').click();break;
 case 'restore':if(pending){mem=pending;pending=null;save(true);dialog.close();render();flash('已导入记录')}break;
 case 'offline':offline();break;
 case 'connect':connect();break;
 case 'pull':case 'upload':sync(a);break;
 case 'push':sync('confirm',id);break;
 case 'logout':cloud=null;settings();break;
 case 'ai':planner();break;
 case 'localAi':case 'prompt':case 'rules':assist(a);break
 }
});
window.addEventListener('hashchange',navigate);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')base.classList.remove('opened');
 if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!dialog.open&&!root.activeElement?.matches('input,textarea,select')&&['llm','algo'].includes(screen)){
  e.preventDefault();courseSearch()
 }
});
let dateShown=today();
setInterval(()=>{if(today()!==dateShown&&!dialog.open&&!root.activeElement?.matches('input,select,textarea')){dateShown=today();render()}},30000);
navigate()

})();
