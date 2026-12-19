const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calmo=matchMedia('(prefers-reduced-motion: reduce)');

// Passagem suave entre as partes da página
let quadro,indo=false,ultimo=0;
const parar=()=>{cancelAnimationFrame(quadro);indo=false};
function deslizar(alvo){
  parar();
  const de=scrollY,para=Math.min(alvo.id==='inicio'?0:alvo.getBoundingClientRect().top+de,document.documentElement.scrollHeight-innerHeight);
  if(calmo.matches)return scrollTo(0,para);
  const tempo=Math.min(1300,650+Math.abs(para-de)*.22),t0=performance.now();
  const passo=t=>{
    const p=Math.min(1,Math.max(0,(t-t0)/tempo)),e=p<.5?4*p**3:1-((2-2*p)**3)/2;
    scrollTo(0,de+(para-de)*e);
    if(p<1)quadro=requestAnimationFrame(passo);else setTimeout(()=>indo=false,100);
  };
  indo=true;quadro=requestAnimationFrame(passo);
}
for(const ev of['wheel','touchstart','keydown'])addEventListener(ev,parar,{passive:true});
for(const a of $$('a[href^="#"]'))a.addEventListener('click',e=>{
  const alvo=$(a.hash);if(!alvo)return;
  e.preventDefault();history.replaceState(null,'',a.hash);deslizar(alvo);
  alvo.tabIndex=-1;alvo.focus({preventScroll:true});
});

// Marcador do menu acompanha a rolagem
const itens=$$('nav a'),marcador=$('#marcador');
function marcar(){
  const m=$('#menu');m.classList.toggle('desceu',scrollY>30);
  if(indo||scrollY<80||scrollY<ultimo-2)m.classList.remove('sumiu');else if(scrollY>ultimo+2)m.classList.add('sumiu');
  ultimo=scrollY;
  const fim=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
  const atual=fim?itens.at(-1):itens.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.45).at(-1)||itens[0];
  marcador.style.width=atual.offsetWidth+'px';marcador.style.transform=`translateX(${atual.offsetLeft}px)`;
  for(const a of itens)a===atual?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');
}
addEventListener('scroll',marcar,{passive:true});addEventListener('resize',marcar);document.fonts?.ready.then(marcar);marcar();

// A cor do botão nasce onde o cursor entra
for(const b of $$('.bt'))b.addEventListener('pointerenter',e=>{
  const r=b.getBoundingClientRect();b.style.setProperty('--x',e.clientX-r.left+'px');b.style.setProperty('--y',e.clientY-r.top+'px');
});

// Projetos: a página desce e eles passam para o lado
const trilho=$('#projetos'),faixa=$('.faixa'),cards=$$('.card'),atual=$('#atual'),avanco=$('#avanco');
const largo=matchMedia('(min-width: 641px) and (min-height: 560px)');
let curso=0;
function medir(){
  const prende=largo.matches&&!calmo.matches;
  trilho.classList.toggle('prende',prende);
  faixa.style.transform='';
  const fim=cards.at(-1),tela=document.documentElement.clientWidth;
  curso=prende?Math.max(0,fim.offsetLeft+fim.offsetWidth+cards[0].offsetLeft-tela):0;
  trilho.style.height=prende?innerHeight+curso+'px':'';
  mover();
}
function mover(){
  let p;
  if(curso){
    p=Math.min(1,Math.max(0,-trilho.getBoundingClientRect().top/curso));
    faixa.style.transform=`translate3d(${-p*curso}px,0,0)`;
  }else p=faixa.scrollLeft/Math.max(1,faixa.scrollWidth-faixa.clientWidth);
  const i=Math.round(p*(cards.length-1));
  cards.forEach((c,n)=>c.classList.toggle('no-centro',n===i));
  atual.textContent=String(i+1).padStart(2,'0');
  avanco.style.setProperty('--p',p);
}
// Quem navega pelo teclado vê o projeto em que está
faixa.addEventListener('focusin',e=>{
  if(!curso||!e.target.matches(':focus-visible'))return;
  const n=cards.indexOf(e.target.closest('.card'));
  scrollTo(0,trilho.offsetTop+curso*n/(cards.length-1));
});
addEventListener('scroll',mover,{passive:true});faixa.addEventListener('scroll',mover,{passive:true});
addEventListener('resize',medir);largo.addEventListener('change',medir);addEventListener('load',medir);medir();
