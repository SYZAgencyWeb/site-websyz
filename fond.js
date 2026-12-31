// Le fond animé : des pages web qui se construisent. Un curseur clique, un lien part, la page suivante s'assemble.
(()=>{
const toile=document.getElementById('fond'),c=toile&&toile.getContext('2d');if(!c)return;
const calme=matchMedia('(prefers-reduced-motion: reduce)'),racine=document.documentElement,L=320,H=220;
let W=0,V=0,D=1,petit=false,pages=[],curseurs=[],liens=[],ondes=[],C={},t=0,avant=0,defil=scrollY,elan=0,sx=0,sy=0,mx=0,my=0,lent=0,leger=false,image=0;
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),doux=v=>1-Math.pow(1-borne(v),4),aller=v=>{v=borne(v);return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2};
const bond=v=>{v=borne(v);return v===0?0:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)};

// Cinq pages types, en blocs [x, y, largeur, hauteur, genre]. Genres : g gris, a accent, b bouton, h barre de graphique
const lignes=(x,y,l)=>l.map((w,i)=>[x,y+i*15,w,7,'g']);
const TYPES=[
  [[20,48,132,15,'e'],[20,70,96,15,'e'],...lignes(20,98,[120,104,78]),[20,152,78,24,'b'],[178,46,122,152,'g']],
  [[20,46,90,12,'e'],[238,44,62,20,'b'],...[0,1,2].flatMap(i=>[[20+i*96,78,86,74,'g'],[20+i*96,160,60,7,'g'],[20+i*96,174,34,9,'a']])],
  [[20,44,280,62,'g'],[20,120,170,14,'e'],...lignes(20,146,[190,176,150]),[230,146,70,24,'b']],
  [[14,42,54,164,'g'],[84,46,100,12,'e'],[236,42,64,20,'b'],...[46,72,58,96,84,118].map((h,i)=>[84+i*37,200-h,25,h,'h'])],
  [...[[20,60,'a'],[38,118,'g'],[56,84,'e'],[56,146,'g'],[56,104,'a'],[38,72,'g'],[20,48,'a']].map(([x,w,g],i)=>[x,48+i*20,w,8,g]),[222,168,78,26,'b']]
];
// Les pages restent surtout sur les côtés, pour laisser le texte se lire
const PLACES=[[.015,.16,1.05,0],[.985,.05,.8,3],[.03,.62,.74,4],[.975,.52,1.12,1],[.1,.98,.92,2],[.93,.93,.7,4],[.44,.3,.4,2],[.6,.78,.44,0],[-.01,.38,.56,1],[1.01,.3,.52,2]];
const PLACES_M=[[.02,.1,.62,0],[.98,.34,.66,3],[.04,.6,.6,1],[.96,.84,.62,4],[.5,.02,.4,2]];

function couleurs(){const s=getComputedStyle(racine),v=n=>s.getPropertyValue(n).trim();C={fond:v('--bg'),carte:v('--card'),trait:v('--line'),accent:v('--accent'),encre:v('--ink')};if(calme.matches)dessiner()}
function taille(){
  const w=toile.clientWidth,h=toile.clientHeight,avantPetit=petit;D=Math.min(devicePixelRatio||1,leger?1:1.5);petit=w<760;
  if(toile.width!==Math.round(w*D)||toile.height!==Math.round(h*D)){toile.width=Math.round(w*D);toile.height=Math.round(h*D)}
  W=w;V=h;const k=petit?1:borne(w/1280,.8,1.35);
  if(!pages.length||avantPetit!==petit)pages=(petit?PLACES_M:leger?PLACES.slice(0,6):PLACES).map(([x,y,s,type],i)=>({x,y,s0:s,type,ph:i*1.7,ne:calme.matches?-99:t+.25+i*.16,eclat:-9})),curseurs=[],liens=[];
  pages.forEach(p=>p.s=p.s0*k);if(calme.matches)dessiner();
}

// Où se trouve une page à l'écran : le défilement la fait passer, de plus en plus vite si elle est proche
function placer(p){
  const marge=H*p.s*.75+40,tour=V+marge*2,y=((p.y*V-defil*(.12+p.s*.34)-t*4*p.s+marge)%tour+tour)%tour-marge,cote=p.x<.3?1:p.x>.7?-1:0,ouvre=doux((t-p.ne+.2)/1.3);
  const x=p.x*W-sx*46*p.s,yy=y-sy*30*p.s+Math.sin(t*.6+p.ph)*7,a=cote*.62+Math.sin(t*.35+p.ph)*.16+sx*.22;
  p.X=W/2+(x-W/2)*(.35+.65*ouvre);p.Y=V/2+(yy-V/2)*(.5+.5*ouvre);p.o=ouvre;p.m=[Math.cos(a)*p.s*(.6+.4*ouvre),Math.sin(a)*.26*p.s+elan*.0016*p.s,p.s*(.6+.4*ouvre)];p.vue=p.Y>-20&&p.Y<V+20;
}
const point=(p,x,y)=>{x-=L/2;y-=H/2;return[p.X+x*p.m[0],p.Y+x*p.m[1]+y*p.m[2]]};
const bouton=p=>{const b=TYPES[p.type].find(b=>b[4]==='b');return point(p,b[0]+b[2]/2,b[1]+b[3]/2)};
const boite=(x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2)):c.rect(x,y,w,h)};

function page(p){
  if(p.Y<-H*p.s||p.Y>V+H*p.s||p.o<=0)return;const [a,b,d]=p.m,force=p.o*(petit?.5:p.s<.5?.5:.95),eclat=borne(1-(t-p.eclat)/1.4);
  c.setTransform(D*a,D*b,0,D*d,D*p.X,D*p.Y);c.translate(-L/2,-H/2);
  c.globalAlpha=force*.75;c.fillStyle=C.carte;boite(0,0,L,H,12);c.fill();
  c.globalAlpha=force;c.lineWidth=1.4;c.strokeStyle=C.trait;c.stroke();if(eclat>0){c.globalAlpha=force*eclat;c.strokeStyle=C.accent;c.lineWidth=2.4;c.stroke()}
  c.globalAlpha=force;c.fillStyle=C.trait;c.fillRect(0,29,L,1.2);boite(14,10,118*doux((t-p.ne)/.6),10,5);c.fill();c.beginPath();c.arc(L-20,15,4,0,7);c.fill();
  TYPES[p.type].forEach(([x,y,w,h,g],i)=>{
    const k=bond((t-p.ne-.25-i*.09)/.6);if(k<=0)return;
    c.globalAlpha=force*(g==='g'?.85:g==='e'?.3:g==='a'?.5:g==='h'?.42:petit?.6:.85);c.fillStyle=g==='g'?C.trait:g==='e'?C.encre:C.accent;
    if(g==='h'){const q=h*k*(.86+.14*Math.sin(t*1.3+i+p.ph));boite(x,y+h-q,w,q,4)}else if(h<16)boite(x,y,w*k,h,4);else boite(x+w*(1-k)/2,y+h*(1-k)/2,w*k,h*k,6);c.fill();
  });
}

// Le lien : une courbe qui se dessine du bouton cliqué jusqu'à la page suivante, puis s'efface par l'arrière
function lien(l){
  const u=aller((t-l.le)/.75),v=aller((t-l.le-.55)/.8);if(!l.fait&&u>=1){l.fait=true;l.b.ne=t;l.b.eclat=t}
  const [x0,y0]=bouton(l.a),[x3,y3]=point(l.b,L/2,0),dx=(x3-x0)*.5,f=q=>{const r=1-q;return[r*r*r*x0+3*r*r*q*(x0+dx)+3*r*q*q*(x3-dx)+q*q*q*x3,r*r*r*y0+3*r*r*q*y0+3*r*q*q*(y3-60)+q*q*q*y3]};
  c.setTransform(D,0,0,D,0,0);c.globalAlpha=petit?.4:.6;c.strokeStyle=C.accent;c.lineWidth=2;c.lineCap='round';c.beginPath();for(let i=0;i<=44;i++){const q=v+(u-v)*i/44,[x,y]=f(q);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  if(u<1){const [x,y]=f(u);c.globalAlpha=.9;c.fillStyle=C.accent;c.beginPath();c.arc(x,y,4.5,0,7);c.fill()}
}

// Au-dessus d'un texte, le curseur et ses cercles se font discrets
const retenue=x=>defil>V*.4&&(petit||Math.abs(x-W/2)<520)?.4:1;
function choisir(k){const l=pages.filter(p=>p.vue&&p!==k.p&&p.s0>.5&&!curseurs.some(o=>o!==k&&(o.p===p||o.suite===p)));return l.length?l[Math.floor(Math.random()*l.length)]:null}
function curseur(k){
  if(!k.p||!k.p.vue){k.p=choisir(k);if(!k.p)return;k.de=[k.x,k.y];k.le=t;k.duree=1.2;k.clic=0}
  const [bx,by]=bouton(k.p),q=aller((t-k.le)/k.duree),arc=Math.sin(q*Math.PI)*k.arc;k.x=k.de[0]+(bx-k.de[0])*q;k.y=k.de[1]+(by-k.de[1])*q-arc;
  if(q>=1&&!k.clic){k.clic=t+.22}
  if(k.clic&&t>=k.clic&&!k.parti){k.parti=true;ondes.push({x:bx,y:by,le:t});k.p.eclat=t;k.suite=choisir(k);if(k.suite)liens.push({a:k.p,b:k.suite,le:t})}
  if(k.parti&&t>k.clic+.95){k.de=[k.x,k.y];k.p=k.suite||k.p;k.suite=null;k.le=t;k.duree=1.1+Math.random()*.6;k.arc=30+Math.random()*70;k.clic=0;k.parti=false}
  const serre=k.clic?1-.22*Math.sin(borne((t-k.clic+.12)/.3)*Math.PI):1,g=(petit?.95:1.25)*serre;
  c.setTransform(D*g,0,0,D*g,D*k.x,D*k.y);c.globalAlpha=(petit?.65:.95)*retenue(k.x);c.beginPath();c.moveTo(0,0);c.lineTo(0,20);c.lineTo(5.4,15.4);c.lineTo(9,23);c.lineTo(12.6,21.3);c.lineTo(9.1,13.9);c.lineTo(15.6,13.4);c.closePath();c.fillStyle=k.encre?C.encre:C.accent;c.fill();c.lineWidth=1.6;c.lineJoin='round';c.strokeStyle=C.carte;c.stroke();
}
function onde(o){const q=(t-o.le)/.8;c.setTransform(D,0,0,D,0,0);for(const r of [0,.18]){const u=borne(q-r);if(u<=0||u>=1)continue;c.globalAlpha=(1-u)*.7*retenue(o.x);c.strokeStyle=C.accent;c.lineWidth=2.2;c.beginPath();c.arc(o.x,o.y,6+doux(u)*(petit?34:54),0,7);c.stroke()}}

// Estompe tout ce qui passe sous la colonne de texte, davantage après l'accueil
function voile(){
  const n=(petit?.3:.35)+(petit?.3:.42)*borne(defil/(V*.6)),g=Math.max(0,(W-1040)/2),b=60/W;c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='destination-out';
  if(petit||g<30)c.fillStyle=`rgba(0,0,0,${n})`;else{const d=c.createLinearGradient(0,0,W,0),x=g/W;d.addColorStop(borne(x-b),'rgba(0,0,0,0)');d.addColorStop(borne(x+.01),`rgba(0,0,0,${n})`);d.addColorStop(borne(1-x-.01),`rgba(0,0,0,${n})`);d.addColorStop(borne(1-x+b),'rgba(0,0,0,0)');c.fillStyle=d}
  c.fillRect(0,0,W,V);c.globalCompositeOperation='source-over';
}
function dessiner(){
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,toile.width,toile.height);pages.forEach(placer);
  [...pages].sort((a,b)=>a.s-b.s).forEach(page);if(calme.matches){voile();return}
  liens=liens.filter(l=>t-l.le<1.4);liens.forEach(lien);voile();ondes=ondes.filter(o=>t-o.le<1);ondes.forEach(onde);curseurs.forEach(curseur);
}
function boucle(maintenant){
  image=requestAnimationFrame(boucle);const dt=Math.min(.05,(maintenant-avant)/1000||0),reel=maintenant-avant;avant=maintenant;
  const demo=document.getElementById('demo');if(document.hidden||demo&&!demo.hidden)return;
  t+=dt;const y=scrollY,vite=borne(y-defil,-90,90);defil=y;elan+=(vite-elan)*.12;sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
  // Un appareil trop lent reçoit une version allégée
  if(!leger&&t>3){lent=lent*.97+(reel>34&&reel<400?1:0)*.03;if(lent>.6){leger=true;pages=[];taille()}}
  if(t>2.2&&!curseurs.length)curseurs=(petit||leger?[0]:[0,1]).map(i=>({x:W*(i?.92:.3),y:V*(i?.2:1.05),de:[W*(i?.92:.3),V*(i?.2:1.05)],le:t+i*1.1,duree:1.5,arc:50,encre:i===1,clic:0}));
  dessiner();
}
function lancer(){cancelAnimationFrame(image);if(calme.matches){t=50;pages=[];taille();return}pages=[];t=0;taille();avant=performance.now();image=requestAnimationFrame(boucle)}
addEventListener('resize',taille);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/V-.5}},{passive:true});
// Un clic du visiteur fait reconstruire la page la plus proche
addEventListener('pointerdown',e=>{if(calme.matches)return;ondes.push({x:e.clientX,y:e.clientY,le:t});const p=pages.filter(p=>p.vue).sort((a,b)=>Math.hypot(a.X-e.clientX,a.Y-e.clientY)-Math.hypot(b.X-e.clientX,b.Y-e.clientY))[0];if(p&&t-p.ne>1.5){p.ne=t;p.eclat=t}},{passive:true});
new MutationObserver(couleurs).observe(racine,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',couleurs);calme.addEventListener('change',lancer);
couleurs();
// Les pages s'ouvrent quand le nom a rejoint le logo
if(calme.matches)lancer();else setTimeout(lancer,1250);
})();
