/* Pagina iniziale. Tessere, conto e temi sono gia' scritti nella pagina: qui si filtra, si cerca, si apre l'elenco e si ritrova il punto quando si torna da una storia. */
(function(){
'use strict';
var R=document.documentElement,$=function(q,e){return(e||document).querySelector(q)},$$=function(q,e){return[].slice.call((e||document).querySelectorAll(q))};
var fermo=matchMedia('(prefers-reduced-motion:reduce)'),stretto=matchMedia('(max-width:700px)'),gr=$('#griglia'),cat=$('#catalogo'),filtri=$('.filtri'),form=$('.cerca',filtri),campo=$('input',form),temi=$('.temi',filtri),el=$('#elenco'),campoE=$('.cerca input',el),temiE=$('.temi',el),voci=$('.voci',el),corre=$('.corre',el);
var ripresa=null,tema='',temaE='',testi=null,chiesti=false;
function testo(e,q){e=$(q,e);return e?e.textContent.trim():''}
var S=$$('.te',gr).map(function(a,i){var s={a:a,i:i,slug:a.getAttribute('href').replace(/\/$/,''),t:a.dataset.t,titolo:testo(a,'.ti'),luogo:testo(a,'.lu')};s.c1=piano(s.titolo);s.c2=piano(s.luogo+' '+testo(a,'.ri'));s.c3='';return s});
function piano(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,'\'')}
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function quante(n){return n===1?'1 storia':n+' storie'}
/* i racconti interi servono solo a chi cerca: si chiedono quando il campo si tocca */
function prendi(){if(chiesti)return;chiesti=true;fetch(form.dataset.testi).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){testi=d;S.forEach(function(s){var v=d[s.slug]||[];s.righe=v;s.c3=piano(v.join(' '))});if(campo.value.trim())filtra();if(!el.hidden)riempi();if(ripresa!=null){scrollTo(0,ripresa);ripresa=null}}).catch(function(){chiesti=false})}
/* prima chi ha la parola nel titolo, poi nel luogo, poi nel racconto */
function trova(q,t){var p=piano(q).trim().split(/\s+/);function c(x){return p.every(function(w){return x.indexOf(w)>=0})}
 return S.map(function(s){return[t&&s.t!==t?0:c(s.c1)?3:c(s.c1+' '+s.c2)?2:c(s.c1+' '+s.c2+' '+s.c3)?1:0,s]}).filter(function(v){return v[0]}).sort(function(a,b){return b[0]-a[0]||a[1].i-b[1].i}).map(function(v){return v[1]})}
function segnaTema(box,t){$$('button',box).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===t)})}
var messo='';
function filtra(){var q=campo.value.trim(),L=q?trova(q,tema):S.filter(function(s){return!tema||s.t===tema});
 if(q&&tema&&!L.length&&trova(q,'').length){tema='';L=trova(q,'')}      /* la parola c'e', ma in un altro tema: si cerca dappertutto */
 S.forEach(function(s){s.a.hidden=L.indexOf(s)<0});
 var o=q?L:S,k=o.map(function(s){return s.i}).join();if(k!==messo){o.forEach(function(s){gr.appendChild(s.a)});messo=k}
 $('#conta').textContent=quante(L.length);$('.svuota',form).hidden=!campo.value;segnaTema(temi,tema);segno();scorso()}
/* la striscia gialla in alto, i risultati subito sotto; sul telefono resta lo spazio per nome e comandi */
function inizio(){return Math.round(stretto.matches?form.getBoundingClientRect().top+scrollY-66:cat.getBoundingClientRect().top+scrollY)}
function vaiAlMenu(){var y=inizio();if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:scrollY>y||fermo.matches?'instant':'smooth'})}
temi.onclick=function(e){var b=e.target.closest('button');if(!b)return;var t=b.dataset.t;tema=t===tema?'':t;filtra();vaiAlMenu()};
campo.onfocus=prendi;form.onpointerenter=prendi;
campo.oninput=function(){prendi();filtra();if(campo.value.trim())vaiAlMenu()};
function svuota(c,f){c.value='';f();c.focus()}
/* la lente premuta col dito o col mouse porta nel campo; Invio apre il primo risultato */
$$('.lente').forEach(function(b){b.onclick=function(e){if(!e.detail)return;e.preventDefault();var c=$('input',b.parentNode);c.focus({preventScroll:true});if(c===campo&&c.value.trim())vaiAlMenu()}});
$('.svuota',form).onclick=function(){svuota(campo,filtra)};
form.onsubmit=function(e){e.preventDefault();var a=$('.te:not([hidden])',gr);if(campo.value.trim()&&a)a.click()};
/* ---- il punto in cui si era: tema nell'indirizzo, altezza e parola nella memoria della scheda, legati a questo passo della cronologia */
var K='smc-casa',chi='';
function memoria(v){try{if(v===undefined)return JSON.parse(sessionStorage.getItem(K)||'null');sessionStorage.setItem(K,JSON.stringify(v))}catch(e){return null}}
var io=history.state&&history.state.casa||String(Date.now())+Math.random();
function stato(piu){var o={casa:io};for(var k in piu||{})o[k]=piu[k];return o}
function segno(){var e=history.state&&history.state.elenco;history.replaceState(stato(e?{elenco:1}:null),'',location.pathname+location.search+(tema?'#tema-'+tema:''))}
var att=0;function salva(){att=0;memoria({io:io,y:Math.round(scrollY),q:campo.value,t:tema,chi:chi})}
if('scrollRestoration'in history)history.scrollRestoration='manual';
function daIndirizzo(){var m=/^#tema-([a-z]+)$/.exec(location.hash);return m&&$$('button',temi).some(function(b){return b.dataset.t===m[1]})?m[1]:''}
addEventListener('pagehide',salva);
/* ---- comandi */
function scorso(){var b=document.body.classList;b.toggle('menu',stretto.matches&&scrollY>=inizio()-6);b.toggle('piccola',scrollY>60);b.toggle('stretta',(stretto.matches?temi.getBoundingClientRect().top<=61:filtri.getBoundingClientRect().top<=2))}
addEventListener('scroll',function(){scorso();if(!att)att=setTimeout(salva,150)},{passive:true});addEventListener('resize',scorso);
$('.testa a').onclick=function(e){if(altrove(e))return;e.preventDefault();scrollTo({top:0,behavior:fermo.matches?'instant':'smooth'})};
$('[data-a=cerca]').onclick=function(){prendi();campo.focus({preventScroll:true});vaiAlMenu()};
$('[data-a=caso]').onclick=function(){var v=[];try{v=JSON.parse(sessionStorage.getItem('smc-caso')||'[]')}catch(e){}var L=S.filter(function(s){return v.indexOf(s.slug)<0});if(!L.length){v=[];L=S}var s=L[Math.random()*L.length|0];v.push(s.slug);try{sessionStorage.setItem('smc-caso',JSON.stringify(v))}catch(e){}chi='';salva();location.href=s.slug+'/'};
/* ---- elenco: un passo nella cronologia, cosi' il tasto indietro lo chiude */
function evidenzia(t,q){var i=q?piano(t).indexOf(q):-1;return i<0||piano(t).length!==t.length?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))}
/* la frase in cui sta la parola, se non e' gia' nel titolo o nel luogo */
function dove(s,q){if(s.c1.indexOf(q)>=0||s.c2.indexOf(q)>=0)return evidenzia(s.luogo,q);var z=(s.righe||[]).filter(function(t){return piano(t).indexOf(q)>=0})[0];if(!z)return esc(s.luogo);var i=piano(z).indexOf(q),a=Math.max(0,z.lastIndexOf(' ',Math.max(0,i-38))),b=z.indexOf(' ',i+q.length+42);return(a?'… ':'')+evidenzia(z.slice(a,b<0?z.length:b).trim(),q)+(b<0?'':' …')}
function riempi(){var q=campoE.value.trim(),p=piano(q).split(/\s+/)[0],L=q?trova(q,''):S.filter(function(s){return!temaE||s.t===temaE}),h='';$('.svuota',el).hidden=!campoE.value;temiE.hidden=!!q;
 function voce(s){return'<li><a href="'+s.slug+'/"><b>'+evidenzia(s.titolo,p)+'</b><small>'+(q?dove(s,p):esc(s.luogo))+'</small></a></li>'}
 if(q)h='<ul>'+L.map(voce).join('')+'</ul>';else $$('button',temiE).forEach(function(b){var t=b.dataset.t;if(!t||temaE&&t!==temaE)return;h+='<h3 style="'+esc(b.getAttribute('style'))+'">'+esc(b.firstChild.textContent.trim())+'</h3><ul>'+S.filter(function(s){return s.t===t}).map(voce).join('')+'</ul>'});
 $('.conta',el).textContent=q?quante(L.length)+' con «'+q+'»':quante(L.length)+(temaE?' su '+S.length:'');voci.innerHTML=h;corre.scrollTop=0;segnaTema(temiE,temaE)}
temiE.onclick=function(e){var b=e.target.closest('button');if(!b)return;temaE=b.dataset.t===temaE?'':b.dataset.t;riempi()};
campoE.oninput=function(){prendi();riempi()};campoE.onfocus=prendi;$('.svuota',el).onclick=function(){svuota(campoE,riempi)};
$('.cerca',el).onsubmit=function(e){e.preventDefault();var a=$('a',voci);if(campoE.value.trim()&&a)a.click()};
var bE=$('[data-a=elenco]');
function mostra(si){if(si===!el.hidden)return;el.hidden=!si;bE.setAttribute('aria-expanded',si);if(si){temaE='';campoE.value='';riempi();corre.focus()}else bE.focus({preventScroll:true})}
function chiudi(){if(!el.hidden)history.back()}
bE.onclick=function(){if(el.hidden){history.pushState(stato({elenco:1}),'',location.href);mostra(true)}else chiudi()};$('#chiudi').onclick=chiudi;
addEventListener('popstate',function(){mostra(!!(history.state&&history.state.elenco));var t=daIndirizzo();if(t!==tema&&el.hidden){tema=t;filtra()}});
document.addEventListener('pointerdown',function(e){if(!el.hidden&&!el.contains(e.target)&&!e.target.closest('.comandi,#visite'))chiudi()});
function altrove(e){return e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a||altrove(e))return;
 if(el.contains(a)&&a.closest('.voci')){e.preventDefault();chi='';salva();location.replace(a.href);return}      /* la storia prende il posto dell'elenco: indietro si torna alla parete */
 if(a.matches('.te,.pz')){chi=(a.matches('.te')?'.te':'.pz')+'[href="'+a.getAttribute('href')+'"]';salva()}});
/* il contorno del fuoco si vede solo a chi usa la tastiera */
addEventListener('keydown',function(e){if(e.key!=='Escape')R.classList.add('tasti');if(e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Escape'){if(!el.hidden)chiudi();else if(campo.value){svuota(campo,filtra)}}else if(e.key==='/'&&el.hidden&&e.target.tagName!=='INPUT'){e.preventDefault();$('[data-a=cerca]').click()}},true);
addEventListener('pointerdown',function(){R.classList.remove('tasti')},true);
function rimetti(q){var a=q&&$(q);if(a&&!a.hidden)a.focus({preventScroll:true})}
/* tornando indietro il browser puo' ridare la pagina com'era: basta chiudere l'elenco */
addEventListener('pageshow',function(e){if(!e.persisted)return;var si=!!(history.state&&history.state.elenco);if(!si&&!el.hidden){el.hidden=true;bE.setAttribute('aria-expanded',false)}rimetti(chi)});
var m=memoria(),t0=daIndirizzo(),torna=m&&history.state&&history.state.casa===m.io;
if(torna){tema=m.t;campo.value=m.q;if(m.q){ripresa=m.y;prendi()}}else{campo.value='';tema=t0}
filtra();if(torna){rimetti(m.chi);chi=m.chi}
/* Safari puo' arrivare qui prima del foglio di stile: le misure sarebbero sbagliate, quindi ci si sposta quando c'e' */
function posto(){if(torna)scrollTo(0,m.y);else if(tema)scrollTo(0,inizio());scorso()}
if(getComputedStyle(R).getPropertyValue('--striscia'))posto();else $('link[rel=stylesheet]').addEventListener('load',function(){requestAnimationFrame(posto)});
if(history.state.elenco)mostra(true);scorso();
window.CASA={inizio:inizio,storie:S}})();
