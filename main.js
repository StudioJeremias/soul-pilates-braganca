/* WhatsApp do estúdio, só números com 55. Se ficar vazio, os botões levam ao Instagram. */
const ZAP="5511974458676",INSTA="https://www.instagram.com/pilates.soul.braganca/";
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],raiz=document.documentElement,calmo=matchMedia("(prefers-reduced-motion:reduce)").matches;
const liga=(a,t)=>{a.href=ZAP?`https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`:INSTA;a.target="_blank";a.rel="noopener"};
$$("[data-zap]").forEach(a=>liga(a,a.dataset.zap));

/* A figura: o corpo é uma fita com ângulo em cada ponto. Misturar os ângulos com os de outra curva faz a fita enrolar e desenrolar. */
const F=FITA,N=F.th.length,DEITADA=F.th.map(()=>Math.PI),ERGUIDA=F.th.map((_,i)=>{const s=i/(N-1);return(105+80*Math.pow(s,.65))*Math.PI/180});
/* Fora da pose da logo, a fita ganha curva e largura uniformes, para dobrar sem quina */
const media=(v,r)=>v.map((_,i)=>{let s=0,n=0;for(let j=-r;j<=r;j++){const k=i+j;s+=k<0?2*v[0]-v[Math.min(N-1,-k)]:k>N-1?2*v[N-1]-v[2*N-2-k]:v[k];n++}return s/n});
const LISO=media(media(F.th,16),16),PASSO=F.len.reduce((a,b)=>a+b)/(N-1),MEIA=media(media(F.f.map((q,i)=>Math.hypot(q[0]-F.d[i][0],q[1]-F.d[i][1])/2),16),16).map((w,i)=>w*Math.min(1,Math.sqrt((N-1-i)/26)));
function pose(svg,alvo,t){const z=Math.min(1,t*2.2),b=z*z*(3-2*z);desenha(svg,F.th.map((v,i)=>{const e=v+(LISO[i]-v)*b;return e+(alvo[i]-e)*t}),b,1)}
function desenha(svg,ang,b,esc){
  const c=svg.querySelector(".corpo"),h=svg.querySelector(".cab");
  if(b<1e-6){c.setAttribute("d",F.exato);h.setAttribute("cx",380.37);h.setAttribute("cy",191.4);h.setAttribute("r",F.r);return}
  let x=F.m0[0],y=F.m0[1];const A=[],B=[],G=[],mix=(a,c)=>a+(c-a)*b;let cab;
  for(let i=0;i<N;i++){const a=ang[i],g=Math.min(1,i/8),w=MEIA[i],u=(q,l)=>[mix(q[0],q[0]*(1-g)),mix(q[1],q[1]*(1-g)+l*w*g)],k=Math.cos(a),s=Math.sin(a),p=q=>[x+q[0]*k-q[1]*s,y+q[0]*s+q[1]*k];
    A.push(p(u(F.f[i],Math.sign(F.f[0][1]))));B.push(p(u(F.d[i],Math.sign(F.d[0][1]))));if(!i){F.g.forEach(q=>G.push(p(q)));cab=p(F.h)}
    if(i<N-1){const l=mix(F.len[i],PASSO);x+=k*l;y+=s*l}}
  const P=A.concat(B.reverse(),G);let x0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  const dx=360.25-esc*(x0+x1)/2,dy=357-esc*y1;
  const v=p=>(p[0]*esc+dx).toFixed(2)+" "+(p[1]*esc+dy).toFixed(2),lado=Q=>{let d=v(Q[0]);for(let i=1;i<Q.length-1;i++)d+="Q"+v(Q[i])+" "+v(i<Q.length-2?[(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2]:Q[i+1]);return d};
  c.setAttribute("d","M"+lado(A)+"L"+lado(B)+"L"+G.map(v).join("L")+"Z");h.setAttribute("cx",cab[0]*esc+dx);h.setAttribute("cy",cab[1]*esc+dy);h.setAttribute("r",F.r*esc);
}
const suave=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,onda=t=>(1-Math.cos(Math.PI*t))/2;

/* Abertura: a fita deitada enrola até virar a figura, e as letras são escritas */
const LS=$("#logo svg");let pronto=false,toque=-1e9,vista=true;
const fim=()=>{raiz.classList.add("vai","frases","pronta");pronto=performance.now();pose(LS,DEITADA,0)};
if(calmo)fim();else{const plano=innerWidth<700?.8:1;pose(LS,DEITADA,plano);const t0=performance.now()+250;raiz.classList.add("vai");
  const q=n=>{if(pronto)return;const t=(n-t0)/1000;pose(LS,DEITADA,plano-plano*suave(Math.min(1,Math.max(0,t/2.1))));if(t>2.1)raiz.classList.add("frases");t>3?fim():requestAnimationFrame(q)};requestAnimationFrame(q);setTimeout(()=>pronto||fim(),4500)}
$("#logo").onclick=()=>{if(pronto&&performance.now()-toque>5000)toque=performance.now()};
new IntersectionObserver(e=>vista=e[0].isIntersecting).observe(LS);

/* Sou...: cada jeito é uma curva da mesma fita. Graus do pescoço até a ponta */
const curva=(f,k=1)=>({A:F.th.map((_,i)=>f(i/(N-1))*Math.PI/180),b:1,k}),sobe=(s,a,b)=>{const u=Math.min(1,Math.max(0,(s-a)/(b-a)));return u*u*(3-2*u)};
const LOGO={A:F.th,b:0,k:1},JEITOS={
  "de começar":curva(s=>100+85*Math.pow(s,.65)),
  "de recomeçar":curva(s=>122+58*sobe(s,0,.3)+360*sobe(s,.2,.9)),
  "de alongar":curva(s=>166+16*s),
  "de equilíbrio":curva(s=>90+62*Math.sin(2*Math.PI*s),.66),
  "de calma":curva(s=>50+285*s)};
const PS=$("#palco svg");let de=LOGO,para=LOGO,ini=-1e9,parado=true;
const mistura=u=>{if(u>=1)return para;const m=(a,b)=>a+(b-a)*u;return{A:de.A.map((v,i)=>m(v,para.A[i])),b:m(de.b,para.b),k:m(de.k,para.k)}},passou=n=>suave(Math.min(1,Math.max(0,(n-ini)/1300)));
const mostra=n=>{const u=calmo?1:passou(n),e=mistura(u);desenha(PS,e.A,e.b,e.k);parado=u>=1};
const val=n=>{const r=$(`[name=${n}]:checked`);return r&&r.value};
function monta(){const j=val("j"),h=val("t"),q=[j,h].filter(Boolean).join(" e ");$("#passo").textContent=`Sou ${q}.`;const m=`Olá! Sou ${q}. Quero marcar uma aula na Soul Pilates.`;liga($("#r-bt"),m);$("#r-msg").textContent=`Sua mensagem: “${m}”`}
$$("[name=j]").forEach(r=>r.onchange=()=>{const n=performance.now();de=mistura(passou(n));para=JEITOS[r.value];ini=n;parado=false;monta()});$$("[name=t]").forEach(r=>r.onchange=monta);

requestAnimationFrame(function quadro(n){
  if(pronto&&vista&&!calmo){const u=(n-toque)/1000;pose(LS,ERGUIDA,u<5?onda(u<2.4?u/2.4:(5-u)/2.6):.022*(1-Math.cos((n-pronto)/1000*.9)))}
  if(!parado)mostra(n);requestAnimationFrame(quadro)});

/* Aberto ou fechado agora, no horário de Bragança Paulista */
const FERIADOS="01-01 04-21 05-01 09-07 10-12 11-02 11-15 11-20 12-25 2027-02-09 2027-03-26 2027-05-27 2028-02-29 2028-04-14 2028-06-15".split(" ");
function agora(d=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(d).map(x=>[x.type,x.value]));
  const w=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(p.weekday),h=+p.hour,md=p.month+"-"+p.day;
  if(w<5&&(FERIADOS.includes(md)||FERIADOS.includes(p.year+"-"+md)))return{w,t:"Hoje é feriado",s:"confirme pelo WhatsApp"};
  if(w>4)return{w,t:"Fechado hoje",s:"abre segunda, às 7h"};
  if(h<7)return{w,t:"Fechado agora",s:"abre hoje, às 7h"};if(h<21)return{w,t:"Aberto agora",s:"até as 21h"};
  return{w,t:"Fechado agora",s:w==4?"abre segunda, às 7h":"abre amanhã, às 7h"}}
const teste=new URLSearchParams(location.search).get("quando"),poe=()=>{const a=agora(teste?new Date(teste+"-03:00"):undefined);$("#ag-t").textContent=a.t;$("#ag-s").textContent=a.s;$$("#dias li").forEach((l,i)=>l.classList.toggle("hoje",i==a.w))};window.__agora=agora;poe();setInterval(poe,60000);

const olho=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("v");olho.unobserve(e.target)}}),{threshold:.2});$$("[data-v]").forEach(e=>calmo?e.classList.add("v"):olho.observe(e));
