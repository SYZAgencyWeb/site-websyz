const D=[
['garage','🔧','L’atelier qui vous dit tout avant d’intervenir.','Entretien et réparation toutes marques, avec un prix annoncé avant les travaux.','Prendre rendez-vous',['Révision','Vidange, filtres et points de contrôle.'],['Freinage','Plaquettes, disques et liquide.'],['Pneus','Montage et équilibrage.']],
['coiffure','✂️','Une coupe qui vous ressemble.','Un salon calme où l’on prend le temps de vous écouter.','Réserver en ligne',['Coupe','Femme, homme et enfant.'],['Couleur','Balayage, mèches et patine.'],['Soin','Des rituels adaptés à vos cheveux.']],
['btp','🏗️','Construire et rénover, du sol au toit.','Une seule équipe pour suivre votre chantier du début à la fin.','Demander un devis',['Maçonnerie','Murs, dalles et extensions.'],['Toiture','Réfection, réparation et isolation.'],['Rénovation','Intérieurs complets.']],
['depannage','🔑','Porte bloquée ? Appelez-nous.','Serrurerie et vitrerie : le tarif est annoncé avant le déplacement.','Appeler maintenant',['Serrure','Ouverture et remplacement.'],['Vitre','Mise en sécurité et pose.'],['Volet','Réparation de volets roulants.']],
['avocat','⚖️','Vous défendre avec rigueur et clarté.','Un cabinet qui vous explique chaque étape de votre dossier.','Prendre conseil',['Droit de la famille','Divorce, garde et succession.'],['Droit du travail','Contrats, ruptures et litiges.'],['Droit des affaires','Création et contrats commerciaux.']],
['bijoux','💎','Montres et bijoux d’exception.','Des pièces choisies une à une, présentées en boutique sur rendez-vous.','Voir la collection',['Montres','Mécaniques et automatiques.'],['Bagues','Fiançailles et alliances.'],['Colliers','Or, argent et pierres.']]];
const demo=document.getElementById('demo'),cards=document.querySelectorAll('.ex');
function show(){
  const i=D.findIndex(d=>location.hash==='#demo-'+d[0]);
  demo.hidden=i<0;document.body.style.overflow=i<0?'':'hidden';
  if(i<0)return;
  const d=D[i],c=cards[i],name=c.querySelector('small').textContent;
  demo.style.cssText=c.style.cssText;demo.className=c.classList.contains('serif')?'serif':'';
  demo.innerHTML=`<div class="top"><b>${name}</b><button>Fermer la démo</button></div>
  <div class="w hero"><div><h1>${d[2]}</h1><p>${d[3]}</p><a class="cta" href="#" data-go>${d[4]}</a></div><div class="big" aria-hidden="true">${d[1]}</div></div>
  <section class="w"><h2>Nos services</h2><div class="list">${d.slice(5).map(s=>`<div class="box"><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('')}</div></section>
  <section class="w" data-end><h2>Ce site vous plaît ?</h2><p>${name} est une entreprise fictive. Nous créons le même type de site avec votre nom, vos photos et vos services.</p><a class="cta" href="#devis">Quand souhaitez-vous avoir votre empreinte numérique ?</a></section>`;
  demo.scrollTop=0;
  demo.querySelector('button').onclick=()=>{location.hash='exemples'};
  demo.querySelector('[data-go]').onclick=e=>{e.preventDefault();demo.querySelector('[data-end]').scrollIntoView()};
  demo.querySelector('button').focus();
}
cards.forEach((c,i)=>{
  c.tabIndex=0;c.setAttribute('role','button');
  c.nextElementSibling.textContent+=' : ouvrir le site';
  c.onclick=()=>{location.hash='demo-'+D[i][0]};
  c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}};
});
addEventListener('hashchange',show);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!demo.hidden)location.hash='exemples'});
show();
if('IntersectionObserver' in window){
  const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.15});
  document.querySelectorAll('.trust>div,section h2,.list>*').forEach((el,i)=>{
    const t=document.createElement('div');t.className='rv';t.style.transitionDelay=(i%3)*.12+'s';
    if(el.tagName==='LI'){el.classList.add('rv');o.observe(el);return}
    el.replaceWith(t);t.appendChild(el);o.observe(t);
  });
}

const still=matchMedia('(prefers-reduced-motion: reduce)').matches,$=q=>document.querySelector(q),root=document.documentElement;
// Au chargement, le nom arrive exactement sur le logo, quelle que soit la taille d'écran.
const word=$('#load b'),logo=$('.logo');
const aim=()=>{if(!word.offsetWidth)return;const g=logo.getBoundingClientRect(),s=word.style;
  s.setProperty('--ds',g.width/word.offsetWidth);
  s.setProperty('--dx',g.left+g.width/2-word.offsetLeft-word.offsetWidth/2+'px');
  s.setProperty('--dy',g.top+scrollY+g.height/2-word.offsetTop-word.offsetHeight/2+'px')};
aim();document.fonts.ready.then(aim);
const sw=$('.sw'),dark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
sw.setAttribute('aria-checked',dark());
sw.onclick=()=>{root.dataset.theme=dark()?'light':'dark';sw.setAttribute('aria-checked',dark())};
const box=$('.find'),inp=box.querySelector('input');
box.querySelector('button').onclick=()=>{const o=box.classList.toggle('open');inp.tabIndex=o?0:-1;if(o)inp.focus();else{inp.value='';inp.oninput()}};
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Autres mots que les visiteurs tapent, dans l'ordre des cartes (sans accents).
const mots=['garagiste mecanicien mecanique auto automobile voiture moto','coiffeur coiffeuse barbier','batiment macon couvreur travaux construction','depanneur serrurier serrurerie vitrier vitrerie','avocate juriste droit','bijoutier bijouterie joaillier horloger horlogerie'];
inp.oninput=()=>{
  const q=norm(inp.value).trim().replace(/s$/,'');let n=0;
  document.querySelectorAll('#exemples .ex').forEach((c,i)=>{const ok=(norm(c.parentElement.textContent)+' '+mots[i]).includes(q);c.closest('.list>*').hidden=!ok;n+=ok});
  $('#rien').textContent=n?'':'Pas encore d’exemple pour ce métier. Parlez-nous du vôtre dans le devis.';
};
inp.onkeydown=e=>{if(e.key==='Enter')$('#exemples').scrollIntoView()};
document.querySelectorAll('.tabs').forEach(t=>{
  const pill=t.querySelector('i'),bs=[...t.querySelectorAll('button')];
  const move=()=>{const b=t.querySelector('[aria-pressed=true]');Object.assign(pill.style,{left:b.offsetLeft+'px',top:b.offsetTop+'px',width:b.offsetWidth+'px',height:b.offsetHeight+'px'})};
  bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));move();reset()});
  new ResizeObserver(move).observe(t);
});
const prep=$('#prep'),hold=$('#hold'),after=$('#after');let timer,wait;
function reset(){clearTimeout(wait);prep.classList.remove('bar');prep.hidden=false;hold.hidden=true;after.textContent=''}
prep.onclick=()=>{const bad=[...document.querySelectorAll('#coord input')].find(i=>!i.checkValidity()||(i.required&&!i.value.trim()));if(bad){after.textContent='Indiquez votre nom et un numéro de téléphone valide (et un e-mail correct si vous en mettez un).';bad.focus();return}after.textContent='';prep.classList.add('bar');wait=setTimeout(()=>{prep.hidden=true;hold.hidden=false;after.textContent='Votre demande est prête.'},1700)};
const val=i=>$(i).value.trim();$('#coord').oninput=reset;
const pick=i=>$(i+' [aria-pressed=true]').textContent;
const stop=()=>{clearTimeout(timer);hold.classList.remove('on')};
// La demande part dans le CRM de l'agence. S'il ne répond pas, le visiteur peut l'envoyer par e-mail.
const CRM='https://syz-crm.syz-agency-crm.workers.dev/api/devis';
const lettre=()=>'mailto:syzagencyweb@gmail.com?subject='+encodeURIComponent('Devis : '+pick('#quoi'))+'&body='+encodeURIComponent(['Nom : '+val('#nom'),'Téléphone : '+val('#tel'),'E-mail : '+val('#mail'),'Moment pour l’appel : '+val('#heure'),'Projet : '+pick('#quoi'),'Délai souhaité : '+pick('#quand')].join('\r\n'));
const envoyer=async()=>{
  hold.disabled=true;after.textContent='Envoi en cours…';
  try{
    const r=await fetch(CRM,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),body:JSON.stringify({nom:val('#nom'),tel:val('#tel'),mail:val('#mail'),heure:val('#heure'),quoi:pick('#quoi'),quand:pick('#quand'),site:val('#site')})});
    if(r.status===400){const {erreur}=await r.json();reset();after.textContent=erreur}
    else if(!r.ok)throw 0;
    else{prep.hidden=hold.hidden=true;after.textContent='Merci, votre demande est bien arrivée. Nous vous rappelons au '+val('#tel')+'.'}
  }catch{
    const a=document.createElement('a');a.href=lettre();a.textContent='Envoyez-nous votre demande par e-mail';
    after.replaceChildren('L’envoi n’a pas marché. ',a,', elle est déjà écrite.');
  }
  hold.disabled=false;
};
const start=()=>{stop();if(hold.disabled)return;hold.classList.add('on');timer=setTimeout(()=>{stop();envoyer()},1300)};
hold.onpointerdown=start;['pointerup','pointerleave','pointercancel','blur','keyup'].forEach(n=>hold.addEventListener(n,stop));
hold.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();start()}};
if(!still){
  document.querySelectorAll('.btn:not(#prep,#hold)').forEach(b=>{
    b.onpointermove=e=>{if(e.pointerType!=='mouse')return;const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.25}px ${(e.clientY-r.top-r.height/2)*.4}px`};
    b.onpointerleave=()=>b.style.translate='';
  });
  const tilt=[...document.querySelectorAll('.ex')].map(c=>c.parentElement);let last=scrollY,v=0;
  (function loop(){v+=(Math.max(-5,Math.min(5,(scrollY-last)*.2))-v)*.13;last=scrollY;tilt.forEach(el=>el.style.transform=Math.abs(v)>.05?`skewY(${v}deg)`:'');requestAnimationFrame(loop)})();
}
