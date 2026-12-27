/* Shared by About, Insights and the reading pages. The 3D (scene.js) runs only where PAGE is set. */
const $=id=>document.getElementById(id);
const CLOTHS = [
  {name:'Copper satin', css:'#9a4812', rough:.33, sheen:.25, sheenCol:'#ffc58a', bump:.12, metal:.18,
   all:'Warm, fluid and sure of itself.', work:['The satin catches light along every pleat','The belt gives the line a clear centre'], tip:'Keep the shoes quiet. Let the cloth do the talking.'},
  {name:'Ink velvet', css:'#2a3052', rough:.9, sheen:1, sheenCol:'#7f8ee0', bump:.35, metal:0,
   all:'Deep, calm and evening-ready.', work:['One dark tone keeps the silhouette clean','The V neckline breaks up the depth'], tip:'Add one bright metal, close to the neckline.'},
  {name:'Ivory linen', css:'#e2d5bc', rough:.95, sheen:.15, sheenCol:'#ffffff', bump:1.5, metal:0,
   all:'Light, relaxed and put together.', work:['The texture keeps a plain colour interesting','The full skirt feels easy, not formal'], tip:'Try a darker belt for a sharper finish.'},
  {name:'Garnet crêpe', css:'#7c1024', rough:.55, sheen:.5, sheenCol:'#ff6a78', bump:.7, metal:0,
   all:'Bold, balanced and deliberate.', work:['A strong colour on a simple shape','The pleats add movement without fuss'], tip:'Skip the necklace. The neckline is enough.'}
];
const BELTS=CLOTHS.map(()=>({name:'dark',css:'#1c1310',metal:0}));
const S={choice:null,pause:0,cloth:0,mode:0,picked:false,onCloth(){},onMode(){},onChoice(){}};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const secs=[...document.querySelectorAll('main>section')],P=window.PAGE;
function setCloth(i){if(i!==S.cloth){S.cloth=i;S.onCloth(i)}}
function setMode(i){if(i!==S.mode){S.mode=i;S.onMode(i)}document.querySelectorAll('.modes a').forEach((a,j)=>a.classList.toggle('on',j===i))}
function menu(o){document.body.classList.toggle('menu-open',o);$('menu').setAttribute('aria-expanded',o);$('menu').textContent=o?'Close':'Menu'}
$('menu').onclick=()=>menu(!document.body.classList.contains('menu-open'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open')){menu(false);$('menu').focus()}});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a)return;const s=document.querySelector(a.getAttribute('href'));if(!s)return;
  e.preventDefault();menu(false);const i=secs.indexOf(s),y=i>=0?s.offsetTop+(i&&P&&P.scenes[i]?s.offsetHeight*.15:0):s.getBoundingClientRect().top+scrollY-88;
  scrollTo({top:y,behavior:calm.matches||Math.abs(y-scrollY)>innerHeight*4?'instant':'smooth'});
});
let ticks=[],lastTick=-1;const tape=document.querySelector('.tape');
if(tape){tape.innerHTML=secs.map(s=>`<a href="#${s.id}"><span>${s.dataset.name}</span></a>`).join('');ticks=[...tape.children]}
const pins=[...document.querySelectorAll('.pin')];
const beats=[...document.querySelectorAll('[data-at]')].map(e=>({e,s:secs.indexOf(e.closest('section')),r:e.dataset.at.split(',').map(Number)}));
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
/* Which section, and how far through it */
function where(){const y=scrollY;let i=secs.length-1;while(i>0&&secs[i].offsetTop>y+1)i--;return [i,Math.min(.999,(y-secs[i].offsetTop)/secs[i].offsetHeight)]}
/* Each section plays one stretch of the shop's story */
function storyAt(){const [i,p]=where(),s=P.scenes[i];return s?s[0]+(s[1]-s[0])*p:P.scenes[P.scenes.length-1][1]}
function restAt(){const s=P.scenes[Math.min(P.scenes.length-1,where()[0])];return (s[0]+s[1])/2}
function veilAt(){const [i,p]=where(),n=P.scenes.length,late=p>.5?P.dark[i+1]:P.dark[i];return [Math.max(i<n-1&&P.dark[i+1]!==null?ease(.86,.95,p):0,i&&i<n&&P.dark[i]!==null?1-ease(0,.1,p):0),late]}
function pageTick(){
  const [i,p]=where(),b=document.body.classList,at=Math.min(secs.length-1,Math.floor(i+p+.2)),sheet=document.querySelector('.sheet').getBoundingClientRect().top;
  if(at!==lastTick){lastTick=at;ticks.forEach((a,j)=>j===at?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
  if(b.contains('ready')){
    for(const {e,s,r} of beats){const q=i+p-s;let o=Math.min(1,Math.max(0,(q-r[0]+.02)/.04))*Math.min(1,Math.max(0,(r[1]+.02-q)/.04));if(calm.matches)o=o>.5?1:0;e.style.opacity=o;e.style.visibility=o<.02?'hidden':''}
    if(!calm.matches)pins.forEach(q=>{const t=-q.getBoundingClientRect().top/innerHeight;if(t>-1.2&&t<1.2)q.firstElementChild.style.opacity=t<=0?1:Math.max(0,1-t*3.2)});
  }
  P.tick&&P.tick(i,p);
  b.toggle('is-day',secs[i].classList.contains('dawn')&&(p<.93||secs[i+1]?.classList.contains('dawn'))||sheet<innerHeight*.5);b.toggle('is-faq',sheet<60);
  return storyAt();
}
