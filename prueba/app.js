/* Vídeos ya subidos a esta carpeta. Al añadir uno nuevo, se escribe aquí su nombre y sustituye solo a la imagen fija. */
const VIDEOS=['brother-metro'];

const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
/* Interruptor blanco / negro */
document.querySelector('.inter').onclick=e=>{const n=raiz.dataset.tema!=='negro';raiz.dataset.tema=n?'negro':'blanco';e.currentTarget.setAttribute('aria-pressed',n);try{localStorage.tema=raiz.dataset.tema}catch{}};
document.querySelector('.inter').setAttribute('aria-pressed',raiz.dataset.tema==='negro');

/* Cada bloque de texto ocupa filas completas de la cuadrícula */
const pag=document.querySelector('.pag');
function encajar(){const s=getComputedStyle(pag),g=parseFloat(s.rowGap),f=parseFloat(s.gridAutoRows);if(!f)return;document.querySelectorAll('[data-filas]').forEach(e=>{e.style.setProperty('--filas',Math.max(+e.dataset.filas,Math.ceil((e.offsetHeight+g*.6)/(f+g))));});}
document.fonts.ready.then(encajar);new ResizeObserver(encajar).observe(document.body);encajar();

/* Imagen fija -> vídeo, si el vídeo existe */
function crear(img,bucle){const n=img.dataset.video;if(!VIDEOS.includes(n))return null;const v=document.createElement('video');v.src=n+'.mp4';v.poster=img.currentSrc||img.src;v.muted=v.playsInline=true;v.loop=bucle;v.preload='metadata';v.className=img.className;v.setAttribute('aria-label',img.alt);img.replaceWith(v);return v;}
document.querySelectorAll('.pz:not(.reel) img[data-video]').forEach(i=>crear(i,true));

/* Carga al bajar: una sola vez por pieza, con un pequeño escalón entre las que entran juntas */
const lista=i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=i.onerror=r});
const entra=new IntersectionObserver(es=>{es.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left).forEach((e,k)=>{const p=e.target;entra.unobserve(p);p.style.setProperty('--d',Math.min(k,5)*.12+'s');const i=[...p.querySelectorAll('img')].filter(x=>x.offsetParent);Promise.race([Promise.all(i.map(lista)),new Promise(r=>setTimeout(r,2500))]).then(()=>p.classList.add('ya'));});},{threshold:.12});
/* Lo animado solo se mueve mientras se ve */
const mueve=new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('ve',e.isIntersecting);e.target.querySelectorAll('video').forEach(v=>{if(e.target.matches('.reel'))return;e.isIntersecting&&!quieto?v.play().catch(()=>{}):v.pause();});}),{threshold:.05});
document.querySelectorAll('.pz').forEach(p=>{entra.observe(p);mueve.observe(p);});

/* Cabecera de la home: cuando acaba una escena empieza otra, con corte seco */
const reel=document.querySelector('.reel');
if(reel){const es=[...reel.querySelectorAll('.esc')].map(i=>crear(i,false)||i);let k=0,t,par=quieto;
 const pon=()=>{clearTimeout(t);es.forEach((e,i)=>{e.classList.toggle('on',i===k);if(e.pause&&i!==k)e.pause();});if(par)return;const e=es[k],sig=()=>{k=(k+1)%es.length;pon();};if(e.play){e.currentTime=0;e.onended=sig;e.play().catch(()=>{t=setTimeout(sig,2500)});}else t=setTimeout(sig,2500);};
 reel.onclick=()=>{par=!par;reel.setAttribute('aria-pressed',par);if(par){clearTimeout(t);es[k].pause?.();}else if(es[k].play&&es[k].currentTime>0){es[k].play();}else pon();};pon();}
