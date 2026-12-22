// Algorithm Lab - logic and animations
'use strict';
const $ = id => document.getElementById(id);
const tabs = [...document.querySelectorAll('.tab')];
const keys = ['insertion','quick','tsp','bellman','knapsack','huffman'];
const defaults = {
  insertion:{'insertion-numbers':'8, 3, 5, 1, 9, 2'}, quick:{'quick-numbers':'10, 7, 8, 9, 1, 5'},
  tsp:{'tsp-matrix':'0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0'},
  bellman:{'bellman-n':'5','bellman-source':'0','bellman-edges':'0 1 6\n0 2 7\n1 2 8\n1 3 5\n1 4 -4\n2 3 -3\n2 4 9\n3 1 -2\n4 0 2\n4 3 7'},
  knapsack:{'knapsack-cap':'8','knapsack-items':'2 3\n3 4\n4 5\n5 8'},
  huffman:{'huffman-text':'برنامه نویسی خیلی جذابه'}
};
const meta = {
  insertion:{name:'مرتب‌سازی درجی',desc:'با جابه‌جایی عناصر بزرگ‌تر، هر عضو را در بخش مرتب‌شده قرار می‌دهد.',best:'O(n)',average:'O(n²)',worst:'O(n²)',space:'O(1)',note:'n = تعداد عناصر. در آرایه از پیش مرتب‌شده زمان خطی است؛ الگوریتم درجا اجرا می‌شود.'},
  quick:{name:'مرتب‌سازی سریع',desc:'حول یک محور تقسیم می‌کند و دو نیمه را بازگشتی مرتب می‌کند.',best:'O(n log n)',average:'O(n log n)',worst:'O(n²)',space:'O(log n)*',note:'n = تعداد عناصر. انتخاب آخرین عنصر به عنوان محور می‌تواند روی ورودی مرتب به بدترین حالت برسد. *فضای پشته در بدترین حالت O(n) است.'},
  tsp:{name:'فروشنده دوره‌گرد',desc:'کوتاه‌ترین دوری را می‌یابد که هر شهر را دقیقاً یک‌بار بازدید و به آغاز برگردد.',best:'O(n!)',average:'O(n!)',worst:'O(n!)',space:'O(n)',note:'روش این پروژه: جستجوی کامل (Brute Force)، با شروع ثابت از A؛ تعداد مسیرهای بررسی‌شده (n−1)! است. پیچیدگی حافظه بدون احتساب ثبت مراحل است.'},
  bellman:{name:'الگوریتم بلمن–فورد',desc:'کوتاه‌ترین مسیر از یک مبدأ به همه رأس‌ها را با امکان وزن منفی پیدا می‌کند.',best:'O(V + E)*',average:'O(VE)',worst:'O(VE)',space:'O(V)',note:'V = تعداد رأس‌ها، E = تعداد یال‌ها. *با توقف زودهنگام، یک گذر روی یال‌ها و مقداردهی اولیه رأس‌ها انجام می‌شود؛ برای بررسی چرخه منفی نیز یک گذر لازم است.'},
  knapsack:{name:'کوله‌پشتی صفر و یک',desc:'ارزش بیشینه مجموعه‌ای از کالاها را بدون رد کردن ظرفیت محاسبه می‌کند.',best:'O(nW)',average:'O(nW)',worst:'O(nW)',space:'O(nW)',note:'n = تعداد کالاها، W = ظرفیت صحیح. این روش برنامه‌نویسی پویا است و نسبت به مقدار عددی W شبه‌چندجمله‌ای محسوب می‌شود.'},
  huffman:{name:'کدگذاری هافمن',desc:'با ادغام کم‌تکرارترین نویسه‌ها، کد پیشوندی کوتاه‌تری برای نویسه‌های پرتکرار می‌سازد.',best:'O(m+k log k)',average:'O(m+k log k)',worst:'O(m+k log k)',space:'O(k)',note:'m = طول متن و k = تعداد نویسه‌های متمایز. زمان شامل شمارش فراوانی و ساخت درخت با صف اولویت است؛ فضا جدا از متن ورودی/خروجی محاسبه شده.'}
};
let active='insertion';
const history = {};
let timer=null;
// Keep full numeric precision and ASCII digits (do not silently round decimal inputs).
function fa(n){ return Number.isFinite(n) ? String(Object.is(n,-0)?0:n) : (n === -Infinity?'−∞':'∞'); }
function esc(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function latinDigits(s){return String(s).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));}
function normalizeDigits(s){return latinDigits(s).replace(/٫/g,'.').replace(/−/g,'-');}
function num(v, name){let s=normalizeDigits(v).trim();if(s===''||!Number.isFinite(Number(s)))throw new Error(name+' باید یک عدد معتبر باشد.');return Number(s);}
function integer(v,name,min,max){let n=num(v,name);if(!Number.isInteger(n)||n<min||n>max)throw new Error(name+' باید عدد صحیح بین '+fa(min)+' و '+fa(max)+' باشد.');return n;}
function tokens(line){return normalizeDigits(line).trim().split(/[\s,،;؛]+/u).filter(Boolean);}
function parseArray(id){const a=tokens($(id).value).map(x=>num(x,'عنصر آرایه'));if(a.length<1||a.length>30)throw new Error('آرایه باید بین 1 تا 30 عدد داشته باشد.');return a;}
function push(steps, desc, info){steps.push({desc,...info});}
function sortResult(steps,a,type){push(steps,'پایان! آرایه به ترتیب صعودی مرتب شده است.',{kind:'bars',array:[...a],active:[]});return {steps,summary:`<div class="small-title">آرایه مرتب‌شده</div><div class="big-result" dir="ltr" style="text-align:right">[${a.map(fa).join(', ')}]</div><div class="sub-result">${fa(a.length)} عنصر · ${type}</div>`};}
function insertion(){const a=parseArray('insertion-numbers'),steps=[];push(steps,'حالت اولیه آرایه؛ در آغاز، عنصر اول به تنهایی مرتب است.',{kind:'bars',array:[...a],active:[0]});let compares=0,shifts=0;
  for(let i=1;i<a.length;i++){const key=a[i];let j=i-1;push(steps,`عنصر ${fa(key)} را به‌عنوان کلید انتخاب می‌کنیم (اندیس ${fa(i)}).`,{kind:'bars',array:[...a],active:[i]});
    while(j>=0){compares++;push(steps,`مقایسه کلید ${fa(key)} با ${fa(a[j])} در اندیس ${fa(j)}.`,{kind:'bars',array:[...a],active:[j,j+1]});if(a[j]<=key)break;a[j+1]=a[j];shifts++;push(steps,`${fa(a[j])} بزرگ‌تر است؛ یک خانه به راست منتقل شد.`,{kind:'bars',array:[...a],active:[j,j+1]});j--;}
    a[j+1]=key;push(steps,`کلید ${fa(key)} در اندیس ${fa(j+1)} قرار گرفت.`,{kind:'bars',array:[...a],active:[j+1]});}
  const out=sortResult(steps,a,'Insertion sort');out.summary+=`<div class="sub-result">تعداد مقایسه: ${fa(compares)} · تعداد انتقال: ${fa(shifts)}</div>`;return out;}
function quick(){const a=parseArray('quick-numbers'),steps=[];let compares=0,swaps=0;push(steps,'آرایه اولیه؛ هر زیرآرایه حول آخرین عنصرش بخش‌بندی می‌شود.',{kind:'bars',array:[...a],active:[]});
 function swap(i,j){if(i!==j){[a[i],a[j]]=[a[j],a[i]];swaps++;}}
 function solve(lo,hi){if(lo>=hi)return;let pivot=a[hi],i=lo-1;push(steps,`بخش‌بندی بازه ${fa(lo)} تا ${fa(hi)} با محور ${fa(pivot)}.`,{kind:'bars',array:[...a],pivot:hi,active:[lo,hi]});
 for(let j=lo;j<hi;j++){compares++;push(steps,`مقایسه ${fa(a[j])} با محور ${fa(pivot)}.`,{kind:'bars',array:[...a],active:[j],pivot:hi});if(a[j]<=pivot){i++;swap(i,j);push(steps,`عنصر کوچک‌تر یا مساوی محور به سمت چپ منتقل شد (اندیس ${fa(i)}).`,{kind:'bars',array:[...a],active:[i,j],pivot:hi});}}
 swap(i+1,hi);let p=i+1;push(steps,`محور ${fa(pivot)} در جای نهایی خود، اندیس ${fa(p)}، قرار گرفت.`,{kind:'bars',array:[...a],active:[p]});solve(lo,p-1);solve(p+1,hi);}
 solve(0,a.length-1);const out=sortResult(steps,a,'Quick sort (Lomuto)');out.summary+=`<div class="sub-result">تعداد مقایسه: ${fa(compares)} · تعداد جابه‌جایی: ${fa(swaps)}</div>`;return out;}
function parseMatrix(){const lines=$('tsp-matrix').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),n=lines.length;if(n<3||n>8)throw new Error('ماتریس باید برای 3 تا 8 شهر باشد.');let m=lines.map((l,i)=>{const a=tokens(l);if(a.length!==n)throw new Error(`سطر ${fa(i+1)} باید دقیقاً ${fa(n)} مقدار داشته باشد.`);return a.map((v,j)=>{if(/^(x|inf|infinity|∞|-)$/i.test(v))return Infinity;let z=num(v,'فاصله');if(z<0)throw new Error('در این بخش، هزینه یال‌ها باید نامنفی باشد.');return z;});});return m;}
const letter=i=>String.fromCharCode(65+i);
function routeText(a){return a.map(letter).join(' → ');}
function tsp(){const m=parseMatrix(),n=m.length,steps=[];let best=Infinity,bestRoute=null,tested=0,valid=0,improvements=0;let total=1;for(let i=2;i<n;i++)total*=i;const sampled=Math.max(1,Math.floor(total/48));
 push(steps,`شروع جستجوی کامل با ${fa(n)} شهر. شهر A ثابت است و ${fa(total)} ترتیب ممکن امتحان می‌شود.`,{kind:'route',n,route:[0],bestRoute:null,cost:0,best:Infinity});
 const perm=Array.from({length:n-1},(_,i)=>i+1);
 function inspect(){let r=[0,...perm,0],cost=0;for(let i=0;i<r.length-1;i++){let w=m[r[i]][r[i+1]];if(!Number.isFinite(w)){cost=Infinity;break;}cost+=w;if(!Number.isFinite(cost))throw new Error('مجموع هزینه مسیر از محدوده عددی قابل محاسبه خارج شد؛ از اعداد کوچک‌تر استفاده کن.');}tested++;if(Number.isFinite(cost))valid++;let improved=cost<best;if(improved){best=cost;bestRoute=[...r];improvements++;}
 if(tested<=30 || tested%sampled===0 || improved || tested===total){push(steps,Number.isFinite(cost)?`مسیر ${routeText(r)} با هزینه ${fa(cost)} بررسی شد${improved?' و بهترین پاسخ فعلی شد.':'.'}`:`مسیر ${routeText(r)} به‌علت وجود یال نامعتبر، قابل پیمایش نیست.`,{kind:'route',n,route:r,bestRoute:bestRoute?[...bestRoute]:null,cost,best,tested});}}
 function permutations(at){if(at===perm.length){inspect();return;}for(let i=at;i<perm.length;i++){[perm[at],perm[i]]=[perm[i],perm[at]];permutations(at+1);[perm[at],perm[i]]=[perm[i],perm[at]];}}
 permutations(0);push(steps,bestRoute?`پایان: از ${fa(tested)} حالت، ${fa(valid)} مسیر معتبر بود. کمترین هزینه ${fa(best)} است.`:`پایان: از ${fa(tested)} حالت هیچ دورِ معتبری پیدا نشد.`,{kind:'route',n,route:bestRoute||[0],bestRoute,cost:best,best,tested});
 const main=bestRoute?`<div class="small-title">بهترین مسیر</div><div class="big-result" dir="ltr" style="text-align:right">${esc(routeText(bestRoute))}</div><div class="sub-result">کمترین هزینه سفر: <strong>${fa(best)}</strong> · مسیرهای بررسی‌شده: ${fa(tested)} · مسیرهای معتبر: ${fa(valid)}</div>`:`<div class="small-title">نتیجه</div><div class="big-result warn-text">هیچ دورِ همیلتونی معتبری وجود ندارد.</div><div class="sub-result">${fa(tested)} حالت بررسی شد.</div>`;
 return {steps,summary:main,warning:!bestRoute,note:tested>steps.length?'برای جلوگیری از شلوغی، تعدادی از مسیرهای میانی نمونه‌برداری شده‌اند؛ همه حالت‌ها واقعاً بررسی شده‌اند.':'تمام مسیرهای بررسی‌شده در مراحل نمایش داده می‌شوند.'};}
function bellman(){const n=integer($('bellman-n').value,'تعداد رأس‌ها',2,12),source=integer($('bellman-source').value,'رأس مبدأ',0,n-1),lines=$('bellman-edges').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length>60)throw new Error('حداکثر 60 یال وارد کن.');
 const edges=lines.map((l,i)=>{const t=tokens(l);if(t.length!==3)throw new Error(`خط ${fa(i+1)} باید دارای سه مقدار «مبدأ مقصد وزن» باشد.`);return {u:integer(t[0],'مبدأ یال',0,n-1),v:integer(t[1],'مقصد یال',0,n-1),w:num(t[2],'وزن یال')};});
 let d=Array(n).fill(Infinity),prev=Array(n).fill(null),steps=[],updates=0;d[source]=0;const log=(desc,edge=null,affected=[])=>push(steps,desc,{kind:'dist',d:[...d],prev:[...prev],edge,n,source,affected:[...affected]});log(`آغاز: فاصله مبدأ ${fa(source)} صفر و فاصله بقیه رأس‌ها بی‌نهایت است.`);
 for(let i=1;i<n;i++){let changed=false;for(const e of edges){if(Number.isFinite(d[e.u])&&!Number.isFinite(d[e.u]+e.w))throw new Error('مجموع وزن مسیر از محدوده عددی قابل محاسبه خارج شد؛ از اعداد کوچک‌تر استفاده کن.');if(Number.isFinite(d[e.u])&&d[e.u]+e.w<d[e.v]){let old=d[e.v];d[e.v]=d[e.u]+e.w;prev[e.v]=e.u;changed=true;updates++;log(`تکرار ${fa(i)}: یال ${fa(e.u)} → ${fa(e.v)} با وزن ${fa(e.w)} باعث کاهش فاصله از ${fa(old)} به ${fa(d[e.v])} شد.`,e);}else{log(`تکرار ${fa(i)}: یال ${fa(e.u)} → ${fa(e.v)} تغییری در فاصله ایجاد نکرد.`,e);}}log(`پایان تکرار ${fa(i)}: ${changed?'فاصله‌ها به‌روزرسانی شدند.':'هیچ فاصله‌ای تغییر نکرد.'}`);if(!changed){log('توقف زودهنگام: دیگر هیچ فاصله‌ای تغییر نمی‌کند.');break;}}
 const seeds=new Set();for(const e of edges){if(Number.isFinite(d[e.u])&&d[e.u]+e.w<d[e.v])seeds.add(e.v);}const affected=new Set(seeds);if(seeds.size){let queue=[...seeds];for(let q=0;q<queue.length;q++){for(const e of edges){if(e.u===queue[q]&&!affected.has(e.v)){affected.add(e.v);queue.push(e.v);}}}}
 log(affected.size?`هشدار: یک چرخه با وزن منفی از مبدأ قابل دستیابی است. فاصله رأس‌های ${[...affected].map(fa).join('، ')} تعریف‌شده نیست.`:'بررسی نهایی یال‌ها: هیچ چرخه منفی قابل دستیابی پیدا نشد.',null,[...affected]);
 let linesOut=d.map((x,i)=>`<span class="chip" style="direction:rtl">${fa(i)}: <b>${affected.has(i)?'−∞':fa(x)}</b></span>`).join('');let paths=[];
 if(!affected.size){for(let v=0;v<n;v++){if(!Number.isFinite(d[v]))continue;let cur=v,seq=[],seen=new Set();while(cur!==null&&!seen.has(cur)){seen.add(cur);seq.push(cur);cur=prev[cur];}if(seq.at(-1)===source)paths.push(`${fa(v)}: ${seq.reverse().map(fa).join(' → ')}`);}}
 let summary=`<div class="small-title">فاصله‌های نهایی از مبدأ ${fa(source)}</div><div class="chips">${linesOut}</div><div class="sub-result">${affected.size?'<span class="warn-text">چرخه منفی قابل دستیابی شناسایی شد؛ −∞ یعنی کوتاه‌ترین فاصله محدود و تعریف‌شده وجود ندارد.</span>':'همه فاصله‌های قابل دستیابی معتبرند.'} · ${fa(updates)} به‌روزرسانی</div>`;
 if(paths.length)summary+=`<div class="sub-result">مسیرها (از مبدأ به مقصد): ${esc(paths.join(' | '))}</div>`;
 return {steps,summary,warning:affected.size>0};}
function knapsack(){const W=integer($('knapsack-cap').value,'ظرفیت',0,40),lines=$('knapsack-items').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length<1||lines.length>12)throw new Error('بین 1 تا 12 کالا وارد کن.');const items=lines.map((l,i)=>{let t=tokens(l);if(t.length!==2)throw new Error(`خط ${fa(i+1)} باید دو مقدار «وزن ارزش» داشته باشد.`);return {w:integer(t[0],'وزن کالا',0,40),v:integer(t[1],'ارزش کالا',0,1000000)};});
 const n=items.length,dp=Array.from({length:n+1},(_,i)=>Array.from({length:W+1},()=>i===0?0:null)),steps=[];
 const log=(desc,row,col)=>push(steps,desc,{kind:'dp',dp:dp.map(r=>[...r]),row,col,W,n,items});log('سطر صفر برای حالتی است که هیچ کالایی نداریم؛ ارزش همه ظرفیت‌ها صفر است.',-1,-1);
 for(let i=1;i<=n;i++){let {w,v}=items[i-1];for(let cap=0;cap<=W;cap++){let without=dp[i-1][cap];if(w<=cap){let withIt=dp[i-1][cap-w]+v;dp[i][cap]=Math.max(without,withIt);log(`کالای ${fa(i)} (وزن ${fa(w)}، ارزش ${fa(v)})، ظرفیت ${fa(cap)}: بیشینه بین نگرفتن (${fa(without)}) و گرفتن (${fa(withIt)}) برابر ${fa(dp[i][cap])} شد.`,i,cap);}else{dp[i][cap]=without;log(`کالای ${fa(i)} در ظرفیت ${fa(cap)} جا نمی‌شود؛ ارزش سطر قبلی (${fa(without)}) کپی شد.`,i,cap);}}}
 let cap=W,chosen=[];for(let i=n;i>=1;i--){if(dp[i][cap]!==dp[i-1][cap]){chosen.push(i);cap-=items[i-1].w;}}chosen.reverse();const totalW=chosen.reduce((s,i)=>s+items[i-1].w,0);
 log(`پایان: بیشترین ارزش ${fa(dp[n][W])} است و کالاهای انتخابی: ${chosen.length?chosen.map(fa).join('، '):'هیچ‌کدام'}.`,n,W);
 let summary=`<div class="small-title">بیشترین ارزش قابل دستیابی</div><div class="big-result">${fa(dp[n][W])}</div><div class="sub-result">کالاهای انتخاب‌شده: ${chosen.length?chosen.map(i=>'کالای '+fa(i)).join('، '):'هیچ‌کدام'} · وزن کل: ${fa(totalW)} از ${fa(W)}</div>`;
 return {steps,summary};}
function charName(c){return c===' '?'␠ (فاصله)':c==='\n'?'↵ (خط جدید)':c==='\t'?'⇥ (تب)':c;}
function huffman(){const text=latinDigits($('huffman-text').value),chars=Array.from(text);if(!chars.length||chars.length>160)throw new Error('متن باید بین 1 تا 160 نویسه داشته باشد.');const freq=new Map();for(const c of chars)freq.set(c,(freq.get(c)||0)+1);if(freq.size>25)throw new Error('متن می‌تواند حداکثر 25 نویسه متفاوت داشته باشد.');
 let seq=0;
 class MinHeap {
   constructor(){this.a=[];}
   less(a,b){return a.f<b.f||(a.f===b.f&&a.id<b.id);}
   push(x){let a=this.a,i=a.length;a.push(x);while(i>0){let p=(i-1)>>1;if(!this.less(a[i],a[p]))break;[a[i],a[p]]=[a[p],a[i]];i=p;}}
   pop(){let a=this.a,res=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;while(true){let l=2*i+1,r=l+1,m=i;if(l<a.length&&this.less(a[l],a[m]))m=l;if(r<a.length&&this.less(a[r],a[m]))m=r;if(m===i)break;[a[i],a[m]]=[a[m],a[i]];i=m;}}return res;}
   get length(){return this.a.length;}
 }
 let heap=new MinHeap(),steps=[];
 for(const [char,f] of freq)heap.push({char,f,id:seq++,left:null,right:null});
 const snap=()=>[...heap.a].sort((a,b)=>a.f-b.f||a.id-b.id).map(x=>({label:x.char===null?'گره ترکیبی':charName(x.char),freq:x.f,id:x.id}));
 push(steps,`فراوانی ${fa(freq.size)} نویسه متفاوت محاسبه شد. گره‌ها بر اساس کمترین فراوانی مرتب شدند.`,{kind:'huff',queue:snap(),merging:[],phase:'build'});
 while(heap.length>1){let l=heap.pop(),r=heap.pop();push(steps,`دو گره با کمترین فراوانی انتخاب شدند: ${charName(l.char??'●')} (${fa(l.f)}) و ${charName(r.char??'●')} (${fa(r.f)}).`,{kind:'huff',queue:snap(),merging:[{label:l.char===null?'گره ترکیبی':charName(l.char),freq:l.f},{label:r.char===null?'گره ترکیبی':charName(r.char),freq:r.f}],phase:'build'});let parent={char:null,f:l.f+r.f,id:seq++,left:l,right:r};heap.push(parent);push(steps,`گره جدید با وزن ${fa(parent.f)} ساخته و به صف برگردانده شد.`,{kind:'huff',queue:snap(),merging:[],phase:'build'});}
 let codes=new Map();function visit(node,prefix){if(node.char!==null){codes.set(node.char,prefix||'0');return;}visit(node.left,prefix+'0');visit(node.right,prefix+'1');}visit(heap.a[0],'');let bits=chars.map(c=>codes.get(c)).join('');let fixedBits=chars.length*Math.max(1,Math.ceil(Math.log2(freq.size)));let records=[...freq].map(([char,f])=>({char,f,code:codes.get(char)})).sort((a,b)=>b.f-a.f||a.char.localeCompare(b.char,'fa'));
 push(steps,'درخت هافمن کامل شد: شاخهٔ چپ 0 و شاخهٔ راست 1 است؛ کد همه نویسه‌ها ساخته شد.',{kind:'huff',queue:snap(),merging:[],phase:'final',records,bits,tree:heap.a[0]});
 const summary=`<div class="small-title">خروجی فشرده‌سازی هافمن</div><div class="big-result">${fa(bits.length)} بیت</div><div class="sub-result">${fa(chars.length)} نویسه · ${fa(freq.size)} نویسه متفاوت · کد با طول ثابت برای همین الفبا: ${fa(fixedBits)} بیت · صرفه‌جویی نسبت به آن: ${fa(fixedBits-bits.length)} بیت</div>`;
 return {steps,summary};}
const runners={insertion,quick,tsp,bellman,knapsack,huffman};
function setTab(key){pause();active=key;tabs.forEach(t=>{const on=t.dataset.algo===key;t.classList.toggle('active',on);t.setAttribute('aria-pressed',String(on));});keys.forEach(k=>$('input-'+k).classList.toggle('hidden',k!==key));$('algoName').textContent=meta[key].name;$('algoDesc').textContent=meta[key].desc;
 const m=meta[key];$('metrics').innerHTML=[['بهترین حالت',m.best],['میانگین',m.average],['بدترین حالت',m.worst],['حافظه کمکی',m.space]].map(([label,val])=>`<div class="metric"><span class="label">${label}</span><strong>${esc(val)}</strong></div>`).join('');$('complexityNote').textContent=m.note;hideError();renderExecution();}
function hideError(){$('errorBox').classList.remove('visible');$('errorBox').textContent='';}
function run(){pause();hideError();delete history[active];try{const result=runners[active]();if(!result.steps.length)throw new Error('هیچ مرحله‌ای ساخته نشد.');history[active]={...result,index:0};renderExecution();}catch(e){renderExecution();$('errorBox').textContent=e.message||'خطا در اجرای الگوریتم';$('errorBox').classList.add('visible');}}
function renderExecution(){const ex=history[active];$('downloadBtn').disabled=!ex;$('placeholder').classList.toggle('hidden',!!ex);$('execution').classList.toggle('hidden',!ex);$('status').querySelector('.status-text').textContent=ex?(ex.warning?'پایان با هشدار':'اجرای موفق'):'آماده اجرا';$('status').className='pill'+(ex?(ex.warning?' warn':' done'):'');if(!ex)return;
 $('result').innerHTML=`<div class="summary-main">${ex.summary}</div>`;$('stepSlider').max=String(ex.steps.length-1);$('traceFootnote').textContent=ex.note||'مراحل با ورودی زمان اجرا ثبت شده‌اند؛ فضای لازم برای نگهداری این مراحل جدا از پیچیدگی خود الگوریتم است.';renderStep();}
function renderStep(){const ex=history[active];if(!ex)return;const i=ex.index,step=ex.steps[i];$('stepSlider').value=String(i);$('stepCount').textContent=`${fa(i+1)} / ${fa(ex.steps.length)}`;$('stepDescription').textContent=step.desc;$('visualization').innerHTML=visual(step);
 $('firstBtn').disabled=i===0;$('prevBtn').disabled=i===0;$('nextBtn').disabled=i===ex.steps.length-1;$('playBtn').textContent=timer?'Ⅱ':'▶';$('playBtn').title=timer?'توقف':'پخش خودکار';$('playBtn').setAttribute('aria-label',timer?'توقف پخش':'پخش خودکار');}
function visual(step){switch(step.kind){case'bars':return visualBars(step);case'route':return visualRoute(step);case'dist':return visualDist(step);case'dp':return visualDp(step);case'huff':return visualHuff(step);default:return '';}}
function visualBars(st){const a=st.array,max=Math.max(1,...a.map(v=>Math.abs(v)));return `<div class="viz-hint">ستون‌های هلویی: عنصرهای فعال ${st.pivot!==undefined?' · ستون بنفش تیره: محور':''}${a.some(v=>v<0)?' · ارتفاع ستون‌ها بر اساس قدرمطلق اعداد است':''}</div><div class="bars">${a.map((v,i)=>`<div class="bar-col ${st.pivot===i?'pivot':st.active?.includes(i)?'hot':''}"><span class="bar-value">${esc(fa(v))}</span><div class="bar-body" style="height:${Math.round(20+135*Math.abs(v)/max)}px"></div><span class="bar-index">${fa(i)}</span></div>`).join('')}</div>`;}
function visualRoute(st){const n=st.n,route=st.route||st.bestRoute||[0],R=112,cx=300,cy=150;let points=Array.from({length:n},(_,i)=>{let th=-Math.PI/2+2*Math.PI*i/n;return {x:cx+R*Math.cos(th),y:cy+R*Math.sin(th)};});
 const edgeSvg=(seq,color,offset)=>seq?seq.slice(1).map((v,i)=>{let u=seq[i],p=points[u],q=points[v];return `<line x1="${p.x+offset}" y1="${p.y+offset}" x2="${q.x+offset}" y2="${q.y+offset}" stroke="${color}" stroke-width="${color==='#d95d78'?4:2}" opacity=".8" stroke-linecap="round"/>`;}).join(''):'';
 let svg=`<svg viewBox="0 0 600 310" role="img" aria-label="نمایش مسیر شهرها">${edgeSvg(st.bestRoute,'#e0ad7b',0)}${edgeSvg(route,'#d95d78',0)}${points.map((p,i)=>`<circle cx="${p.x}" cy="${p.y}" r="19" fill="${i===0?'#8e1637':'#65233e'}" stroke="${i===0?'#efc7a8':'#cf8ba0'}" stroke-width="2"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle" fill="#fff" font-size="15" font-family="Modam, sans-serif">${letter(i)}</text>`).join('')}</svg>`;
 return `<p class="viz-hint">خط صورتی: مسیر در حال بررسی · خط طلایی: بهترین مسیر تا این مرحله</p><div class="route-board">${svg}</div><div class="mini-flow"><span>مسیر فعلی:</span><b dir="ltr">${esc(routeText(route))}</b></div><div class="chips"><span class="chip">هزینه فعلی: ${fa(st.cost??0)}</span><span class="chip gold">بهترین هزینه: ${fa(st.best??Infinity)}</span>${st.tested!==undefined?`<span class="chip">مسیرهای بررسی‌شده: ${fa(st.tested)}</span>`:''}</div>`;}
function visualDist(st){const th=Array.from({length:st.n},(_,i)=>`<th>${fa(i)}</th>`).join('');const dist=st.d.map((v,i)=>`<td class="${st.edge?.v===i?'active':''}">${st.affected.includes(i)?'−∞':fa(v)}</td>`).join('');const prev=st.prev.map(p=>`<td>${p===null?'—':fa(p)}</td>`).join('');return `<p class="viz-hint">فاصله‌های فعلی از رأس ${fa(st.source)} و رأس قبلی هر مسیر</p>${st.edge?`<div class="chips"><span class="chip chosen">یال: ${fa(st.edge.u)} → ${fa(st.edge.v)} · وزن ${fa(st.edge.w)}</span></div>`:''}<div class="scroll-table"><table class="data-table"><thead><tr><th>رأس</th>${th}</tr></thead><tbody><tr><th>فاصله</th>${dist}</tr><tr><th>قبلی</th>${prev}</tr></tbody></table></div>`;}
function visualDp(st){return `<p class="viz-hint">هر خانه dp[i][w] بیشترین ارزش با استفاده از ${fa(st.row<0?0:st.row)} کالای نخست و ظرفیت w را نشان می‌دهد. خانه سبز در حال محاسبه است.</p><div class="scroll-table"><table class="data-table"><thead><tr><th>i / W</th>${Array.from({length:st.W+1},(_,j)=>`<th>${fa(j)}</th>`).join('')}</tr></thead><tbody>${st.dp.map((row,i)=>`<tr><th>${fa(i)}</th>${row.map((v,j)=>`<td class="${i===st.row&&j===st.col?'active':i===st.row-1&&j===st.col?'current-source':''}">${v===null?'·':fa(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="hint-out">کالاها: ${st.items.map((it,i)=>`${fa(i+1)} (وزن ${fa(it.w)}، ارزش ${fa(it.v)})`).join(' · ')}</p>`;}
function treeSVG(root){
 let nodes=[],edges=[],leaves=0,maxDepth=0;
 function build(node,depth){maxDepth=Math.max(maxDepth,depth);let x;
   if(node.char!==null){x=35+leaves*62;leaves++;}
   else{let left=build(node.left,depth+1),right=build(node.right,depth+1);x=(left+right)/2;
     edges.push({x1:x,y1:36+depth*64,x2:left,y2:36+(depth+1)*64,bit:'0'});
     edges.push({x1:x,y1:36+depth*64,x2:right,y2:36+(depth+1)*64,bit:'1'});}
   nodes.push({x,y:36+depth*64,f:node.f,c:node.char});return x;
 }
 build(root,0);let width=Math.max(460,leaves*62+45),height=90+maxDepth*64;
 const edgeHtml=edges.map(e=>{const mx=(e.x1+e.x2)/2,my=(e.y1+e.y2)/2;const dx=e.x2-e.x1,dy=e.y2-e.y1;const len=Math.hypot(dx,dy)||1;const nx=-dy/len,ny=dx/len;const side=e.bit==='0'?1:-1;const lx=mx+nx*18*side,ly=my+ny*18*side;return `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="#bd91a0" stroke-width="2"/><rect x="${lx-9}" y="${ly-10}" width="18" height="18" rx="9" fill="#fff8f1" stroke="#ead3d5" stroke-width="1" opacity="0.96"/><text x="${lx}" y="${ly+4}" font-size="12" fill="#ac3057" font-weight="700" text-anchor="middle">${e.bit}</text>`;}).join('');
 const nodeHtml=nodes.map(n=>`<circle cx="${n.x}" cy="${n.y}" r="19" fill="${n.c===null?'#7d2743':'#a23c55'}" stroke="${n.c===null?'#dc9caa':'#f0c4c6'}" stroke-width="1.5"/><text x="${n.x}" y="${n.y+4}" text-anchor="middle" font-size="13" font-family="Modam, sans-serif" fill="#fff">${esc(n.c===null?fa(n.f):(n.c===' '?'␠':n.c==='\n'?'↵':n.c==='\t'?'⇥':n.c))}</text>`).join('');
 return `<div style="overflow-x:auto"><svg viewBox="0 0 ${width} ${height}" style="min-width:${width}px;max-width:none;width:100%;height:auto" role="img" aria-label="درخت هافمن، یال‌های صفر و یک">${edgeHtml}${nodeHtml}</svg></div>`;
}
function visualHuff(st){let html='<p class="viz-hint">صف اولویت: گره‌ها از کمترین به بیشترین فراوانی مرتب شده‌اند.</p>';
 if(st.merging?.length){html+='<div class="small-title">دو گره انتخابی برای ادغام</div><div class="chips">'+st.merging.map(x=>`<span class="chip chosen">${esc(x.label)}: ${fa(x.freq)}</span>`).join('')+'</div>';}
 html+='<div class="small-title">گره‌های باقی‌مانده در صف</div><div class="chips">'+st.queue.map(x=>`<span class="chip">${esc(x.label)}: ${fa(x.freq)}</span>`).join('')+'</div>';
 if(st.phase==='final'){html+='<div class="section-rule"></div><div class="small-title">درخت نهایی هافمن</div>'+treeSVG(st.tree)+'<div class="section-rule"></div><div class="small-title">جدول کدهای نهایی (0 = چپ، 1 = راست)</div><div class="scroll-table"><table class="code-table"><thead><tr><th>نویسه</th><th>فراوانی</th><th>کد هافمن</th></tr></thead><tbody>'+st.records.map(x=>`<tr><td>${esc(charName(x.char))}</td><td>${fa(x.f)}</td><td><code>${esc(x.code)}</code></td></tr>`).join('')+'</tbody></table></div><p class="small-title" style="margin-top:16px">رشته بیتی حاصل (تا 260 بیت اول)</p><div class="encoded">'+esc(st.bits.slice(0,260))+(st.bits.length>260?'…':'')+'</div>';}
 return html;}
function move(index){pause();const ex=history[active];if(!ex)return;ex.index=Math.max(0,Math.min(ex.steps.length-1,index));renderStep();}
function pause(){if(timer!==null){clearInterval(timer);timer=null;}if(history[active])$('playBtn').textContent='▶';}
function togglePlay(){const ex=history[active];if(!ex)return;if(timer){pause();renderStep();return;}if(ex.index>=ex.steps.length-1)ex.index=0;timer=setInterval(()=>{if(ex.index>=ex.steps.length-1){pause();renderStep();return;}ex.index++;renderStep();},Number($('speedSelect').value));renderStep();}
function resetExample(){pause();for(const [id,value] of Object.entries(defaults[active]))$(id).value=value;delete history[active];hideError();renderExecution();}
function downloadTrace(){const ex=history[active];if(!ex)return;const lines=[meta[active].name,'تحلیل پیچیدگی:',`بهترین: ${meta[active].best} | میانگین: ${meta[active].average} | بدترین: ${meta[active].worst} | فضا: ${meta[active].space}`,meta[active].note,'','مراحل:'];ex.steps.forEach((s,i)=>lines.push(`${i+1}. ${s.desc}`));const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='algorithm-'+active+'-steps.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
for(const tab of tabs)tab.addEventListener('click',()=>setTab(tab.dataset.algo));$('runBtn').addEventListener('click',run);$('exampleBtn').addEventListener('click',resetExample);$('downloadBtn').addEventListener('click',downloadTrace);$('firstBtn').addEventListener('click',()=>move(0));$('prevBtn').addEventListener('click',()=>move(history[active].index-1));$('nextBtn').addEventListener('click',()=>move(history[active].index+1));$('lastBtn').addEventListener('click',()=>move(history[active].steps.length-1));$('playBtn').addEventListener('click',togglePlay);$('stepSlider').addEventListener('input',e=>move(Number(e.target.value)));
$('speedSelect').addEventListener('change',()=>{if(timer){pause();togglePlay();}});
$('copyResultBtn').addEventListener('click',async()=>{
  const ex=history[active];if(!ex)return;
  const txt=$('result').innerText||$('result').textContent;
  let copied=false;
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(txt);copied=true;}}
  catch{/* Local files and some browsers require the fallback below. */}
  if(!copied){const t=document.createElement('textarea');t.value=txt;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();try{copied=document.execCommand('copy');}catch{}t.remove();}
  $('copyResultBtn').textContent=copied?'✓ کپی شد':'کپی نشد؛ دوباره امتحان کن';
  setTimeout(()=>$('copyResultBtn').textContent='⧉ کپی نتیجه',1800);
});
// Display ASCII digits in every editable field, including pasted numerals.
document.querySelectorAll('input, textarea').forEach(el=>{
  el.addEventListener('input',()=>{
    if(el.closest('.input-panel')){
      const algo=el.closest('.input-panel').id.slice('input-'.length);
      if(algo===active)hideError();
      if(history[algo]){
        pause();
        delete history[algo];
        if(algo===active){hideError();renderExecution();}
      }
    }
    const converted=latinDigits(el.value);
    if(converted===el.value)return;
    const isText=el.tagName==='TEXTAREA'||['text','search'].includes(el.type);
    const start=isText?el.selectionStart:null;
    const end=isText?el.selectionEnd:null;
    el.value=converted;
    if(start!==null&&end!==null)el.setSelectionRange(start,end);
  });
});
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,button')||e.ctrlKey||e.altKey||e.metaKey||!history[active])return;if(e.key==='ArrowRight'){e.preventDefault();move(history[active].index-1);}else if(e.key==='ArrowLeft'){e.preventDefault();move(history[active].index+1);}});
setTab(active);
