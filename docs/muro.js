(function(){
'use strict';
var NOME='Strano ma censito',D=window.DATI,BASE=new URL('.',document.currentScript.src).pathname,CELLE,TEL=null,TOCCO=matchMedia('(pointer:coarse)').matches,S=D.storie,CW=D.cw,CH=D.ch,X0=D.x0,Y0=D.y0,W=D.w,H=D.h,AW=60,AH=80;
var $=function(q,e){return(e||document).querySelector(q)},$$=function(q,e){return[].slice.call((e||document).querySelectorAll(q))};
var tela=$('#tela'),g=tela.getContext('2d'),muro=$('#muro'),ap=$('#aperta'),corre=$('#corre'),didas=$('#didascalia'),elenco=$('#elenco'),lente=$('#lente'),voci,art=[];
var fermo=matchMedia('(prefers-reduced-motion:reduce)').matches,vw,vh,dpr,k0,cam={x:720,y:450,k:1},base=null,sporco=true;
var att=-1,su=-1,fase='muro',corsa=null,camPrima=null,squarcio=null,vel=null,avvio=null,moti=[],tace=false;
var im={},ordine={},partita=false,SOGLIA=80;
/* dopo il primo passo l'indirizzo cambia: tutto quello che nella pagina e' scritto in modo relativo si fissa subito */
$$('a[href],link[rel*=icon]').forEach(function(a){a.href=a.href});$$('img[loading=lazy]').forEach(function(e){if(!e.complete)e.src=e.src});
if(!muro.firstElementChild)muro.innerHTML=D.voci.replace(/\{B\}/g,BASE);voci=$$('a',muro);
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
function volo(){return!!(avvio||corsa)}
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
 s.ax=s.px+(u[0]+u[2])/2*s.pw;s.ay=s.py+(u[1]+u[3])/2*s.ph;s.sc=1;s.hv=0;s.acc=1;s.via=null;
 /* il centro dello strappo piu' grande: da li' si allarga il colore */
 var gr=0;s.poli.forEach(function(P){var a=P.map(function(q){return q[0]}),b=P.map(function(q){return q[1]}),x0=Math.min.apply(0,a),x1=Math.max.apply(0,a),y0=Math.min.apply(0,b),y1=Math.max.apply(0,b);if((x1-x0)*(y1-y0)>gr){gr=(x1-x0)*(y1-y0);s.cx=s.posto[0]+(x0+x1)/2;s.cy=s.posto[1]+(y0+y1)/2;s.cr=Math.min(x1-x0,y1-y0)*.36}});
 function poli(P){var p=new Path2D();P.forEach(function(q,j){j?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])});p.closePath();return p}
 s.fp=s.poli.map(poli);
 s.fig=s.figure.map(function(f){var d=D.fig[f[0]],w=f[3],h=w*d[1]/d[0],c=null;
  if(f[5]!==null){c=new Path2D();s.fp.forEach(function(p){c.addPath(p)});
   var a=f[5]*Math.PI/180,dx=Math.cos(a),dy=-Math.sin(a),nx=-dy,ny=dx,m=f[6],B=4000;
   var q=[[dx*m-nx*B,dy*m-ny*B],[dx*(m+B)-nx*B,dy*(m+B)-ny*B],[dx*(m+B)+nx*B,dy*(m+B)+ny*B],[dx*m+nx*B,dy*m+ny*B]];c.addPath(poli(q))}
  var P=new Path2D();d[2].forEach(function(z,j){var x=(z[0]/100-.5)*w,y=(z[1]/100-.5)*h;j?P.lineTo(x,y):P.moveTo(x,y)});P.closePath();
  return{n:f[0],x:f[1],y:f[2],w:w,h:h,g:f[4]*Math.PI/180,clip:c,orma:P,v:f[5]===null?Math.PI/2:f[5]*Math.PI/180}})});
base=null;if(partita)carica(d.atlante,componi)}
/* misure */
function misura(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);tela.width=vw*dpr;tela.height=vh*dpr;
 var tel=vw<=700,cambia=TEL!==tel,v=k0;disponi(tel);k0=tel?Math.max(.72,Math.min(vw/390,1.25,(vh-116)/650)):Math.max(.85,Math.min(vw/1440,vh/900));if(vw/k0>1700)k0=vw/1700;
 moti=moti.filter(function(m){return m!==corsa});corsa=null;if(fase==='muro'){if(avvio&&!avvio.via)cam=daLontano();else if(tel&&!cambia&&!avvio)cam={x:cam.x,y:cam.y,k:cam.k*k0/v};else{avvio=null;cam=casa()}}else if(fase==='foglio'){if(cambia)camPrima=null;cam=riga(att);accendi()}else if(cambia)camPrima=null;limita();sporco=true}
function vicino(s){return{x:s.posto[0],y:s.posto[1]+(TEL?s.mezzo-18/k0:0),k:k0}}
function casa(){return TEL?vicino(S[0]):{x:vw/k0>=1440?720:vw/2/k0+14,y:Math.max(450,vh/2/k0-24),k:k0}}
/* apertura: si parte da tutta la parete e ci si avvicina alla prima vista */
function daLontano(){var k=Math.max(vw/W,vh/H),c=casa(),a=vw/2/k;return{x:Math.max(X0+a,Math.min(X0+W-a,c.x)),y:Y0+H/2,k:k}}
/* tra due inquadrature dentro la parete anche tutte quelle di mezzo restano dentro: nessun bordo vuoto */
function avvicina(a,b){var w0=1/a.k,w1=1/b.k;return function(p){var w=w0*Math.pow(w1/w0,p),q=Math.abs(w0-w1)<1e-6?p:(w0-w)/(w0-w1);return{x:lerp(a.x,b.x,q),y:lerp(a.y,b.y,q),k:1/w}}}
/* le immagini che serviranno lungo la strada: si parte solo quando ci sono tutte */
function servono(q){var v=[];function dentro(x,y,w,h){x=(x-q.x)*q.k+vw/2;y=(y-q.y)*q.k+vh/2;return x<=vw&&y<=vh&&x+w*q.k>=0&&y+h*q.k>=0}function una(d,n,px){var l=scala(d,n);v.push(l[basta_(l,px,d==='s'?.8:.85)][1])}
 CELLE.forEach(function(e){if(CW*e[2]*q.k*dpr>SOGLIA&&dentro(e[0]*CW,e[1]*CH,CW*e[2],CH*e[2]))v.push('m/'+due(e[3])+'.webp')});
 S.forEach(function(s){if(dentro(s.px,s.py,s.pw,s.ph))una('s',s.n,s.pw*q.k*dpr);if(dentro(s.posto[0]+s.box[0],s.posto[1]+s.box[1],s.box[2]-s.box[0],s.box[3]-s.box[1])){una(s.bd,s.id,q.k*dpr);s.fig.forEach(function(f){una('f',f.n,f.w*q.k*dpr)})}});return v}
function perStrada(a,b){var f=avvicina(a,b),v={},j;
 for(j=16;j<20;j++)servono(f(j/20)).forEach(function(n){if(n[0]==='m')v[n]=1});servono(b).forEach(function(n){v[n]=1});return Object.keys(v)}
function cisono(l){return l.every(function(n){return im[n]&&im[n].ok})}
function apertura(t){var v=avvio;if(!v||v.via)return;if(!v.t0)v.t0=t;var tardi=t-v.t0>9000;
 if(!v.vista){if(!(base&&cisono(v.prima))&&!tardi)return;v.vista=t;v.conta=0;if(TEL||TOCCO)S.forEach(function(s,i){s.sc=0;v.escono=S.length;muovi_(420,function(p){s.sc=p<1?1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2):1},function(){if(!--v.escono)v.da=performance.now()-350},260+(TEL?s.posto[1]-Y0:s.posto[0]-X0)/(TEL?H:W)*620+i%3*40)});sporco=true;v.dopo.forEach(function(n){carica(n)});return}
 /* il secondo si conta da quando la parete e' davvero sullo schermo; intanto si preparano le pagine nitide, poche per volta */
 if(++v.conta<3)return;if(!v.da)v.da=t;
 for(var j=0;j<5&&v.dopo.length;j++){var n=v.dopo[0];if(!im[n].ok&&!tardi)break;v.dopo.shift();if(im[n].ok)prepara(n,v)}
 if(v.escono||t-v.da<1000||v.dopo.length||v.resta>0&&!tardi)return;
 v.via=true;var f=avvicina(cam,casa());corsa=muovi_(2100,function(p){cam=p>=1?casa():f(dolce(p))},function(){corsa=null;avvio=null})}
/* immagine gia' aperta e pronta da disegnare: senza, il primo disegno di ognuna fa saltare il volo */
function prepara(n,v){var i=im[n];if(!window.createImageBitmap||i.bm)return;v.resta=(v.resta||0)+1;createImageBitmap(i).then(function(b){i.bm=b;v.resta--},function(){v.resta--})}
function dolce(p){return p*p*p*(p*(6*p-15)+10)}
/* chi tocca qualcosa resta padrone: la vista si ferma dov'e' */
function basta(){if(!avvio)return;if(avvio.escono){moti=[];S.forEach(function(s){s.sc=1})}avvio=null;if(corsa){moti=moti.filter(function(m){return m!==corsa});corsa=null}sporco=true}
function riga(i){var s=S[i],uw=(s.u[2]-s.u[0])*s.pw,uh=(s.u[3]-s.u[1])*s.ph;if(!TEL)return{x:s.ax,y:s.ay,k:Math.min(vw*.64/uw,vh*.5/uh,2500/s.pw)};
 /* telefono: conta l'altezza delle lettere; se la riga non ci sta tutta si inquadra il pezzo piu' lungo, il resto si trova con il dito */
 var q=s.righe[0],r=17/((q[3]-q[1])*s.ph),k=Math.max(r,Math.min(vw*.9/uw,r*1.2)),f=vw/k*.95/s.pw,x=s.u[0]-.012,m=-1,j;
 if(uw*k<=vw*.92)x=(s.u[0]+s.u[2])/2-f/2;else for(j=s.u[0]-.012;j<=Math.max(s.u[0],s.u[2]-f)+.02;j+=.01){var n=0;s.righe.forEach(function(q){n+=Math.max(0,Math.min(q[2],j+f)-Math.max(q[0],j))});if(n>m+.004){m=n;x=j}}
 return sulFoglio(s,{x:s.px+(x+f/2)*s.pw,y:s.ay+sotto/2/k,k:k})}
/* la pagina vera non esce dallo schermo */
var sotto=0;function sulFoglio(s,c,b){var m=16/c.k,w=vw/2/c.k,x0=s.px-m+w,x1=s.px+s.pw+m-w,y0=s.py-m+vh/2/c.k,y1=s.py+s.ph+m-(vh/2-sotto)/c.k,r=b||c;if(x0>x1)x0=x1=(x0+x1)/2;if(y0>y1)y0=y1=(y0+y1)/2;if(b){x0=Math.min(x0,b.x);x1=Math.max(x1,b.x);y0=Math.min(y0,b.y);y1=Math.max(y1,b.y)}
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
 s.fig.forEach(function(f,j){if(s.via&&s.via[f.n])return;var q=quale('f',f.n,f.w*k*dpr);if(!q)return;var e=s.hv;g.save();if(f.clip)g.clip(f.clip);g.translate(f.x+Math.cos(f.v)*13*e,f.y-Math.sin(f.v)*13*e);g.rotate(f.g+(j%2?1:-1)*.03*e);g.drawImage(q.bm||q,-f.w/2,-f.h/2,f.w,f.h);g.restore()});g.restore()}
function disegna(){var k=cam.k;g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#c9c9c9';g.fillRect(0,0,vw,vh);if(!base)return;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 var muta=false,zitta=avvio&&avvio.escono;if(!(squarcio&&squarcio.pieno)){
 g.drawImage(base,sx(X0),sy(Y0),W*k,H*k);
 CELLE.forEach(function(q){var n=(CW*q[2]*k*dpr-SOGLIA)/16;if(n<=0)return;var x=sx(q[0]*CW),y=sy(q[1]*CH),w=CW*q[2]*k,h=CH*q[2]*k;if(x>vw||y>vh||x+w<0||y+h<0)return;var m='m/'+due(q[3])+'.webp';m=volo()?im[m]:carica(m);if(m&&m.ok){g.globalAlpha=Math.min(1,n);g.drawImage(m.bm||m,x,y,w+.4,h+.4)}});g.globalAlpha=1;muta=avvio&&!avvio.vista;
 if(!muta){S.forEach(function(s){if(s.i!==att)pagina(s,k)});S.forEach(function(s){if(s.i!==att)scoppio(s,k)})}
 if(att>=0){var d=liscia(k0,riga(att).k*.9,k)*.62;if(d){g.fillStyle='rgba(40,40,40,'+d+')';g.fillRect(0,0,vw,vh)}pagina(S[att],k);scoppio(S[att],k)}}
 if(squarcio)strappa(squarcio);
 muro.style.transform='translate('+sx(0)+'px,'+sy(0)+'px) scale('+k+')';var op=fase==='muro'&&!squarcio&&!muta&&!zitta?1:0;muro.style.opacity=op}
/* lo squarcio che si allarga dalla riga fino a riempire lo schermo */
var orlo=(function(){var p=new Path2D();D.squarcio.poli.forEach(function(q,j){j?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])});p.closePath();return p})();
function strappa(q){if(q.pieno){g.fillStyle=q.colore;g.fillRect(0,0,vw,vh);return}if(q.R<2)return;var z=q.R/D.squarcio.r,b=D.squarcio.img,i=carica('squarcio.webp');
 g.save();g.translate(q.x,q.y);g.scale(z,z);g.fillStyle=q.colore;g.fill(orlo);if(i&&i.ok)g.drawImage(i.bm||i,b[0],b[1],b[2],b[3]);g.restore()}
function lontano(q){return Math.max(Math.hypot(q.x,q.y),Math.hypot(vw-q.x,q.y),Math.hypot(q.x,vh-q.y),Math.hypot(vw-q.x,vh-q.y))*1.02}
/* tempo */

function muovi_(ms,f,fine,rit){var m={t0:performance.now()+(rit||0),ms:ms,f:f,fine:fine};if(fermo||ms<=0){f(1);sporco=true;if(fine)fine();return m}moti.push(m);return m}
function ferma(){moti=[];corsa=null}
function giro(t){apertura(t);if(moti.length){var via=moti;moti=[];var fatti=[];via.forEach(function(m){var p=(t-m.t0)/m.ms;if(p<0){moti.push(m);return}p=Math.min(1,p);m.f(p);if(p<1)moti.push(m);else if(m.fine)fatti.push(m)});sporco=true;fatti.forEach(function(m){m.fine()})}
 if(vel){cam.x-=vel.x/cam.k;cam.y-=vel.y/cam.k;vel.x*=.92;vel.y*=.92;tieni();if(Math.hypot(vel.x,vel.y)<.3)vel=null;sporco=true}
 S.forEach(function(s,i){var m=i===su?1:0;if(s.hv!==m){s.hv=fermo?m:Math.abs(s.hv-m)<.02?m:lerp(s.hv,m,.22);sporco=true}});
 if(sporco){sporco=false;disegna()}requestAnimationFrame(giro)}
function dentroFuori(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}
/* volo continuo: van Wijk e Nuij, "Smooth and efficient zooming and panning" */
function traccia(a,b){var u0=a.x,v0=a.y,w0=vw/a.k,w1=vw/b.k,dx=b.x-u0,dy=b.y-v0,d2=dx*dx+dy*dy,ro=1.25,L;
 if(d2<1e-3){L=Math.log(w1/w0)/ro;return{L:Math.abs(L),f:function(s){return{x:u0+s*dx,y:v0+s*dy,k:vw/(w0*Math.exp(ro*s*L))}}}}
 var d1=Math.sqrt(d2),r2=ro*ro,b0=(w1*w1-w0*w0+r2*r2*d2)/(2*w0*r2*d1),b1=(w1*w1-w0*w0-r2*r2*d2)/(2*w1*r2*d1),q0=Math.log(Math.sqrt(b0*b0+1)-b0),q1=Math.log(Math.sqrt(b1*b1+1)-b1);L=(q1-q0)/ro;
 return{L:Math.abs(L),f:function(t){var s=t*L,co=Math.cosh(q0),u=w0/(r2*d1)*(co*Math.tanh(ro*s+q0)-Math.sinh(q0));return{x:u0+u*dx,y:v0+u*dy,k:vw/(w0*co/Math.cosh(ro*s+q0))}}}}
function vai(b,ms,fine){basta();vel=null;if(partita)servono(b).forEach(function(n){carica(n)});if(corsa)moti=moti.filter(function(m){return m!==corsa});var t=traccia(cam,b);corsa=muovi_(ms||Math.max(380,Math.min(1900,t.L*560)),function(p){cam=p>=1?{x:b.x,y:b.y,k:b.k}:t.f(dentroFuori(p))},function(){corsa=null;if(fine)fine()})}
function limita(){var mn=Math.max(vw/W,vh/H);cam.k=Math.max(mn,Math.min(fase==='muro'?k0*2.4:99,cam.k));var a=vw/2/cam.k,b=vh/2/cam.k;cam.x=Math.max(X0+a,Math.min(X0+W-a,cam.x));cam.y=Math.max(Y0+b,Math.min(Y0+H-b,cam.y))}
function zoom(f,x,y){if(corsa){moti=moti.filter(function(m){return m!==corsa});corsa=null}var wx=cam.x+(x-vw/2)/cam.k,wy=cam.y+(y-vh/2)/cam.k;cam.k*=f;tieni();cam.x=wx-(x-vw/2)/cam.k;cam.y=wy-(y-vh/2)/cam.k;tieni();sporco=true}
function passo(f){var v=cam;cam={x:v.x,y:v.y,k:v.k*f};limita();var b=cam;cam=v;vai(b,320)}
/* tre piani: la parete, la storia (due-rane/), la pagina vera del volume (due-rane/#pagina).
   nella cronologia ogni voce ricorda quanti passi ha sotto di se' (p): cosi' Esc, i bottoni e il tasto indietro fanno la stessa strada */
var risale=null,scorso=0,daDove=null,ROSA=[255,110,168];
function passi(){return history.state&&history.state.p||0}
function indirizzo(i,f){return BASE+(i<0?'':S[i].slug+'/'+(f?'#pagina':''))}
function dove(){var p=location.pathname.slice(BASE.length).split('/')[0],i=S.findIndex(function(s){return s.slug===p});return{i:i,f:i>=0&&location.hash==='#pagina'}}
function scendi(i,f){history.pushState({p:passi()+1},'',indirizzo(i,f));leggi()}
function sali(i,f,n){if(risale)return;var p=Math.min(n,passi());if(p){risale={i:i,f:f};history.go(-p)}else{history.pushState({p:0},'',indirizzo(i,f));leggi()}}
function apriStoria(i){if(i>=0&&fase==='muro'&&!risale)scendi(i,false)}
function apriPagina(da){if(fase!=='storia'||risale||ap.classList.contains('nasce'))return;daDove=da;scendi(att,true)}
function allaStoria(){sali(att,false,1)}
function allaParete(){sali(-1,false,fase==='foglio'?2:1)}
/* porta la vista dove dice l'indirizzo */
function leggi(subito){var h=dove(),i=h.i,f=h.f,ora=fase==='muro'?-1:att;
 if(i<0){if(ora>=0)chiudi();return}
 if(i===ora&&f===(fase==='foglio'))return;
 if(i===ora)f?vola():rientra();else if(f)foglio(i);else if(ora<0&&!subito&&!fermo)sboccia(i);else apri(i)}
function entra(i){basta();ferma();chiudiElenco();S.forEach(function(s){s.sc=1;s.acc=1;s.via=null});posate();att=i;segna(-1);vel=null;muro.inert=true;document.body.classList.add('dentro');didas.hidden=true;ap.classList.remove('nasce','larga','parole');sporco=true}
/* la pagina intera del volume si scarica solo quando si sta per guardarla; una sola per volta */
var grande=null;function piena(i){var n='s/'+S[i].n+'.webp';if(grande===n)return;if(grande&&im[grande])im[grande].bm=null;grande=n;carica(n,function(){if(window.createImageBitmap&&grande===n)createImageBitmap(im[n]).then(function(b){if(grande===n)im[n].bm=b},function(){})})}
function partenza(){var s=S[att],v=cam,f=fase,b;cam=camPrima||vicino(s);cam={x:cam.x,y:cam.y,k:cam.k};fase='muro';limita();fase=f;b=cam;cam=v;return b}
function stinge(s,p){var a=parseInt(s.colore.slice(1),16),b=[a>>16,a>>8&255,a&255];return'rgb('+b.map(function(v,j){return Math.round(lerp(ROSA[j],v,Math.max(0,Math.min(1,p))))})+')'}
function mostra(i,y){articolo(i);art.forEach(function(a,j){a.hidden=j!==i});var n=S.length;$('#prec').href=indirizzo((i+n-1)%n);$('#succ').href=indirizzo((i+1)%n);ap.style.setProperty('--f',S[i].colore);ap.hidden=false;corre.scrollTop=y||0;titola(i);ap.style.setProperty('--sb',corre.offsetWidth-corre.clientWidth+'px');vesti(i)}
function titola(i){document.title=(i<0?'':S[i].titolo+' – ')+NOME;var l=$('link[rel=canonical]');if(l)l.href=D.casa+(i<0?'':S[i].slug+'/')}
/* le figure del racconto: prima quella gia' arrivata per la parete, poi la misura giusta */
function vesti(i){$$('.fig img',art[i]).forEach(function(e){if(e.getAttribute('src'))return;var l=scala('f',e.dataset.n),j=basta_(l,e.offsetWidth*dpr,.85),n=l[j][1],k,q;if(!(im[n]&&im[n].ok))for(k=l.length-1;k>=0;k--)if((q=im[l[k][1]])&&q.ok){e.src=src(l[k][1]);var o=new Image();o.onload=function(){e.src=o.src};o.src=src(n);return}e.src=src(n)})}
function fuoco(e){e.focus({preventScroll:true})}
/* la storia subito, senza movimento */
function apri(i){articolo(i);entra(i);camPrima=fase==='muro'&&fermo?{x:cam.x,y:cam.y,k:cam.k}:null;fase='storia';squarcio={pieno:true,colore:S[i].colore};mostra(i);fuoco(art[i])}
/* le figure fra la parete e la storia: lo stesso viaggio, all'andata e al ritorno */
function posate(){$$('.fig img').forEach(function(e){e.getAnimations&&e.getAnimations().forEach(function(a){a.cancel()})})}
function trasloca(i,q,vede,ms,torna){var s=S[i],k=cam.k;s.via={};$$('.fig img',art[i]).forEach(function(e,j){var b=e.getBoundingClientRect(),r=getComputedStyle(e).getPropertyValue('--g'),f=vede&&s.fig.filter(function(f){return f.n===e.dataset.n})[0],dx=q.x,dy=q.y,z=.05,g0=r;
  if(f){s.via[f.n]=1;dx=sx(s.posto[0]+f.x);dy=sy(s.posto[1]+f.y);z=f.w*k/e.offsetWidth;g0=f.g*180/Math.PI+'deg'}
  var A={transform:'translate('+(dx-b.x-b.width/2)+'px,'+(dy-b.y-b.height/2)+'px) scale('+z+') rotate('+g0+')'},B={transform:'translate(0px,0px) scale(1) rotate('+r+')'};
  e.animate(torna?[B,A]:[A,B],{duration:ms,fill:'both',easing:torna?'cubic-bezier(.4,0,.3,1)':'cubic-bezier(.35,.1,.25,1.12)'})})}
/* il colore si richiude nello strappo e le figure tornano sulla parete */
function richiudi(i,ms){var s=S[i],x=sx(s.cx),y=sy(s.cy),vede=x>0&&x<vw&&y>0&&y<vh,q={x:Math.max(0,Math.min(vw,x)),y:Math.max(0,Math.min(vh,y)),colore:s.colore,R:0},M=lontano(q),R0=vede?s.cr*cam.k:8;q.R=M;squarcio=q;
 ap.classList.add('nasce','larga');trasloca(i,q,vede,ms,true);
 muovi_(ms,function(p){q.R=M*Math.pow(R0/M,p);if(vede)q.colore=stinge(s,(1-p)*8)},function(){squarcio=null;s.via=null;ap.hidden=true;ap.classList.remove('nasce','larga');posate()})}
/* dalla parete: lo strappo si allarga nel colore della storia, le figure vanno al loro posto */
function sboccia(i){articolo(i);entra(i);camPrima={x:cam.x,y:cam.y,k:cam.k};fase='storia';var s=S[i],k=cam.k,x=sx(s.cx),y=sy(s.cy),vede=x>0&&x<vw&&y>0&&y<vh,q={x:Math.max(0,Math.min(vw,x)),y:Math.max(0,Math.min(vh,y)),R:0},M=lontano(q),R0=vede?s.cr*k:20;q.colore=stinge(s,0);squarcio=q;
 mostra(i);ap.classList.add('nasce','larga');trasloca(i,q,vede,500);
 fuoco(art[i]);
 muovi_(430,function(p){q.R=R0*Math.pow(M/R0,p);q.colore=stinge(s,p*8);if(p>(vede&&vw>700?.7:.95))ap.classList.add('parole')},function(){q.pieno=true;q.colore=s.colore;muovi_(80,function(){},function(){s.via=null;ap.classList.remove('nasce','larga','parole');posate()})})}
/* dalla storia alla pagina vera: il colore si richiude nello strappo, le figure rientrano, si vola fino alla riga */
function sotto_(i){$('#vol').textContent=S[i].volume;didas.hidden=false;sotto=TEL?didas.offsetHeight:0;fuoco($('#rientra'))}
function vola(){var i=att,s=S[i];scorso=corre.scrollTop;entra(i);parte();piena(i);cam=partenza();fase='foglio';sotto_(i);
 if(fermo){ap.hidden=true;squarcio=null;s.sc=0;s.acc=1;cam=riga(i);return}
 s.acc=0;richiudi(i,380);
 muovi_(420,function(p){s.sc=1-p*p*(2.2*p-1.2)},function(){s.sc=0},400);
 vai(riga(i),0,accendi);corsa.t0+=520}
/* la pagina vera aperta da un indirizzo diretto */
function foglio(i){entra(i);parte();piena(i);camPrima=null;scorso=0;daDove=null;fase='foglio';squarcio=null;ap.hidden=true;S[i].sc=0;S[i].acc=0;sotto_(i);cam=riga(i);accendi()}
function accendi(){var s=S[att];s.sc=0;if(s.acc<1)muovi_(380+s.righe.length*190,function(p){s.acc=p})}
/* dalla pagina vera alla storia: la pagina si squarcia dalla riga e le figure saltano fuori */
function rientra(){articolo(att);var i=att,s=S[i],v=camPrima;entra(i);camPrima=v;fase='storia';var e=daDove||$('.vera',art[i]);daDove=null;
 if(fermo){squarcio={pieno:true,colore:s.colore};mostra(i,scorso);fuoco(e);return}
 s.sc=0;var q={x:Math.max(0,Math.min(vw,sx(s.ax))),y:Math.max(0,Math.min(vh,sy(s.ay))),R:0,colore:s.colore},M=lontano(q);squarcio=q;mostra(i,scorso);ap.classList.add('nasce');fuoco(e);
 $$('.fig img',art[i]).forEach(function(e,j){var b=e.getBoundingClientRect(),r=getComputedStyle(e).getPropertyValue('--g'),dx=q.x-b.x-b.width/2,dy=q.y-b.y-b.height/2;
  e.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.03) rotate('+r+')'},{transform:'translate('+dx*-.03+'px,'+dy*-.05+'px) scale(1.07) rotate('+r+')',offset:.68,easing:'ease-in-out'},{transform:'rotate('+r+')'}],{duration:820,delay:90+j*70,fill:'backwards',easing:'cubic-bezier(.2,.75,.3,1)'})});
 muovi_(720,function(p){q.R=M*(p<.35?.32*Math.pow(p/.35,.6):.32+.68*Math.pow((p-.35)/.65,2))},function(){q.pieno=true;s.sc=1;ap.classList.remove('nasce')})}
function altra(d){if(risale)return;var j=(att+d+S.length)%S.length;history.replaceState({p:passi()},'',indirizzo(j,false));apri(j);if(!fermo)$$('.fig img',art[j]).forEach(function(e,n){var r=getComputedStyle(e).getPropertyValue('--g');e.animate([{transform:'translateY(60px) scale(.8) rotate('+r+')'},{transform:'scale(1.04) rotate('+r+')',offset:.6},{transform:'rotate('+r+')'}],{duration:420,delay:n*40,fill:'backwards'})})}
function chiudi(){var i=att,s=S[i],eraFoglio=fase==='foglio',vista=partenza(),sc=s.sc;entra(i);fase='muro';muro.inert=false;document.body.classList.remove('dentro');titola(-1);squarcio=null;parte();
 if(fermo){ap.hidden=true;cam=vista;att=-1}
 else if(eraFoglio){ap.hidden=true;s.sc=sc;muovi_(700,function(p){s.sc=lerp(sc,1,dentroFuori(p))},function(){s.sc=1;att=-1});vai(vista,900)}
 else{cam=vista;att=-1;richiudi(i,440)}
 tace=true;fuoco(voci[i]);tace=false;sporco=true}
/* elenco e pagina ingrandita */
function apriElenco(){elenco.hidden=false;$('#apri-elenco').setAttribute('aria-expanded','true');$('a',elenco).focus({preventScroll:true})}
function chiudiElenco(f){if(elenco.hidden)return;elenco.hidden=true;$('#apri-elenco').setAttribute('aria-expanded','false');if(f)$('#apri-elenco').focus()}
$('#apri-elenco').onclick=function(){elenco.hidden?apriElenco():chiudiElenco(1)};$('#chiudi-elenco').onclick=function(){chiudiElenco(1)};
function altrove(e){return e.ctrlKey||e.metaKey||e.shiftKey||e.altKey}
$$('a',elenco).forEach(function(a,i){a.onclick=function(e){if(altrove(e))return;e.preventDefault();chiudiElenco();apriStoria(i)}});
var pg=null,grandina=document.createElement('img');grandina.alt='Pagina del volume ingrandita';function chiudiLente(){lente.hidden=true;ap.inert=false;if(pg)pg.focus()}
/* quello che si puo' toccare dentro una storia */
function arma(r){var i=art.indexOf(r),v=$('.vera',r);function pronta(e){e.addEventListener('pointerenter',function(){piena(i)});e.addEventListener('pointerdown',function(){piena(i)});e.addEventListener('focus',function(){if(document.documentElement.classList.contains('tasti'))piena(i)})}
 v.onclick=function(e){if(altrove(e))return;e.preventDefault();apriPagina(v)};pronta(v);
 $$('.fig img',r).forEach(function(e){e.onclick=function(v){if(v.detail<2)apriPagina(null)};pronta(e)});
 $$('.ritaglio',r).forEach(function(b){if(b.classList.contains('stessa')){b.onclick=function(){apriPagina(b)};pronta(b)}else b.onclick=function(){pg=b;grandina.src=$('img',b).src;$('div',lente).appendChild(grandina);lente.hidden=false;ap.inert=true;$('button',lente).focus()}})}
$('button',lente).onclick=chiudiLente;
function porta(q,f){$(q).onclick=function(e){if(altrove(e))return;e.preventDefault();f()}}
porta('#prec',function(){altra(-1)});porta('#succ',function(){altra(1)});porta('#parete',allaParete);$('#torna').onclick=allaParete;$('#rientra').onclick=allaStoria;
$('#piu').onclick=function(){passo(1.45)};$('#meno').onclick=function(){passo(1/1.45)};
/* chi sta sotto il puntatore */
function chi(x,y){var wx=cam.x+(x-vw/2)/cam.k,wy=cam.y+(y-vh/2)/cam.k;for(var i=S.length-1;i>=0;i--){var s=S[i],a=wx-s.posto[0],b=wy-s.posto[1];if(a<s.box[0]||a>s.box[2]||b<s.box[1]||b>s.box[3])continue;
  g.save();g.setTransform(1,0,0,1,0,0);var si=s.fp.some(function(p){return g.isPointInPath(p,a,b)});
  if(!si)si=s.fig.some(function(f){if(f.clip&&!g.isPointInPath(f.clip,a,b))return false;var dx=a-f.x,dy=b-f.y,c=Math.cos(-f.g),n=Math.sin(-f.g);return g.isPointInPath(f.orma,dx*c-dy*n,dx*n+dy*c)});g.restore();if(si)return i}return-1}
function segna(i){if(i===su)return;su=i;tela.classList.toggle('mano',i>=0);voci.forEach(function(a,j){a.classList.toggle('su',j===i)});sporco=true}
voci.forEach(function(a,i){a.addEventListener('click',function(e){if(altrove(e))return;e.preventDefault();if(!mosso&&performance.now()>nega)apriStoria(i)});a.addEventListener('pointerenter',function(){if(!dito())segna(i)});a.addEventListener('pointerleave',function(){segna(-1)});
 a.addEventListener('focus',function(){if(tace||fase!=='muro'||!document.documentElement.classList.contains('tasti'))return;segna(i);var s=S[i],x=sx(s.posto[0]),y=sy(s.posto[1]);if(x<vw*.2||x>vw*.8||y<vh*.2||y>vh*.8)if(!moti.length||corsa)vai({x:s.posto[0],y:s.posto[1],k:Math.max(cam.k,k0*.8)})});a.addEventListener('blur',function(){segna(-1)})});
/* trascinamento, rotella, due dita */
var inizio=null,nega=0,mezzo=null,dita={},mosso=false,ult=null,dist=0;function dito(){return Object.keys(dita).length}
/* sul telefono la vista si posa da sola sulla figura verso cui si tira; "Prossima figura" fa il giro di tutte */
var calma=false,saltata=false,posata=0;
function accanto(x,y){var b=-1,d=1e12;S.forEach(function(s,i){var v=Math.pow(x-s.posto[0],2)+Math.pow(y-s.posto[1],2);if(v<d){d=v;b=i}});return b}
function posati(b,ms){vel=null;var a={x:cam.x,y:cam.y,k:cam.k},v=cam;cam={x:b.x,y:b.y,k:b.k};limita();b=cam;cam=v;servono(b).forEach(function(n){carica(n)});corsa=muovi_(ms,function(p){p=1-Math.pow(1-p,3);cam={x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p),k:lerp(a.k,b.k,p)}},function(){corsa=null})}
function calamita(da,vx,vy){var i=accanto(cam.x-vx*11/cam.k,cam.y-vy*11/cam.k),j=accanto(da.x,da.y),dx=cam.x-da.x,dy=cam.y-da.y;
 if(i===j&&Math.hypot(dx,dy)*cam.k>vw*.16){var m=1e12;S.forEach(function(s,n){if(n===j)return;var a=s.posto[0]-S[j].posto[0],b=s.posto[1]-S[j].posto[1],d=Math.hypot(a,b),co=(a*dx+b*dy)/d/Math.hypot(dx,dy);if(co>.72&&d/co<m){m=d/co;i=n}})}
 posata=i;posati(vicino(S[i]),380)}
function prossima(){basta();if(fase!=='muro')return;var i=TEL&&cam.k<k0*.7?-1:accanto(cam.x,cam.y);if(!TEL&&Math.hypot(cam.x-S[posata].posto[0],cam.y-S[posata].posto[1])<260)i=posata;i=(i+1)%S.length;posata=i;var s=S[i],b=vicino(s);if(!TEL){var w=s.box[2]-s.box[0],h=s.box[3]-s.box[1];b={x:s.posto[0]+(s.box[0]+s.box[2])/2,y:s.posto[1]+(s.box[1]+s.box[3])/2,k:Math.min(k0,vw*.98/w,(vh-120)/h)}}if(fermo){cam=b;limita();sporco=true}else vai(b,TEL?560:0)}
$('#prossima').onclick=prossima;
addEventListener('contextmenu',function(e){if(TOCCO&&(e.target===tela||muro.contains(e.target)))e.preventDefault()});
function giu(e){if(e.button||fase!=='muro'&&!(fase==='foglio'&&e.pointerType!=='mouse'))return;if(!dito()){calma=e.pointerType!=='mouse'&&!!(vel||corsa||saltata);if(e.pointerType!=='mouse'&&corsa){moti=moti.filter(function(m){return m!==corsa});corsa=null}inizio={x:cam.x,y:cam.y,k:cam.k,t:e.timeStamp};if(fase==='foglio'&&S[att].acc<1&&!moti.length)accendi()}chiudiElenco();dita[e.pointerId]=[e.clientX,e.clientY];mosso=false;vel=null;ult={x:e.clientX,y:e.clientY,t:e.timeStamp,vx:0,vy:0,ox:e.clientX,oy:e.clientY,dove:e.target};dist=0}
addEventListener('pointermove',function(e){if(!dita[e.pointerId]){if(e.target===tela&&fase==='muro'&&e.pointerType==='mouse')segna(chi(e.clientX,e.clientY));return}
 dita[e.pointerId]=[e.clientX,e.clientY];var n=Object.keys(dita);if(n.length>1){var a=dita[n[0]],b=dita[n[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(dist){cam.x-=(mx-mezzo[0])/cam.k;cam.y-=(my-mezzo[1])/cam.k;zoom(d/dist,mx,my)}mezzo=[mx,my];dist=d;mosso=true;return}
 var dx=e.clientX-ult.x,dy=e.clientY-ult.y;if(!mosso&&Math.hypot(e.clientX-ult.ox,e.clientY-ult.oy)<(e.pointerType==='mouse'?6:10))return;if(!mosso){mosso=true;if(corsa){moti=moti.filter(function(m){return m!==corsa});corsa=null}segna(-1);document.body.classList.add('tira')}
 cam.x-=dx/cam.k;cam.y-=dy/cam.k;tieni();ult.vx=.6*dx+.4*ult.vx;ult.vy=.6*dy+.4*ult.vy;ult.x=e.clientX;ult.y=e.clientY;ult.t=e.timeStamp;sporco=true});
function lascia(e){if(!dita[e.pointerId])return;delete dita[e.pointerId];dist=0;document.body.classList.remove('tira');
 if(mosso){var r=dita[Object.keys(dita)[0]],lancio=e.timeStamp-ult.t<60;if(r){ult.x=ult.ox=r[0];ult.y=ult.oy=r[1];ult.vx=ult.vy=0}else if(TEL&&fase==='muro'&&e.pointerType!=='mouse'&&cam.k>k0*.75&&cam.k<k0*1.2)calamita(inizio,lancio?ult.vx:0,lancio?ult.vy:0);else if(!fermo&&lancio)vel={x:ult.vx,y:ult.vy};setTimeout(function(){if(!dito())mosso=false},0)}
 else if(e.pointerType!=='mouse'&&(calma||e.timeStamp-inizio.t>600)){nega=performance.now()+400;if(TEL&&calma&&fase==='muro'&&cam.k>k0*.75&&cam.k<k0*1.2)posati(vicino(S[accanto(cam.x,cam.y)]),320)}
 else if(ult.dove===tela&&e.type==='pointerup'&&fase==='muro')apriStoria(chi(e.clientX,e.clientY))}
tela.addEventListener('pointerdown',giu);muro.addEventListener('pointerdown',giu);addEventListener('pointerup',lascia);addEventListener('pointercancel',lascia);muro.addEventListener('dragstart',function(e){e.preventDefault()});
function rot(e){e.preventDefault();if(fase!=='muro')return;var d=e.deltaY*(e.deltaMode?18:1);zoom(Math.exp(-Math.max(-160,Math.min(160,d))*.0021),e.clientX,e.clientY)}
tela.addEventListener('wheel',rot,{passive:false});muro.addEventListener('wheel',rot,{passive:false});
/* il contorno del fuoco si vede solo a chi usa la tastiera */
addEventListener('keydown',function(){document.documentElement.classList.add('tasti')},true);addEventListener('pointerdown',function(){document.documentElement.classList.remove('tasti')},true);
addEventListener('keydown',function(e){if(e.ctrlKey||e.altKey||e.metaKey)return;var k=e.key;
 if(!lente.hidden){if(k==='Escape')chiudiLente();return}if(!elenco.hidden){if(k==='Escape')chiudiElenco(1);return}
 if(fase==='storia'){if(k==='Escape')allaParete();else if(k==='ArrowRight')altra(1);else if(k==='ArrowLeft')altra(-1);return}
 if(fase==='foglio'){if(k==='Escape')allaStoria();return}
 var q={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(q){var b={x:cam.x+q[0]*220/cam.k,y:cam.y+q[1]*180/cam.k,k:cam.k},v=cam;cam=b;limita();b=cam;cam=v;vai(b,220);e.preventDefault()}
 else if(k==='+')passo(1.45);else if(k==='-')passo(1/1.45);else if(k==='Escape')vai(casa())});
addEventListener('pointerdown',function(){saltata=!!avvio;basta()},true);addEventListener('wheel',basta,{capture:true,passive:true});addEventListener('keydown',function(e){if(!/^(Shift|Control|Alt|Meta)$/.test(e.key))basta()},true);
addEventListener('popstate',function(){if(risale){var r=risale;risale=null;var d=dove();if(d.i!==r.i||d.f!==r.f)history.pushState({p:0},'',indirizzo(r.i,r.f))}leggi()});addEventListener('resize',misura);
/* la parete si carica quando serve: subito per chi arriva da qui, con calma per chi arriva dritto su una storia */
function parte(){if(partita)return;partita=true;carica((TEL?D.tel:D).atlante,componi);setTimeout(function(){carica('squarcio.webp')},2500)}
misura();leggi(true);document.documentElement.classList.remove('foglio');
if(att<0){parte();if(!fermo){avvio={prima:[(TEL?D.tel:D).atlante]};S.forEach(function(s){avvio.prima.push(scala(s.bd,s.id)[0][1],scala('s',s.n)[0][1]);s.fig.forEach(function(f){avvio.prima.push(scala('f',f.n)[0][1])})});avvio.prima.forEach(function(n){carica(n)});cam=daLontano();avvio.dopo=perStrada(cam,casa())}}
else if(fase==='storia'){var poi=function(){setTimeout(function(){if(partita)return;parte();if(fase==='storia')servono(partenza()).forEach(function(n){carica(n)})},1200)};document.readyState==='complete'?poi():addEventListener('load',poi)}
requestAnimationFrame(giro);
window.PRONTO=function(){return!!base&&!avvio&&!moti.length&&!sporco&&Object.keys(im).every(function(n){return im[n].ok})};window.VISTA=function(x,y,k){basta();cam={x:x,y:y,k:k};limita();sporco=true};window.STATO=function(){return{fase:fase,att:att,cam:cam,su:su,acc:att<0?0:S[att].acc,apertura:avvio?(avvio.via?'volo':avvio.vista?'lontano':'attesa'):''}};
})();
