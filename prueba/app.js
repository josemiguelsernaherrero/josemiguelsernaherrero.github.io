/* Vídeos ya subidos a esta carpeta. Al añadir uno nuevo, se escribe aquí su nombre y sustituye solo a la imagen fija. */
const VIDEOS=['brother-metro','brother-web','brother-movil','brother-instagram','mahenor-home','mahenor-ficha','mahenor-biemh','brother-redes','brother-hover','brother-logo','carselect-web','carselect-logo','carselect-fichas','carselect-panel','carselect-movil','carselect-movil-tres'];

const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
/* Modo claro / oscuro: sigue al dispositivo hasta que la persona elige */
const oscuro=matchMedia('(prefers-color-scheme:dark)');
function tema(t){raiz.dataset.tema=t;document.querySelectorAll('.inter').forEach(b=>b.setAttribute('aria-pressed',t==='negro'));}
oscuro.addEventListener('change',e=>{let g;try{g=localStorage.tema}catch{}if(!g)tema(e.matches?'negro':'blanco');});
/* El menú vuelve al subir un poco y se aparta al bajar */
const barra=document.createElement('div');barra.className='barra';barra.inert=true;
barra.innerHTML='<div><a class="yo" href="index.html">José Miguel Serna</a></div>';
const fila=barra.firstChild,menu=document.querySelector('.menu'),copia=menu.cloneNode(true);copia.setAttribute('aria-label','Menú');fila.append(copia,document.querySelector('.inter').cloneNode(true));document.body.prepend(barra);
document.querySelectorAll('.inter').forEach(b=>b.onclick=()=>{const t=raiz.dataset.tema==='negro'?'blanco':'negro';tema(t);try{localStorage.tema=t}catch{}});tema(raiz.dataset.tema);
let antes=scrollY,sube=0,viajando=false;const sale=s=>{barra.classList.toggle('sale',s);barra.inert=!s;};
addEventListener('scroll',()=>{const y=Math.max(0,Math.min(scrollY,raiz.scrollHeight-innerHeight)),d=y-antes;antes=y;
 if(viajando||menu.getBoundingClientRect().bottom>0){sube=0;sale(false);return;}
 if(d>0){sube=0;if(d>2&&!barra.contains(document.activeElement?.matches(':focus-visible')?document.activeElement:null))sale(false);}else if((sube-=d)>24)sale(true);},{passive:true});

/* Copiar el correo */
document.querySelectorAll('.correo').forEach(c=>{const d=document.createElement('div'),b=document.createElement('button');d.className='escribe';b.type='button';b.className='copiar';b.textContent='Copiar';b.setAttribute('aria-label','Copiar el correo');
 const a=document.createElement('span');a.className='aviso';a.setAttribute('role','status');c.before(d);d.style.cssText=c.style.cssText;c.style.cssText='';d.append(c,b,a);let t;
 b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(c.textContent.trim())}catch{const s=getSelection();s.selectAllChildren(c);ok=document.execCommand('copy');if(ok)s.removeAllRanges();}
  b.textContent=ok?'Copiado':'Seleccionado';a.textContent=ok?'Correo copiado':'Correo seleccionado';clearTimeout(t);t=setTimeout(()=>{b.textContent='Copiar';a.textContent='';},2200);};});

/* Cada bloque de texto ocupa filas completas de la cuadrícula */
const pag=document.querySelector('.pag');
function encajar(){const s=getComputedStyle(pag),g=parseFloat(s.rowGap),f=parseFloat(s.gridAutoRows);if(!f)return;document.querySelectorAll('[data-filas]').forEach(e=>{const t=e.nextElementSibling;if(t&&t.matches('.tit:not(.arriba)')){/* El título de sección sube a la primera línea que deje aire bajo el texto */const base=e.offsetHeight-.36*parseFloat(getComputedStyle(e).fontSize);e.style.setProperty('--filas',Math.max(1,Math.ceil((base+Math.max(40,.35*f)+18-f)/(f+g))));return;}e.style.setProperty('--filas',Math.max(+e.dataset.filas,Math.ceil((e.offsetHeight+g*.6)/(f+g))));});}
document.fonts.ready.then(encajar);new ResizeObserver(encajar).observe(document.body);encajar();

/* Imagen fija -> vídeo, si el vídeo existe */
function crear(img,bucle){const n=img.dataset.video;if(!VIDEOS.includes(n))return null;const v=document.createElement('video');v.src=n+'.mp4?v=11';v.poster=img.currentSrc||img.src;v.muted=v.playsInline=true;v.loop=bucle;v.setAttribute('muted','');v.preload=bucle?'metadata':'none';v.className=img.className;v.setAttribute('aria-label',img.alt);img.replaceWith(v);return v;}
document.querySelectorAll('.pz:not(.reel) img[data-video]').forEach(i=>crear(i,true));

/* Carga al bajar: una sola vez por pieza, con un pequeño escalón entre las que entran juntas */
const lista=i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=i.onerror=r});
const entra=new IntersectionObserver(es=>{es.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left).forEach((e,k)=>{const p=e.target;entra.unobserve(p);p.style.setProperty('--d',Math.min(k,5)*.1+'s');const i=[...p.querySelectorAll('img')].filter(x=>x.offsetParent);Promise.race([Promise.all(i.map(lista)),new Promise(r=>setTimeout(r,2500))]).then(()=>p.classList.add('ya'));});},{rootMargin:'0px 0px -22% 0px',threshold:0});
/* Lo animado solo se mueve mientras se ve */
const mueve=new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('ve',e.isIntersecting);e.target.querySelectorAll('video:not(.encima)').forEach(v=>{if(e.target.matches('.reel'))return;e.isIntersecting&&!quieto?v.play().catch(()=>{}):v.pause();});}),{threshold:.05});
document.querySelectorAll('.pz').forEach(p=>{entra.observe(p);mueve.observe(p);});

/* Portada: el vídeo de cada proyecto empieza desde el principio al pasar el ratón.
   En pantallas táctiles se activa la caja que queda en el centro de la pantalla */
const raton=matchMedia('(hover:hover)').matches,ahorro=navigator.connection?.saveData;
if(!quieto)document.querySelectorAll('.tarj').forEach(t=>{const i=t.querySelector('img[data-hover]');let v,fin;
 if(i&&!ahorro){v=document.createElement('video');v.muted=v.playsInline=v.loop=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='none';v.poster=i.src;v.src=i.dataset.hover+'.mp4?v=10';v.className=i.className;v.style.cssText=i.style.cssText;v.setAttribute('aria-hidden','true');i.replaceWith(v);
  new IntersectionObserver(([x],o)=>{if(x.isIntersecting){o.disconnect();v.preload='auto';}},{rootMargin:'200px'}).observe(t);}
 const da=()=>{if(!v)return;clearTimeout(fin);if(v.currentTime)v.currentTime=0;v.play().catch(()=>{});},para=()=>{if(!v)return;clearTimeout(fin);fin=setTimeout(()=>v.pause(),300);};
 if(raton){t.addEventListener('pointerenter',da);t.addEventListener('pointerleave',para);t.addEventListener('focus',da);t.addEventListener('blur',para);}
 else new IntersectionObserver(([x])=>{const s=x.isIntersecting;if(s===t.classList.contains('activa'))return;t.classList.toggle('activa',s);s?da():para();},{rootMargin:'-50% 0px -49% 0px'}).observe(t.querySelector('.pz'));});

/* Cabecera de la home: cuando acaba una escena empieza otra, con corte seco */
const reel=document.querySelector('.reel');
if(reel){const es=[...reel.querySelectorAll('.esc')].map(i=>crear(i,false)||i);let k=0,t,par=quieto;
 const pon=()=>{clearTimeout(t);es.forEach((e,i)=>{e.classList.toggle('on',i===k);if(e.pause&&i!==k)e.pause();});if(par)return;const e=es[k],sig=()=>{k=(k+1)%es.length;pon();};const pr=es[(k+1)%es.length];if(pr.play)pr.preload='auto';if(e.play){if(e.currentTime)e.currentTime=0;e.onended=sig;e.play().catch(()=>{t=setTimeout(sig,2500)});}else t=setTimeout(sig,2500);};
/* Fuera de la pantalla, la cabecera descansa */
 let fuera=false;new IntersectionObserver(([x])=>{const f=!x.isIntersecting;if(f===fuera)return;fuera=f;if(par)return;const e=es[k];if(f){clearTimeout(t);e.pause?.();}else if(e.play&&e.currentTime>0&&!e.ended)e.play();else pon();}).observe(reel);
 reel.onclick=()=>{par=!par;reel.setAttribute('aria-pressed',par);if(par){clearTimeout(t);es[k].pause?.();}else if(es[k].play&&es[k].currentTime>0){es[k].play();}else pon();};pon();}

/* Menú: arranca suave y frena muy poco a poco. Si la persona mueve la página, se detiene */
let viaje=0;const curva=t=>{const a=.16;return t<a?(t/a)**2*a*K:K*a+(1-K*a)*(1-(1-(t-a)/(1-a))**N)},N=4.2,K=(()=>{const a=.16,n=4.2;return n/(1-a)/(2+n*a/(1-a))})();
function ir(y){const id=++viaje,y0=scrollY,d=y-y0,T=Math.min(2200,1100+Math.abs(d)*.32);if(quieto||Math.abs(d)<2){scrollTo(0,y);return;}let t0;const paso=t=>{if(id!==viaje)return;t0??=t;const p=Math.min(1,(t-t0)/T);scrollTo(0,y0+d*curva(p));if(p<1)requestAnimationFrame(paso);else setTimeout(()=>{if(id===viaje)viajando=false;},120);};viajando=true;sale(false);requestAnimationFrame(paso);}
['wheel','touchstart','keydown','pointerdown'].forEach(e=>addEventListener(e,()=>{viaje++;viajando=false;},{passive:true}));
document.querySelectorAll('a[href^="#"]').forEach(l=>l.addEventListener('click',e=>{const o=document.getElementById(l.hash.slice(1));if(!o)return;e.preventDefault();history.pushState(null,'',l.hash);const m=parseFloat(getComputedStyle(o).scrollMarginTop)||0,max=document.documentElement.scrollHeight-innerHeight;o.tabIndex=-1;o.focus({preventScroll:true});ir(Math.max(0,Math.min(max,o.getBoundingClientRect().top+scrollY-m)));}));
