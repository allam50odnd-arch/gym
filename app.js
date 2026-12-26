const D=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],M={w:'الوزن (كجم)',c:'الصدر (سم)',wa:'الخصر (سم)',a:'الذراع (سم)',th:'الفخذ (سم)'};
const blank=()=>({name:'',title:'صالتي',gold:'#e8b83a',bg:'#000000',start:1,unit:'kg',plan:{},logs:{},moves:{},body:{},since:iso(new Date())});
let S,tab='home',db,cmp=[];
const $=s=>document.querySelector(s),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,0)+'-'+String(d.getDate()).padStart(2,0);
const day=s=>new Date(s+'T12:00'),add=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)},today=()=>iso(new Date());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=v=>{v=String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/,'.');return v===''||isNaN(v)?'':Math.abs(+v)};
const store=(m,v)=>new Promise((ok,no)=>{const t=db.transaction('s',m),q=v?t.objectStore('s').put(v,1):t.objectStore('s').get(1);t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)});
const save=()=>store('readwrite',S).catch(()=>toast('تعذّر الحفظ! نزّل نسخة احتياطية'));
let tm;function toast(h,ms=3500){const t=$('#toast');t.innerHTML=h;clearTimeout(tm);tm=setTimeout(()=>t.innerHTML='',ms)}
let old;function del(fn){old=JSON.stringify(S);fn();save();render();toast('تم الحذف <button onclick="undo()">تراجع</button>',8000)}
function undo(){S=JSON.parse(old);save();render();toast('رجع كما كان')}
const keyFor=d=>d in S.moves?S.moves[d]:(S.plan[day(d).getDay()]?day(d).getDay():null);
const planFor=d=>{const l=S.logs[d],k=l&&l.st!='moved'?l.k:keyFor(d);return k==null?null:S.plan[k]?{k,...S.plan[k]}:null};
function nextDay(from,free){for(let i=1;i<60;i++){const d=add(from,i);if(!S.logs[d]&&(planFor(d)==null)==free)return d}}
const doneSets=l=>Object.values(l.s||{}).flat().filter(x=>x[2]);
const xp=()=>Object.values(S.logs).reduce((a,l)=>a+doneSets(l).length*10+(l.st=='done'?50:0),0);
const type=id=>Object.values(S.plan).flatMap(p=>p.ex).find(e=>e.id==id)?.t;
const best=(id,skip)=>Math.max(0,...Object.entries(S.logs).flatMap(([d,l])=>(l.s?.[id]||[]).filter((x,i)=>x[2]&&d+i!=skip).map(x=>+x[0]||0)));
const last=(id,d)=>Object.keys(S.logs).filter(k=>k<d&&S.logs[k].s?.[id]?.some(x=>x[2])).sort().map(k=>S.logs[k].s[id]).pop();
const status=d=>{const l=S.logs[d];if(l?.st=='done')return'done';if(l?.st=='missed')return'missed';if(!planFor(d))return'rest';return d<today()&&d>=S.since?'missed':'plan'};
const icon={done:'✅',missed:'❌',rest:'😴',plan:'🏋️'};
const range=(from,n)=>[...Array(n)].map((_,i)=>add(from,i));
const weekStart=d=>add(d,-((day(d).getDay()-S.start+7)%7));
function log(d){const p=planFor(d);if(!S.logs[d]||S.logs[d].st=='moved')S.logs[d]={k:p.k,s:{}};return S.logs[d]}
function setv(id,i,j,v){const d=today(),l=log(d),e=planFor(d).ex.find(e=>e.id==id);const a=l.s[id]||(l.s[id]=[]);while(a.length<=i){const p=last(id,d)?.[a.length];a.push([p?.[0]??'',p?.[1]??e.r,0])}
 if(j<2){a[i][j]=num(v);save();return}
 const b=best(id,d+i);a[i][2]^=1;save();render();
 if(a[i][2]){if(e.t=='w'&&b&&a[i][0]>b)toast('🏆 رقم قياسي جديد! '+esc(e.n)+': '+a[i][0]+' '+S.unit,6000);else toast(['عاش يا وحش! 💪','جولة قوية 🔥','+10 نقاط ⚡','استمر، أنت تتقدم 👑'][Math.random()*4|0],1800)}}
function finish(){const d=today(),l=log(d);if(!doneSets(l).length)return toast('علّم جولة واحدة على الأقل بـ ✓');l.st='done';save();render();toast('🎉 انتهى التمرين! +50 نقطة',5000)}
function skip(how){const d=today(),p=planFor(d),had=S.logs[d]?.s||{};
 if(how=='move'){const n=nextDay(d,true);if(!n)return toast('لا يوجد يوم فارغ');S.moves[n]=p.k;S.moves[d]=null;S.logs[d]={k:p.k,s:had,st:'moved'};toast('نُقل التمرين إلى '+D[day(n).getDay()]+' '+n)}else{S.logs[d]={k:p.k,s:had,st:'missed'};toast('سُجّل كفائت. القادم أقوى 💪')}save();render()}
function early(){const n=nextDay(today(),false);if(!n)return;S.moves[today()]=planFor(n).k;S.moves[n]=null;if(S.logs[today()]?.st=='moved')delete S.logs[today()];save();render()}
function home(){const d=today(),p=planFor(d),l=S.logs[d],x=xp(),lv=1+(x/200|0),all=Object.values(S.logs),n=all.filter(l=>l.st=='done').length,sets=all.reduce((a,l)=>a+doneSets(l).length,0);
 const rec=Object.values(S.plan).flatMap(p=>p.ex).filter(e=>e.t=='w'&&best(e.id));
 let h=`<h1>${esc(S.title)}</h1><h3>أهلًا ${esc(S.name)} 👋</h3><div class="c"><b>المستوى ${lv}</b> <small>${x} نقطة، باقي ${lv*200-x} للمستوى التالي</small><div class="xp"><i style="width:${x%200/2}%"></i></div></div>
 <div class="w">${range(weekStart(d),7).map(k=>`<div class="${k==d?'now':''}">${D[day(k).getDay()].replace('ال','')}<br>${icon[status(k)]}</div>`).join('')}</div>`;
 if(!p||l?.st=='moved'){const nx=nextDay(d,false);h+=`<div class="c"><h2>${l?.st=='moved'?'نقلت تمرين اليوم':'اليوم راحة 😴'}</h2>${nx?`<p>التمرين القادم: ${D[day(nx).getDay()]}، ${esc(planFor(nx).title)}</p><button class="p" onclick="early()">تمرّنه اليوم</button>`:'<p>أضف أيام تمرينك من الإعدادات.</p>'}</div>`}
 else{const total=p.ex.reduce((a,e)=>a+e.s,0);h+=`<h2>تمرين اليوم: ${esc(p.title)}</h2><b>الجولات المكتملة: ${l?doneSets(l).length:0} من ${total}</b>${l?.st=='done'?'<p>✅ أنهيت تمرين اليوم</p>':l?.st=='missed'?'<p>❌ مسجّل كفائت (يمكنك إنهاؤه الآن)</p>':''}`;
 for(const e of p.ex){const pv=last(e.id,d),min=e.t=='m';h+=`<div class="c"><h3><bdi>${esc(e.n)}</bdi></h3><small>${e.s} × ${e.r} ${min?'دقيقة':'عدة'}</small> <a class="b" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('شرح تمرين '+e.n)}">▶ شاهد الشرح</a>
 ${pv?`<div><small>المرة السابقة: ${pv.filter(s=>s[2]).map(s=>min?s[1]+' د':(s[0]===''?'—':s[0]+S.unit)+' × '+s[1]).join('، ')}</small></div>`:''}`;
 for(let i=0;i<e.s;i++){const c=l?.s[e.id]?.[i],v=c||[pv?.[i]?.[0]??'',pv?.[i]?.[1]??e.r,0],inp=(j,ph)=>`<input inputmode="decimal" aria-label="${ph}" placeholder="${ph}" value="${v[j]}" onchange="setv('${e.id}',${i},${j},this.value)">`;
  h+=`<div class="set"><small>${i+1}</small>${min?'<span>دقائق</span>':inp(0,'الوزن '+S.unit)}${inp(1,min?'دقائق':'العدات')}<button aria-label="تمت" class="${v[2]?'on':''}" onclick="setv('${e.id}',${i},2)">✓</button></div>`}h+='</div>'}
 h+=`<div class="r"><button class="p" onclick="finish()">إنهاء التمرين</button></div>${l?.st=='done'?'':`<div class="c"><b>لم أتمرن</b><div class="r"><button onclick="skip('move')">انقله لأقرب يوم فارغ</button><button onclick="skip('miss')">احسبه فائتًا</button></div></div>`}`}
 const ach=[['أول تمرين',n>0],['٥ تمارين',n>=5],['٢٠ تمرينًا',n>=20],['١٠٠ جولة',sets>=100],['المستوى ٥',lv>=5]];
 return h+`<div class="c"><h3>الإنجازات</h3>${ach.map(a=>`<div>${a[1]?'🏅':'🔒'} ${a[0]}</div>`).join('')}</div><div class="c"><h3>أرقامي القياسية</h3>${rec.map(e=>`<div><bdi>${esc(e.n)}</bdi>: ${best(e.id)} ${S.unit}</div>`).join('')||'<small>سجّل وزنًا ليظهر هنا</small>'}</div>`}
function body(){const ks=Object.keys(S.body).sort();if(!S.body[cmp[0]])cmp[0]=ks[0];if(!S.body[cmp[1]])cmp[1]=ks.at(-1);const [a,b]=cmp.map(k=>S.body[k]);
 const sel=i=>`<select aria-label="شهر" onchange="cmp[${i}]=this.value;render()">${ks.map(k=>`<option ${k==cmp[i]?'selected':''}>${k}</option>`).join('')}</select>`;
 return`<h1>تقدّم الجسم</h1><div class="c"><label>الشهر<input type="month" id="bm" value="${today().slice(0,7)}"></label>${Object.entries(M).map(([k,v])=>`<label>${v}<input id="b_${k}" inputmode="decimal"></label>`).join('')}<label>صورة<input type="file" accept="image/*" id="bp"></label><div class="r"><button class="p" onclick="addBody()">احفظ الشهر</button></div></div>
 ${ks.length?`<div class="c"><h3>قارن شهرين</h3><div class="two">${sel(0)}${sel(1)}${[a,b].map(x=>x.img?`<img alt="صورة الشهر" src="${x.img}">`:'<small>بدون صورة</small>').join('')}</div>${Object.entries(M).map(([k,v])=>{const x=a[k]??'',y=b[k]??'',df=x===''||y===''?'—':+(y-x).toFixed(1);return`<div>${v}: ${x===''?'—':x} ← ${y===''?'—':y} <b>(الفرق <bdi dir="ltr">${df>0?'+':''}${df}</bdi>)</b></div>`}).join('')}</div>`:''}
 ${ks.map(k=>`<div class="r">${k}<button onclick="del(()=>delete S.body['${k}'])">حذف</button></div>`).join('')}`}
const shrink=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const r=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*r;c.height=i.height*r;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.8));URL.revokeObjectURL(i.src)};i.onerror=no;i.src=URL.createObjectURL(f)});
async function addBody(){const m=$('#bm').value;if(!m)return toast('اختر الشهر');const o={...S.body[m]};for(const k in M){const v=num($('#b_'+k).value);if(v!=='')o[k]=v}const f=$('#bp').files[0];if(f)try{o.img=await shrink(f)}catch{return toast('تعذّر فتح الصورة، جرّب JPG أو PNG')}S.body[m]=o;cmp=[];await save();render();toast('حُفظ ✅')}
function sum(kind){const d=$('#sd')?.value||today(),m=d.slice(0,7);const ds=kind=='w'?range(weekStart(d),7):range(m+'-01',31).filter(k=>k.startsWith(m));const rows=ds.filter(k=>k>=S.since||S.logs[k]).map(k=>[k,status(k)]).filter(r=>r[1]=='done'||r[1]=='missed');
 return`ملخص ${kind=='w'?'أسبوع '+ds[0]:'شهر '+m}\nالتمارين المكتملة: ${rows.filter(r=>r[1]=='done').length}\nالتمارين الفائتة: ${rows.filter(r=>r[1]=='missed').length}\n\n${rows.map(([k,s])=>k+' '+D[day(k).getDay()]+' '+(planFor(k)?.title||'')+': '+(s=='done'?'مكتمل':'فائت')).join('\n')}`}
function file(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}
function reports(){return`<h1>الملخصات والنسخ</h1><div class="c"><label>اختر يومًا داخل الأسبوع أو الشهر<input type="date" id="sd" value="${today()}" onchange="$('#pre').textContent=sum('w')"></label><pre id="pre" style="white-space:pre-wrap">${esc(sum('w'))}</pre><div class="r"><button onclick="file('week.txt','\\ufeff'+sum('w'))">تنزيل الأسبوع</button><button onclick="file('month.txt','\\ufeff'+sum('m'))">تنزيل الشهر</button></div></div>
 <div class="c"><h3>نسخة احتياطية (مع الصور)</h3><p><small>بيانات الهاتف والكمبيوتر منفصلة. انقلها بهذا الملف.</small></p><button class="p" onclick="file('backup-'+today()+'.json',JSON.stringify(S))">تنزيل نسخة</button><label>استرجاع نسخة<input type="file" accept=".json" onchange="load(this)"></label></div>`}
async function load(el){try{const o=JSON.parse(await el.files[0].text());if(typeof o.name!='string'||typeof o.plan!='object')throw 0;if(S.name&&!confirm('سيحل الملف محل بياناتك الحالية. متأكد؟'))return;S={...blank(),...o};await save();tab='home';render();toast('تم الاستيراد ✅')}catch{toast('هذا ليس ملف بيانات صحيحًا')}}
const ex=(k,i)=>S.plan[k].ex[i];
function mv(k,i,n){const a=S.plan[k].ex;if(a[i+n])[a[i],a[i+n]]=[a[i+n],a[i]];save();render()}
function addEx(k){S.plan[k].ex.push({id:'e'+Date.now(),n:'تمرين جديد',s:3,r:10,t:'w'});save();render()}
function moveDay(k,to){const a=S.plan[k],b=S.plan[to];S.plan[to]=a;b?S.plan[k]=b:delete S.plan[k];for(const d in S.moves){const v=S.moves[d];if(v==k)S.moves[d]=+to;else if(v!=null&&v==to)S.moves[d]=+k}for(const d in S.logs){const l=S.logs[d];if(l.k==k)l.k=+to;else if(l.k==to)l.k=+k}save();render()}
function settings(){const opts=v=>D.map((n,i)=>`<option value="${i}" ${i==v?'selected':''}>${n}</option>`).join(''),f=(l,v,js,t='text')=>`<label>${l}<input type="${t}" value="${esc(v)}" onchange="${js};save();render()"></label>`;
 return`<h1>الإعدادات</h1><div class="c">${f('اسمك',S.name,'S.name=this.value.trim()||S.name')}${f('اسم الموقع',S.title,'S.title=this.value')}${f('لون التمييز',S.gold,'S.gold=this.value','color')}${f('لون الخلفية (داكن)',S.bg,'S.bg=this.value','color')}<label>بداية الأسبوع<select onchange="S.start=+this.value;save()">${opts(S.start)}</select></label></div>
 ${range(today(),7).map((_,i)=>(S.start+i)%7).map(k=>{const p=S.plan[k];if(!p)return`<div class="r">${D[k]}: راحة <button onclick="S.plan[${k}]={title:'تمرين',ex:[]};save();render()">أضف تمرينًا</button></div>`;return`<div class="c"><h3>${D[k]}</h3>${f('اسم التمرين اليومي',p.title,`S.plan[${k}].title=this.value`)}<label>انقله (أو بدّله) إلى يوم<select onchange="moveDay(${k},this.value)">${opts(k)}</select></label>
 ${p.ex.map((e,i)=>`<div class="c">${f('التمرين',e.n,`ex(${k},${i}).n=this.value`)}<div class="two">${f('الجولات',e.s,`ex(${k},${i}).s=Math.min(20,Math.round(num(this.value))||1)`)}${f(e.t=='m'?'الدقائق':'العدات',e.r,`ex(${k},${i}).r=num(this.value)||1`)}</div><div class="r"><button aria-label="للأعلى" onclick="mv(${k},${i},-1)">↑</button><button aria-label="للأسفل" onclick="mv(${k},${i},1)">↓</button><button onclick="ex(${k},${i}).t=ex(${k},${i}).t=='m'?'w':'m';save();render()">${e.t=='m'?'بالدقائق':'بالأوزان'}</button><button onclick="del(()=>S.plan[${k}].ex.splice(${i},1))">حذف</button></div></div>`).join('')}
 <div class="r"><button onclick="addEx(${k})">+ تمرين</button><button onclick="del(()=>delete S.plan[${k}])">اجعله يوم راحة</button></div></div>`}).join('')}`}
function welcome(){return`<h1>أهلًا بك في صالتك 🏆</h1><div class="c"><h3>عندك ملف بيانات؟</h3><input type="file" accept=".json" aria-label="ملف البيانات" onchange="load(this)"></div><div class="c"><h3>أو ابدأ من جديد</h3><label>اسمك<input id="wn"></label><label>اسم الموقع<input id="wt"></label><div class="r"><button class="p" onclick="start()">ابدأ</button></div></div>`}
function start(){const n=$('#wn').value.trim();if(!n)return toast('اكتب اسمك');S.name=n;S.title=$('#wt').value.trim()||S.title;S.since=today();tab='settings';save();render()}
function render(){const r=document.documentElement.style;r.setProperty('--g',S.gold);r.setProperty('--bg',S.bg);document.title=S.title;const y=scrollY;
 $('#app').innerHTML=!S.name?welcome():({home,body,reports,settings})[tab]();
 $('#nav').innerHTML=S.name?Object.entries({home:'🏋️ اليوم',body:'📸 جسمي',reports:'📊 الملخصات',settings:'⚙️ الإعدادات'}).map(([k,v])=>`<button class="${k==tab?'on':''}" onclick="tab='${k}';render();scrollTo(0,0)">${v}</button>`).join(''):'';$('#nav').hidden=!S.name;if(!S.name)$('#nav').style.display='none';else $('#nav').style.display='';scrollTo(0,y)}
const q=indexedDB.open('gym',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');
q.onsuccess=async()=>{db=q.result;S=await store('readonly')||blank();render();navigator.storage?.persist?.()};
q.onerror=()=>$('#app').textContent='المتصفح يمنع الحفظ. افتح الموقع خارج التصفح الخاص.';
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&!document.activeElement.matches('input'))render()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
