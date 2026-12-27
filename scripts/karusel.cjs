// Карусель Old Money 1080x1440: node scripts/karusel.cjs план.json папка-выхода [номера слайдов через запятую]
// План: {year, nick, slides:[{photo, scale, w (ширина текста), light, contrast, sat, focus, zoom, top, ink, caps, head, big, text, cards:[{src,x,y,w,r,frame,h}]}]}. Личные фото и планы в git не класть.
// text - мелкий текст; big - крупная фраза, *слово* - рукописное; top - текст сверху; ink - тёмный текст на светлом фото.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const [,,plan,out]=process.argv,P=JSON.parse(fs.readFileSync(plan)),D=path.dirname(plan),T=fs.mkdtempSync('/tmp/kar-');fs.mkdirSync(out,{recursive:true});
const b64=f=>`data:image/${f.endsWith('png')?'png':'jpeg'};base64,`+fs.readFileSync(f).toString('base64');
const f=(n,file,w,st)=>['cyrillic','latin'].map(s=>`@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${fs.readFileSync('public/fonts/'+file.replace('*',s)).toString('base64')});font-weight:${w};font-style:${st};unicode-range:${s=='cyrillic'?'U+0400-04FF,U+2116':'U+0000-00FF,U+2000-206F'}}`).join('');
const css=f('C','cormorant-*-500-normal.woff2',500,'normal')+f('G','great-vibes-*-400-normal.woff2',400,'normal')+f('J','jost-*-500-normal.woff2',500,'normal')+`
*{margin:0;box-sizing:border-box}body{width:1080px;height:1440px;position:relative;overflow:hidden;color:#FBF3E6;text-shadow:0 2px 22px rgba(20,12,6,.55)}
body.ink{color:#40372F;text-shadow:0 0 24px rgba(255,255,255,.45)}.bg,.sh{position:absolute;inset:0;width:1080px;height:1440px}
.s{position:absolute;top:76px;font:500 24px/1 J;letter-spacing:.16em;text-transform:uppercase}
.t{position:absolute;left:76px;width:928px}.bot .t{bottom:128px}.top .t{top:168px}
.h{font:400 156px/1 G;margin:0 0 34px -10px;white-space:nowrap}.j{font:500 calc(36px*var(--k,1))/1.44 J;text-wrap:pretty}
.b{font:500 calc(66px*var(--k,1))/1.16 C;text-wrap:balance}.b i{font:400 calc(122px*var(--k,1))/1.06 G;display:block;margin:10px 0 0 -6px}
.cov{text-align:center}.cov .c{font:500 122px/1 C;letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}.cov .h{font-size:176px;margin:-30px 0 40px}.cov .j{font-size:38px;width:800px;margin:0 auto}
.sub{position:absolute;left:120px;right:120px;bottom:124px;text-align:center;font-size:38px}
.ln{position:absolute;left:72px;right:72px;bottom:68px;height:1.5px;background:currentColor;opacity:.8}.ln:after{content:'';position:absolute;right:0;top:-5px;width:10px;height:10px;border:solid currentColor;border-width:1.5px 1.5px 0 0;transform:rotate(45deg)}
.card{position:absolute}.fr{padding:13px;background:#f3ede2;box-shadow:0 14px 34px rgba(10,6,3,.5),0 2px 5px rgba(10,6,3,.4)}.fr img{display:block;width:100%}`;
const nb=t=>t.replace(/[а-яё]+-(?:то|нибудь)/gi,'<span style="white-space:nowrap">$&</span>').replace(/(^|[\s(«])([а-яё]{1,3}) (?=\S)/gi,'$1$2\u00a0').replace(/ - /g,'\u00a0- ');
const py=i=>{const s=P.slides[i],o=`${T}/${i}.jpg`,a=['scripts/old-money-photo.py',path.join(D,s.photo),o];for(const k of['light','contrast','sat','focus','zoom'])if(s[k]!=null)a.push(`--${k}=${s[k]}`);const r=execFileSync('.venv/bin/python',a).toString();if(r)console.log(i+1,r.trim());return o};
(async()=>{const only=(process.argv[4]||'').split(',').filter(Boolean).map(Number),b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1440}});let bad=0;
for(let i=0;i<P.slides.length;i++){if(only.length&&!only.includes(i+1))continue;const s=P.slides[i],im=b64(py(i)),last=i==P.slides.length-1;
 const body=s.caps?`<div class="t cov"><div class=c>${s.caps}</div><div class=h>${s.head}</div></div>${s.text?`<div class="sub j">${nb(s.text)}</div>`:''}`:`<div class=t style="--k:${s.scale||1};${s.w?`width:${s.w}px`:''}">${s.head?`<div class=h>${s.head}</div>`:''}${s.big?`<div class=b>${nb(s.big).replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/\n/g,'<br>')}</div>`:''}${s.text?`<div class=j>${nb(s.text)}</div>`:''}</div>`;
 const cards=(s.cards||[]).map(c=>`<div class="card ${c.frame?'fr':''}" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;transform:rotate(${c.r}deg);${c.frame?'':'filter:drop-shadow(0 8px 9px rgba(10,6,3,.5))'}"><img style="width:100%;${c.h?`height:${c.h}px`:''}" src="${b64(path.join(D,c.src))}"></div>`).join('');
 await p.setContent(`<meta charset=utf8><style>${css}</style><body class="${s.top?'top':'bot'} ${s.ink?'ink':''}"><img class=bg src="${im}"><div class=sh></div>${cards}<div class=s style="left:72px">${P.year}</div><div class=s style="right:72px">${i?i+1:P.nick}</div>${body}${last?'':'<div class=ln></div>'}`);
 await p.evaluate(()=>document.fonts.ready);
 const r=await p.evaluate(()=>{for(const h of document.querySelectorAll('.h')){const r=document.createRange();r.selectNodeContents(h);const w=r.getBoundingClientRect().width;if(w>920)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*920/w+'px'}const t=document.querySelector('.t').getBoundingClientRect(),top=document.body.classList.contains('top'),ink=document.body.classList.contains('ink'),g=(d,h,m)=>`linear-gradient(${d}deg,rgba(16,10,6,${m}),rgba(16,10,6,${m*.72}) ${h*.62}px,transparent ${h}px)`;
  document.querySelector('.sh').style.background=ink?'linear-gradient(180deg,rgba(248,242,233,.5),transparent 640px)':top?(t.width<900?`radial-gradient(ellipse 640px 420px at 280px ${(t.top+t.bottom)/2}px,rgba(16,10,6,.55),rgba(16,10,6,.4) 50%,transparent)`+','+g(180,190,.35):g(180,t.bottom+190,.66))+','+g(0,document.querySelector('.sub')?460:210,document.querySelector('.sub')?.75:.5):g(0,1440-t.top+170,.82)+','+g(180,190,.4);
  const w=[...document.querySelectorAll('.h,.b i,.c,.j')].map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()});
  return{top:Math.round(t.top),bottom:Math.round(t.bottom),l:Math.round(Math.min(...w.map(x=>x.left))),r:Math.round(Math.max(...w.map(x=>x.right)))}});
 const ok=r.l>=50&&r.r<=1030;bad+=!ok;console.log(i+1,JSON.stringify(r),ok?'':'НЕ ВЛЕЗЛО');
 await p.screenshot({path:`${out}/${String(i+1).padStart(2,'0')}.png`})}
await b.close();process.exit(bad?1:0)})();
