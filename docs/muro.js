/* La pagina di una storia: il racconto e, al secondo tocco, il foglio vero del volume disegnato sulla parete.
   La parete da girare non c'e' piu' (la pagina iniziale e' in casa.js): qui resta quello che serve per volare dallo strappo alla riga e ritorno. */
(function(){
'use strict';
var NOME='Strano ma censito',D=window.DATI,BASE=new URL('.',document.currentScript.src).pathname,CELLE,TEL=null,TOCCO=matchMedia('(pointer:coarse)').matches,S=D.storie,CW=D.cw,CH=D.ch,X0=D.x0,Y0=D.y0,W=D.w,H=D.h,AW=60,AH=80;
var $=function(q,e){return(e||document).querySelector(q)},$$=function(q,e){return[].slice.call((e||document).querySelectorAll(q))};
var tela=$('#tela'),g=tela.getContext('2d'),ap=$('#aperta'),corre=$('#corre'),didas=$('#didascalia'),lente=$('#lente'),art=[];
var fermo=matchMedia('(prefers-reduced-motion:reduce)').matches,vw,vh,dpr,k0,cam={x:720,y:450,k:1},base=null,sporco=true;
var att=-1,fase='',corsa=null,squarcio=null,vel=null,moti=[];
var im={},ordine={},partita=false,SOGLIA=80;
/* dopo il primo passo l'indirizzo cambia: tutto quello che nella pagina e' scritto in modo relativo si fissa subito */
$$('a[href],link[rel*=icon]').forEach(function(a){a.href=a.href});$$('img[loading=lazy]').forEach(function(e){if(!e.complete)e.src=e.src});
S.forEach(function(s,i){var a=document.getElementById('s-'+s.id);if(a)art[i]=a});
function articolo(i){if(!art[i]){corre.insertAdjacentHTML('beforeend',D.testi[i].replace(/\{B\}/g,BASE));art[i]=corre.lastElementChild}if(!art[i].pronto){art[i].pronto=1;arma(art[i])}return art[i]}
function src(n){return BASE+'img/'+n}
function carica(n,cb){if(im[n]){if(cb&&im[n].ok)cb();return im[n]}var u=src(n);if(!u)return null;var i=new Image();im[n]=i;i.onload=function(){function s(){i.ok=1;sporco=true;if(cb)cb()}function z(){if(window.createImageBitmap&&/^(b|bt|f)\/|^s\/\d+-\d/.test(n))createImageBitmap(i).then(function(b){i.bm=b;s()},s);else s()}i.decode?i.decode().then(z,z):z()};i.src=u;return i}
/* ogni immagine ha piu' misure (dalla piccola alla grande): si chiede quella che basta e intanto si mostra la migliore gia' arrivata */
function misureDi(d,n){if(d==='f')return D.fig[n][3].map(function(w){return[w,'f/'+n+'-'+w+'.webp']}).concat([[D.fig[n][0],'f/'+n+'.webp']]);
 if(d==='s')return[160,360,540].map(function(w){return[w,'s/'+n+'-'+w+'.webp']}).concat([[1800,'s/'+n+'.webp']]);return[[D.bp[d],d+'/'+n+'-p.webp'],[1.5,d+'/'+n+'.webp']]}
var scale={};function scala(d,n){return scale[d+n]||(scale[d+n]=misureDi(d,n))}
function basta_(l,px,q){for(var j=0;j<l.length-1;j++)if(l[j][0]>=px*q)return j;return l.length-1}
function quale(d,n,px){var l=scala(d,n),j=basta_(l,px,d==='s'?.8:.85),i,k;if(!volo())carica(l[j][1]);for(k=j;k<l.length;k++)if((i=im[l[k][1]])&&i.ok)return i;for(k=j-1;k>=0;k--)if((i=im[l[k][1]])&&i.ok)return i;return null}
function volo(){return!!corsa}
function lerp(a,b,t){return a+(b-a)*t}
function liscia(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function due(n){return('00'+n).slice(-3)}
/* geometria di ogni storia */
S.forEach(function(s){s.pc={posto:s.posto,pagina:s.pagina,figure:s.figure,poli:s.poli,img:s.img,box:s.box}});
/* due disposizioni delle stesse storie: larga per computer e tavoletta, a tre colonne strette per il telefono */
function disponi(tel){if(TEL===tel)return;TEL=tel;var d=tel?D.tel:D;X0=d.x0;Y0=d.y0;W=d.w;H=d.h;CELLE=d.celle;ordine={};d.ordine.forEach(function(p,j){ordine[p]=j});
S.forEach(function(s,i){var v=tel?d.storie[i]:s.pc;['posto','pagina','figure','poli','img','box','mezzo'].forEach(function(n){s[n]=v[n]});s.bd=tel?'bt':'b';
 s.i=i;s.pw=s.pagina[2];s.ph=s.pw*s.dim[1]/s.dim[0];s.px=s.posto[0]+s.pagina[0]-s.pw/2;s.py=s.posto[1]+s.pagina[1]-s.ph/2;
 var u=[1,1,0,0];s.righe.forEach(function(q){u=[Math.min(u[0],q[0]),Math.min(u[1],q[1]),Math.max(u[2],q[2]),Math.max(u[3],q[3])]});s.u=u;
 s.ax=s.px+(u[0]+u[2])/2*s.pw;s.ay=s.py+(u[1]+u[3])/2*s.ph;s.sc=1;s.acc=1;s.via=null;
 /* il centro dello strappo piu' grande: da li' si allarga il colore */
 var gr=0;s.poli.forEach(function(P){var a=P.map(function(q){return q[0]}),b=P.map(function(q){return q[1]}),x0=Math.min.apply(0,a),x1=Math.max.apply(0,a),y0=Math.min.apply(0,b),y1=Math.max.apply(0,b);if((x1-x0)*(y1-y0)>gr){gr=(x1-x0)*(y1-y0);s.cx=s.posto[0]+(x0+x1)/2;s.cy=s.posto[1]+(y0+y1)/2;s.cr=Math.min(x1-x0,y1-y0)*.36}});
 function poli(P){var p=new Path2D();P.forEach(function(q,j){j?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])});p.closePath();return p}
 s.fp=s.poli.map(poli);
 s.fig=s.figure.map(function(f){var d=D.fig[f[0]],w=f[3],h=w*d[1]/d[0],c=null;
  if(f[5]!==null){c=new Path2D();s.fp.forEach(function(p){c.addPath(p)});
   var a=f[5]*Math.PI/180,dx=Math.cos(a),dy=-Math.sin(a),nx=-dy,ny=dx,m=f[6],B=4000;
   var q=[[dx*m-nx*B,dy*m-ny*B],[dx*(m+B)-nx*B,dy*(m+B)-ny*B],[dx*(m+B)+nx*B,dy*(m+B)+ny*B],[dx*m+nx*B,dy*m+ny*B]];c.addPath(poli(q))}
  return{n:f[0],x:f[1],y:f[2],w:w,h:h,g:f[4]*Math.PI/180,clip:c}})});
base=null;if(partita)carica(d.atlante,componi)}
/* misure */
function misura(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);tela.width=vw*dpr;tela.height=vh*dpr;
 disponi(vw<=700);k0=TEL?Math.max(.72,Math.min(vw/390,1.25,(vh-116)/650)):Math.max(.85,Math.min(vw/1440,vh/900));if(vw/k0>1700)k0=vw/1700;
 moti=moti.filter(function(m){return m!==corsa});corsa=null;if(fase==='foglio'){sotto=TEL?didas.offsetHeight:0;cam=riga(att);accendi()}sporco=true}
function vicino(s){return{x:s.posto[0],y:s.posto[1]+(TEL?s.mezzo-18/k0:0),k:k0}}
/* le immagini che si vedranno in un punto della parete: si chiedono prima di arrivarci */
function servono(q){var v=[];function dentro(x,y,w,h){x=(x-q.x)*q.k+vw/2;y=(y-q.y)*q.k+vh/2;return x<=vw&&y<=vh&&x+w*q.k>=0&&y+h*q.k>=0}function una(d,n,px){var l=scala(d,n);v.push(l[basta_(l,px,d==='s'?.8:.85)][1])}
 CELLE.forEach(function(e){if(CW*e[2]*q.k*dpr>SOGLIA&&dentro(e[0]*CW,e[1]*CH,CW*e[2],CH*e[2]))v.push('m/'+due(e[3])+'.webp')});
 S.forEach(function(s){if(dentro(s.px,s.py,s.pw,s.ph))una('s',s.n,s.pw*q.k*dpr);if(dentro(s.posto[0]+s.box[0],s.posto[1]+s.box[1],s.box[2]-s.box[0],s.box[3]-s.box[1])){una(s.bd,s.id,q.k*dpr);s.fig.forEach(function(f){una('f',f.n,f.w*q.k*dpr)})}});return v}
function riga(i){var s=S[i],uw=(s.u[2]-s.u[0])*s.pw,uh=(s.u[3]-s.u[1])*s.ph;if(!TEL){var a=(s.righe[0][3]-s.righe[0][1])*s.ph;return{x:s.ax,y:s.ay,k:Math.max(Math.min(vw*.64/uw,vh*.5/uh,2500/s.pw),Math.min(12/a,vw*.92/uw))}}      /* mai righe piu' basse di 12 punti, se ci stanno in larghezza */
 /* telefono: conta l'altezza delle lettere; se la riga non ci sta tutta si inquadra il pezzo piu' lungo, il resto si trova con il dito */
 var q=s.righe[0],r=17/((q[3]-q[1])*s.ph),k=Math.max(r,Math.min(vw*.9/uw,r*1.2)),f=vw/k*.95/s.pw,x=s.u[0]-.012,m=-1,j;
 if(uw*k<=vw*.92)x=(s.u[0]+s.u[2])/2-f/2;else for(j=s.u[0]-.012;j<=Math.max(s.u[0],s.u[2]-f)+.02;j+=.01){var n=0;s.righe.forEach(function(q){n+=Math.max(0,Math.min(q[2],j+f)-Math.max(q[0],j))});if(n>m+.004){m=n;x=j}}
 return sulFoglio(s,{x:s.px+(x+f/2)*s.pw,y:s.ay+sotto/2/k,k:k})}
/* la pagina vera non esce dallo schermo; con il dito (c'e' b) si puo' tirare un poco oltre il bordo, cosi' risponde anche quando ci sta quasi tutta */
var sotto=0;function sulFoglio(s,c,b){var m=(b?Math.max(16,vw*.12):16)/c.k,w=vw/2/c.k,x0=s.px-m+w,x1=s.px+s.pw+m-w,y0=s.py-m+vh/2/c.k,y1=s.py+s.ph+m-(vh/2-sotto)/c.k,r=b||c;if(x0>x1)x0=x1=(x0+x1)/2;if(y0>y1)y0=y1=(y0+y1)/2;if(b){x0=Math.min(x0,b.x);x1=Math.max(x1,b.x);y0=Math.min(y0,b.y);y1=Math.max(y1,b.y)}
 return{x:Math.max(x0,Math.min(x1,c.x)),y:Math.max(y0,Math.min(y1,c.y)),k:c.k}}
function tieni(){if(fase!=='foglio'){limita();return}var s=S[att],r=riga(att);cam.k=Math.max(Math.min(r.k,vw*.94/s.pw),Math.min(Math.max(r.k*2.2,vw*2/s.pw),cam.k));cam=sulFoglio(s,cam,r)}
function componi(){var a=im[(TEL?D.tel:D).atlante];if(!a||!a.ok)return;base=document.createElement('canvas');base.width=W/CW*AW;base.height=H/CH*AH;var c=base.getContext('2d');c.imageSmoothingQuality='high';
 CELLE.forEach(function(q){var p=ordine[q[3]];c.drawImage(a,p%D.col*AW,(p/D.col|0)*AH,AW,AH,(q[0]*CW-X0)/CW*AW,(q[1]*CH-Y0)/CH*AH,AW*q[2],AH*q[2])});sporco=true}
function sx(x){return(x-cam.x)*cam.k+vw/2}function sy(y){return(y-cam.y)*cam.k+vh/2}
/* disegno */
function pagina(s,k){var x=sx(s.px),y=sy(s.py),w=s.pw*k,h=s.ph*k;if(x>vw||y>vh||x+w<0||y+h<0)return;
 var c=Math.round(lerp(226,255,s.i===att?liscia(k0,riga(s.i).k*.85,k):0));g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+1.5*k,y+2*k,w,h);g.fillStyle='rgb('+c+','+c+','+c+')';g.fillRect(x,y,w,h);
 var p=quale('s',s.n,w*dpr);g.globalCompositeOperation='multiply';if(p)g.drawImage(p.bm||p,x,y,w,h);
 g.fillStyle=s.colore;g.beginPath();var n=s.righe.length;s.righe.forEach(function(a,j){var l=Math.max(0,Math.min(1,s.acc*n-j));if(!l)return;var ax=x+a[0]*w-.004*w,bx=lerp(ax,x+a[2]*w+.004*w,l),ay=y+a[1]*h,by=y+a[3]*h,e=Math.min(4,(by-ay)*.14);
  g.moveTo(ax+e,ay);g.lineTo(bx+e,ay);g.lineTo(bx-e,by);g.lineTo(ax-e,by);g.closePath()});g.fill();g.globalCompositeOperation='source-over'}
function scoppio(s,k){if(s.sc<=.001)return;var b=s.img,z=k*s.sc,ox=sx(lerp(s.ax,s.posto[0],s.sc)),oy=sy(lerp(s.ay,s.posto[1],s.sc));
 if(ox+s.box[2]*z<0||ox+s.box[0]*z>vw||oy+s.box[3]*z<0||oy+s.box[1]*z>vh)return;
 var i=quale(s.bd,s.id,k*dpr);if(!i)return;g.save();g.translate(ox,oy);g.scale(z,z);g.drawImage(i.bm||i,b[0],b[1],b[2],b[3]);
 s.fig.forEach(function(f){if(s.via&&s.via[f.n])return;var q=quale('f',f.n,f.w*k*dpr);if(!q)return;g.save();if(f.clip)g.clip(f.clip);g.translate(f.x,f.y);g.rotate(f.g);g.drawImage(q.bm||q,-f.w/2,-f.h/2,f.w,f.h);g.restore()});g.restore()}
function disegna(){var k=cam.k;g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#c9c9c9';g.fillRect(0,0,vw,vh);if(!base)return;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(!(squarcio&&squarcio.pieno)){
 g.drawImage(base,sx(X0),sy(Y0),W*k,H*k);
 CELLE.forEach(function(q){var n=(CW*q[2]*k*dpr-SOGLIA)/16;if(n<=0)return;var x=sx(q[0]*CW),y=sy(q[1]*CH),w=CW*q[2]*k,h=CH*q[2]*k;if(x>vw||y>vh||x+w<0||y+h<0)return;var m='m/'+due(q[3])+'.webp';m=volo()?im[m]:carica(m);if(m&&m.ok){g.globalAlpha=Math.min(1,n);g.drawImage(m.bm||m,x,y,w+.4,h+.4)}});g.globalAlpha=1;
 S.forEach(function(s){if(s.i!==att)pagina(s,k)});S.forEach(function(s){if(s.i!==att)scoppio(s,k)});
 if(att>=0){var d=liscia(k0,riga(att).k*.9,k)*.62;if(d){g.fillStyle='rgba(40,40,40,'+d+')';g.fillRect(0,0,vw,vh)}pagina(S[att],k);scoppio(S[att],k)}}
 if(squarcio)strappa(squarcio)}
/* lo squarcio che si allarga dalla riga fino a riempire lo schermo */
var orlo=(function(){var p=new Path2D();D.squarcio.poli.forEach(function(q,j){j?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])});p.closePath();return p})();
function strappa(q){if(q.pieno){g.fillStyle=q.colore;g.fillRect(0,0,vw,vh);return}if(q.R<2)return;var z=q.R/D.squarcio.r,b=D.squarcio.img,i=carica('squarcio.webp');
 g.save();g.translate(q.x,q.y);g.scale(z,z);g.fillStyle=q.colore;g.fill(orlo);if(i&&i.ok)g.drawImage(i.bm||i,b[0],b[1],b[2],b[3]);g.restore()}
function lontano(q){return Math.max(Math.hypot(q.x,q.y),Math.hypot(vw-q.x,q.y),Math.hypot(q.x,vh-q.y),Math.hypot(vw-q.x,vh-q.y))*1.02}
/* tempo */
function muovi_(ms,f,fine,rit){var m={t0:performance.now()+(rit||0),ms:ms,f:f,fine:fine};if(fermo||ms<=0){f(1);sporco=true;if(fine)fine();return m}moti.push(m);return m}
function ferma(){moti=[];corsa=null}
function giro(t){if(moti.length){var via=moti;moti=[];var fatti=[];via.forEach(function(m){var p=(t-m.t0)/m.ms;if(p<0){moti.push(m);return}p=Math.min(1,p);m.f(p);if(p<1)moti.push(m);else if(m.fine)fatti.push(m)});sporco=true;fatti.forEach(function(m){m.fine()})}
 if(vel){cam.x-=vel.x/cam.k;cam.y-=vel.y/cam.k;vel.x*=.92;vel.y*=.92;tieni();if(Math.hypot(vel.x,vel.y)<.3)vel=null;sporco=true}
 if(sporco){sporco=false;disegna()}requestAnimationFrame(giro)}
function dentroFuori(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}
/* volo continuo: van Wijk e Nuij, "Smooth and efficient zooming and panning" */
function traccia(a,b){var u0=a.x,v0=a.y,w0=vw/a.k,w1=vw/b.k,dx=b.x-u0,dy=b.y-v0,d2=dx*dx+dy*dy,ro=1.25,L;
 if(d2<1e-3){L=Math.log(w1/w0)/ro;return{L:Math.abs(L),f:function(s){return{x:u0+s*dx,y:v0+s*dy,k:vw/(w0*Math.exp(ro*s*L))}}}}
 var d1=Math.sqrt(d2),r2=ro*ro,b0=(w1*w1-w0*w0+r2*r2*d2)/(2*w0*r2*d1),b1=(w1*w1-w0*w0-r2*r2*d2)/(2*w1*r2*d1),q0=Math.log(Math.sqrt(b0*b0+1)-b0),q1=Math.log(Math.sqrt(b1*b1+1)-b1);L=(q1-q0)/ro;
 return{L:Math.abs(L),f:function(t){var s=t*L,co=Math.cosh(q0),u=w0/(r2*d1)*(co*Math.tanh(ro*s+q0)-Math.sinh(q0));return{x:u0+u*dx,y:v0+u*dy,k:vw/(w0*co/Math.cosh(ro*s+q0))}}}}
function vai(b,ms,fine){vel=null;if(partita)servono(b).forEach(function(n){carica(n)});if(corsa)moti=moti.filter(function(m){return m!==corsa});var t=traccia(cam,b);corsa=muovi_(ms||Math.max(380,Math.min(1900,t.L*560)),function(p){cam=p>=1?{x:b.x,y:b.y,k:b.k}:t.f(dentroFuori(p))},function(){corsa=null;if(fine)fine()})}
function limita(){var mn=Math.max(vw/W,vh/H);cam.k=Math.max(mn,Math.min(fase===''?k0*2.4:99,cam.k));var a=vw/2/cam.k,b=vh/2/cam.k;cam.x=Math.max(X0+a,Math.min(X0+W-a,cam.x));cam.y=Math.max(Y0+b,Math.min(Y0+H-b,cam.y))}
function zoom(f,x,y){if(corsa){moti=moti.filter(function(m){return m!==corsa});corsa=null}var wx=cam.x+(x-vw/2)/cam.k,wy=cam.y+(y-vh/2)/cam.k;cam.k*=f;tieni();cam.x=wx-(x-vw/2)/cam.k;cam.y=wy-(y-vh/2)/cam.k;tieni();sporco=true}
/* due piani: la storia (due-rane/) e la pagina vera del volume (due-rane/#pagina); sotto c'e' la pagina iniziale, che e' un'altra pagina.
   nella cronologia ogni voce ricorda quanti passi ha sotto di se' (p): cosi' Esc, i bottoni e il tasto indietro fanno la stessa strada */
var risale=null,scorso=0,daDove=null;
function passi(){return history.state&&history.state.p||0}
function indirizzo(i,f){return BASE+(i<0?'':S[i].slug+'/'+(f?'#pagina':''))}
function dove(){var p=location.pathname.slice(BASE.length).split('/')[0],i=S.findIndex(function(s){return s.slug===p});return{i:i,f:i>=0&&location.hash==='#pagina'}}
function scendi(i,f){history.pushState({p:passi()+1},'',indirizzo(i,f));leggi()}
function sali(i,f,n){if(risale)return;var p=Math.min(n,passi());if(p){risale={i:i,f:f};history.go(-p)}else{history.pushState({p:0},'',indirizzo(i,f));leggi()}}
function apriPagina(da){if(fase!=='storia'||risale||ap.classList.contains('nasce'))return;daDove=da;scendi(att,true)}
function allaStoria(){sali(att,false,1)}
/* alla parete si torna indietro, cosi' si ritrova il punto da cui si era partiti; chi e' arrivato dritto qui la apre dall'inizio */
function allaParete(){var n=fase==='foglio'?2:1;if(passi()<n){location.href=BASE;return}var o=setTimeout(function(){location.href=BASE},3000);['beforeunload','pagehide'].forEach(function(n){addEventListener(n,function(){clearTimeout(o)},{once:true})});history.go(-n)}
if(!history.state&&history.length>1&&document.referrer.split(/[?#]/)[0]===location.origin+BASE)history.replaceState({p:1},'');
/* porta la vista dove dice l'indirizzo */
function leggi(){var h=dove(),i=h.i,f=h.f;
 if(i<0||i===att&&f===(fase==='foglio'))return;
 if(i===att)f?vola():rientra();else f?foglio(i):apri(i)}
function entra(i){ferma();S.forEach(function(s){s.sc=1;s.acc=1;s.via=null});posate();att=i;vel=null;didas.hidden=true;ap.classList.remove('nasce','larga','parole');sporco=true}
/* la pagina intera del volume si scarica solo quando si sta per guardarla; una sola per volta */
var grande=null;function piena(i){var n='s/'+S[i].n+'.webp';if(grande===n)return;if(grande&&im[grande])im[grande].bm=null;grande=n;carica(n,function(){if(window.createImageBitmap&&grande===n)createImageBitmap(im[n]).then(function(b){if(grande===n)im[n].bm=b},function(){})})}
/* da dove si parte per volare alla pagina: lo strappo della storia, visto da vicino */
function partenza(){var v=cam,f=fase,b;cam=vicino(S[att]);fase='';limita();fase=f;b=cam;cam=v;return b}
var ROSA=[255,110,168];function stinge(s,p){var a=parseInt(s.colore.slice(1),16),b=[a>>16,a>>8&255,a&255];return'rgb('+b.map(function(v,j){return Math.round(lerp(ROSA[j],v,Math.max(0,Math.min(1,p))))})+')'}
function mostra(i,y){articolo(i);art.forEach(function(a,j){a.hidden=j!==i});var n=S.length;$('#prec').href=indirizzo((i+n-1)%n);$('#succ').href=indirizzo((i+1)%n);ap.style.setProperty('--f',S[i].colore);ap.hidden=false;corre.scrollTop=y||0;titola(i);ap.style.setProperty('--sb',corre.offsetWidth-corre.clientWidth+'px');vesti(i)}
function titola(i){document.title=S[i].titolo+' – '+NOME;var l=$('link[rel=canonical]');if(l)l.href=D.casa+S[i].slug+'/'}
/* le figure del racconto: prima quella gia' arrivata per la parete, poi la misura giusta */
function vesti(i){$$('.fig img',art[i]).forEach(function(e){if(e.getAttribute('src'))return;var l=scala('f',e.dataset.n),j=basta_(l,e.offsetWidth*dpr,.85),n=l[j][1],k,q;if(!(im[n]&&im[n].ok))for(k=l.length-1;k>=0;k--)if((q=im[l[k][1]])&&q.ok){e.src=src(l[k][1]);var o=new Image();o.onload=function(){e.src=o.src};o.src=src(n);return}e.src=src(n)})}
function fuoco(e){e.focus({preventScroll:true})}
/* la storia subito, senza movimento */
function apri(i){articolo(i);entra(i);fase='storia';squarcio={pieno:true,colore:S[i].colore};mostra(i);fuoco(art[i])}
/* le figure tornano dalla storia allo strappo */
function posate(){$$('.fig img').forEach(function(e){e.getAnimations&&e.getAnimations().forEach(function(a){a.cancel()})})}
function trasloca(i,q,vede,ms){var s=S[i],k=cam.k;s.via={};$$('.fig img',art[i]).forEach(function(e){var b=e.getBoundingClientRect(),r=getComputedStyle(e).getPropertyValue('--g'),f=vede&&s.fig.filter(function(f){return f.n===e.dataset.n})[0],dx=q.x,dy=q.y,z=.05,g0=r;
  if(f){s.via[f.n]=1;dx=sx(s.posto[0]+f.x);dy=sy(s.posto[1]+f.y);z=f.w*k/e.offsetWidth;g0=f.g*180/Math.PI+'deg'}
  var A={transform:'translate('+(dx-b.x-b.width/2)+'px,'+(dy-b.y-b.height/2)+'px) scale('+z+') rotate('+g0+')'},B={transform:'translate(0px,0px) scale(1) rotate('+r+')'};
  e.animate([B,A],{duration:ms,fill:'both',easing:'cubic-bezier(.4,0,.3,1)'})})}
/* il colore si richiude nello strappo e le figure tornano sulla parete */
function richiudi(i,ms){var s=S[i],x=sx(s.cx),y=sy(s.cy),vede=x>0&&x<vw&&y>0&&y<vh,q={x:Math.max(0,Math.min(vw,x)),y:Math.max(0,Math.min(vh,y)),colore:s.colore,R:0},M=lontano(q),R0=vede?s.cr*cam.k:8;q.R=M;squarcio=q;
 ap.classList.add('nasce','larga');trasloca(i,q,vede,ms);
 muovi_(ms,function(p){q.R=M*Math.pow(R0/M,p);if(vede)q.colore=stinge(s,(1-p)*8)},function(){squarcio=null;s.via=null;ap.hidden=true;ap.classList.remove('nasce','larga');posate()})}
/* dalla storia alla pagina vera: il colore si richiude nello strappo, le figure rientrano, si vola fino alla riga */
function sotto_(i){$('#vol').textContent=S[i].volume;didas.hidden=false;sotto=TEL?didas.offsetHeight:0;fuoco($('#rientra'))}
function vola(){var i=att,s=S[i];scorso=corre.scrollTop;entra(i);parte();piena(i);cam=partenza();fase='foglio';sotto_(i);
 if(fermo){ap.hidden=true;squarcio=null;s.sc=0;s.acc=1;cam=riga(i);return}
 s.acc=0;richiudi(i,380);
 muovi_(420,function(p){s.sc=1-p*p*(2.2*p-1.2)},function(){s.sc=0},400);
 vai(riga(i),0,accendi);corsa.t0+=520}
/* la pagina vera aperta da un indirizzo diretto */
function foglio(i){entra(i);parte();piena(i);scorso=0;daDove=null;fase='foglio';squarcio=null;ap.hidden=true;S[i].sc=0;S[i].acc=0;sotto_(i);cam=riga(i);accendi()}
function accendi(){var s=S[att];s.sc=0;if(s.acc<1)muovi_(380+s.righe.length*190,function(p){s.acc=p})}
/* dalla pagina vera alla storia: la pagina si squarcia dalla riga e le figure saltano fuori */
function rientra(){articolo(att);var i=att,s=S[i];entra(i);fase='storia';var e=daDove||$('.vera',art[i]);daDove=null;
 if(fermo){squarcio={pieno:true,colore:s.colore};mostra(i,scorso);fuoco(e);return}
 s.sc=0;var q={x:Math.max(0,Math.min(vw,sx(s.ax))),y:Math.max(0,Math.min(vh,sy(s.ay))),R:0,colore:s.colore},M=lontano(q);squarcio=q;mostra(i,scorso);ap.classList.add('nasce');fuoco(e);
 $$('.fig img',art[i]).forEach(function(e,j){var b=e.getBoundingClientRect(),r=getComputedStyle(e).getPropertyValue('--g'),dx=q.x-b.x-b.width/2,dy=q.y-b.y-b.height/2;
  e.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.03) rotate('+r+')'},{transform:'translate('+dx*-.03+'px,'+dy*-.05+'px) scale(1.07) rotate('+r+')',offset:.68,easing:'ease-in-out'},{transform:'rotate('+r+')'}],{duration:820,delay:90+j*70,fill:'backwards',easing:'cubic-bezier(.2,.75,.3,1)'})});
 muovi_(720,function(p){q.R=M*(p<.35?.32*Math.pow(p/.35,.6):.32+.68*Math.pow((p-.35)/.65,2))},function(){q.pieno=true;s.sc=1;ap.classList.remove('nasce')})}
function altra(d){if(risale)return;var j=(att+d+S.length)%S.length;history.replaceState({p:passi()},'',indirizzo(j,false));apri(j);if(!fermo)$$('.fig img',art[j]).forEach(function(e,n){var r=getComputedStyle(e).getPropertyValue('--g');e.animate([{transform:'translateY(60px) scale(.8) rotate('+r+')'},{transform:'scale(1.04) rotate('+r+')',offset:.6},{transform:'rotate('+r+')'}],{duration:420,delay:n*40,fill:'backwards'})})}
/* pagina ingrandita */
function altrove(e){return e.ctrlKey||e.metaKey||e.shiftKey||e.altKey}
var pg=null,grandina=document.createElement('img');grandina.alt='Pagina del volume ingrandita';function chiudiLente(){lente.hidden=true;ap.inert=false;if(pg)pg.focus()}
/* quello che si puo' toccare dentro una storia */
function arma(r){var i=art.indexOf(r),v=$('.vera',r);function pronta(e){e.addEventListener('pointerenter',function(){piena(i)});e.addEventListener('pointerdown',function(){piena(i)});e.addEventListener('focus',function(){if(document.documentElement.classList.contains('tasti'))piena(i)})}
 v.onclick=function(e){if(altrove(e))return;e.preventDefault();apriPagina(v)};pronta(v);
 $$('.fig img',r).forEach(function(e){e.onclick=function(v){if(v.detail<2)apriPagina(null)};pronta(e)});
 $$('.ritaglio',r).forEach(function(b){if(b.classList.contains('stessa')){b.onclick=function(){apriPagina(b)};pronta(b)}else b.onclick=function(){pg=b;grandina.src=$('img',b).src;$('div',lente).appendChild(grandina);lente.hidden=false;ap.inert=true;$('button',lente).focus()}})}
$('button',lente).onclick=chiudiLente;
function porta(q,f){$(q).onclick=function(e){if(altrove(e))return;e.preventDefault();f()}}
porta('#prec',function(){altra(-1)});porta('#succ',function(){altra(1)});porta('#parete',allaParete);$('#torna').onclick=allaParete;$('#rientra').onclick=allaStoria;
/* sulla pagina vera: un dito la sposta, due la ingrandiscono */
var mezzo=null,dita={},mosso=false,ult=null,dist=0;function dito(){return Object.keys(dita).length}
function giu(e){if(e.button||fase!=='foglio'||e.pointerType==='mouse')return;if(!dito()&&corsa){moti=moti.filter(function(m){return m!==corsa});corsa=null}if(S[att].acc<1&&!moti.length)accendi();dita[e.pointerId]=[e.clientX,e.clientY];mosso=false;vel=null;ult={x:e.clientX,y:e.clientY,t:e.timeStamp,vx:0,vy:0,ox:e.clientX,oy:e.clientY};dist=0}
addEventListener('pointermove',function(e){if(!dita[e.pointerId])return;
 dita[e.pointerId]=[e.clientX,e.clientY];var n=Object.keys(dita);if(n.length>1){var a=dita[n[0]],b=dita[n[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(dist){cam.x-=(mx-mezzo[0])/cam.k;cam.y-=(my-mezzo[1])/cam.k;zoom(d/dist,mx,my)}mezzo=[mx,my];dist=d;mosso=true;return}
 var dx=e.clientX-ult.x,dy=e.clientY-ult.y;if(!mosso&&Math.hypot(e.clientX-ult.ox,e.clientY-ult.oy)<10)return;if(!mosso){mosso=true;if(corsa){moti=moti.filter(function(m){return m!==corsa});corsa=null}}
 cam.x-=dx/cam.k;cam.y-=dy/cam.k;tieni();ult.vx=.6*dx+.4*ult.vx;ult.vy=.6*dy+.4*ult.vy;ult.x=e.clientX;ult.y=e.clientY;ult.t=e.timeStamp;sporco=true});
function lascia(e){if(!dita[e.pointerId])return;delete dita[e.pointerId];dist=0;if(!mosso)return;
 var r=dita[Object.keys(dita)[0]];if(r){ult.x=ult.ox=r[0];ult.y=ult.oy=r[1];ult.vx=ult.vy=0}else if(!fermo&&e.timeStamp-ult.t<60)vel={x:ult.vx,y:ult.vy};if(!dito())mosso=false}
tela.addEventListener('pointerdown',giu);addEventListener('pointerup',lascia);addEventListener('pointercancel',lascia);
/* il contorno del fuoco si vede solo a chi usa la tastiera */
addEventListener('keydown',function(){document.documentElement.classList.add('tasti')},true);addEventListener('pointerdown',function(){document.documentElement.classList.remove('tasti')},true);
addEventListener('keydown',function(e){if(e.ctrlKey||e.altKey||e.metaKey)return;var k=e.key;
 if(!lente.hidden){if(k==='Escape')chiudiLente();return}
 if(fase==='storia'){if(k==='Escape')allaParete();else if(k==='ArrowRight')altra(1);else if(k==='ArrowLeft')altra(-1);return}
 if(fase==='foglio'&&k==='Escape')allaStoria()});
addEventListener('popstate',function(){if(risale){var r=risale;risale=null;var d=dove();if(d.i!==r.i||d.f!==r.f)history.pushState({p:0},'',indirizzo(r.i,r.f))}leggi()});addEventListener('resize',misura);
/* la parete si carica con calma, quando il racconto c'e' gia' */
function parte(){if(partita)return;partita=true;carica((TEL?D.tel:D).atlante,componi);setTimeout(function(){carica('squarcio.webp')},2500)}
misura();leggi();document.documentElement.classList.remove('foglio');
if(fase==='storia'){var poi=function(){setTimeout(function(){if(partita)return;parte();if(fase==='storia')servono(partenza()).forEach(function(n){carica(n)})},1200)};document.readyState==='complete'?poi():addEventListener('load',poi)}
requestAnimationFrame(giro);
window.PRONTO=function(){return(fase==='storia'||!!base)&&!moti.length&&!sporco&&Object.keys(im).every(function(n){return im[n].ok})};window.STATO=function(){return{fase:fase,att:att,cam:cam,acc:att<0?0:S[att].acc}};
})();
