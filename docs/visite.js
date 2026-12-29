/* Conta le visite solo se chi legge accetta. La risposta vale per tutto davidecaniatti.com: chi ha gia' risposto non rivede la domanda.
   Prima di «Accetto» non parte nessuna richiesta a Google; con «Rifiuto» si tolgono i suoi cookie. */
(function(){
'use strict';
var ID='G-B6VJN8NGT4',K='dc-consent',R=document.documentElement,box;
function letta(){try{return localStorage.getItem(K)}catch(e){return null}}
function scrivi(v){try{localStorage.setItem(K,v)}catch(e){}}
function avvia(){
 if(window.__gaLoaded)return;window.__gaLoaded=true;
 window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
 gtag('js',new Date());gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
 var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);
}
function togli(){
 var h=location.hostname.split('.'),d=[''];for(var i=0;i<h.length-1;i++)d.push('; domain=.'+h.slice(i).join('.'));
 document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga|^_gid$|^_gat/.test(n))d.forEach(function(x){document.cookie=n+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+x})});
}
/* i comandi in basso si alzano di quanto e' alta la striscia: non copre niente */
function alza(){R.style.setProperty('--av',box&&!box.hidden?box.offsetHeight+'px':'0px')}
function chiedi(fuoco){
 if(!box){
  box=document.createElement('div');box.id='visite';box.setAttribute('role','region');box.setAttribute('aria-label','Cookie');
  box.innerHTML='<p>Questo sito usa Google Analytics per capire quanto viene letto, ma solo se acconsenti.</p><div><button type="button" data-v="denied">Rifiuto</button><button type="button" data-v="granted">Accetto</button></div>';
  box.addEventListener('click',function(e){
   var v=e.target.getAttribute('data-v');if(!v)return;
   scrivi(v);box.hidden=true;alza();
   if(v==='granted')avvia();else{togli();if(window.__gaLoaded)location.reload()}
  });
  document.body.appendChild(box);addEventListener('resize',alza);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(alza);
 }
 box.hidden=false;alza();if(fuoco)box.querySelector('button').focus();
}
document.querySelectorAll('.cookie').forEach(function(b){b.onclick=function(){chiedi(true)}});
/* tornando indietro la pagina puo' essere quella di prima: se intanto si e' risposto altrove, la domanda sparisce */
addEventListener('pageshow',function(e){if(e.persisted&&box&&!box.hidden&&letta()){box.hidden=true;alza();if(letta()==='granted')avvia()}});
var v=letta();if(v==='granted')avvia();else if(v==='denied')togli();else chiedi();
})();
