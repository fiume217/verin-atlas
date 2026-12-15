/* ---------- razlomci ---------- */
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a||1}
function lcm(a,b){return a/gcd(a,b)*b}
function Fr(n,d){if(d==null)d=1;var g=gcd(n,d);return{n:n/g,d:d/g}}
function fadd(a,b){return Fr(a.n*b.d+b.n*a.d,a.d*b.d)}
function fsb(a,b){return Fr(a.n*b.d-b.n*a.d,a.d*b.d)}
function fmul(a,b){return Fr(a.n*b.n,a.d*b.d)}
function fdiv(a,b){return Fr(a.n*b.d,a.d*b.n)}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function pk(a){return a[ri(0,a.length-1)]}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=ri(0,i),t=a[i];a[i]=a[j];a[j]=t}return a}
/* operand: w = cijeli dio, n/d = razlomački dio; prirodni broj je {w:k,n:0,d:1} */
function I(k){return{w:k,n:0,d:1}}
function Q(n,d){return{w:0,n:n,d:d}}
function M(w,n,d){return{w:w,n:n,d:d}}
function V(o){return Fr(o.w*o.d+o.n,o.d)}
function imp(o){return{n:o.w*o.d+o.n,d:o.d}}
function OF(f){return f.d===1?I(f.n):Q(f.n,f.d)}
function X(o){return 'F('+(o.w*o.d+o.n)+','+o.d+')'}
function rp(ds){for(;;){var d=pk(ds),n=ri(1,d-1);if(gcd(n,d)===1)return Q(n,d)}}
function rq(ds,nmax){var d=pk(ds),n=ri(1,nmax);return gcd(n,d)===1&&n!==d?Q(n,d):null}
function rm(ds,wm){var f=rp(ds);f.w=ri(1,wm);return f}
/* ---------- prikaz ---------- */
function fh(n,d){return '<span class="fr"><i>'+n+'</i><i>'+d+'</i></span>'}
function mh(w,n,d){return '<span class="mx">'+w+fh(n,d)+'</span>'}
function H(o){return o.dec?o.dec:o.n===0?String(o.w):o.w?mh(o.w,o.n,o.d):fh(o.n,o.d)}
function ih(o){var i=imp(o);return fh(i.n,i.d)}
function SH(f){return f.d===1?String(f.n):fh(f.n,f.d)}
function MH(f){if(f.d===1)return String(f.n);var w=Math.floor(f.n/f.d);return w?mh(w,f.n-w*f.d,f.d):fh(f.n,f.d)}
function par(x){return '<span class="pa">(</span>'+x+'<span class="pa">)</span>'}
function sq(x){return x+'<sup>2</sup>'}
function dfh(a,b){return '<span class="fr dbl"><i>'+a+'</i><i>'+b+'</i></span>'}
function dc(x){return String(Math.round(x*100)/100).replace('.',',')}
function sm(t){return '<small>'+t+'</small> '}
function sum(a){return a.reduce(function(x,y){return x+y},0)}
/* lanac do konačnog zapisa: neskraćeno = skraćeno = mješoviti broj (zadnje je podebljano) */
function chain(n,d){var R=Fr(n,d),a=[];
  if(d===1)a.push(String(n));
  else{if(R.n!==n)a.push(fh(n,d));a.push(SH(R));if(R.d!==1&&R.n>R.d)a.push(MH(R))}
  a[a.length-1]='<b>'+a[a.length-1]+'</b>';return a}
function solAS(a,b,sg){var A=imp(a),B=imp(b);if(A.d===1&&B.d===1)return '<b>'+(A.n+sg*B.n)+'</b>';
  var L=lcm(A.d,B.d),x=A.n*L/A.d,y=B.n*L/B.d,s=sg>0?' + ':' − ',st=[];
  if(a.w||b.w)st.push(fh(A.n,A.d)+s+fh(B.n,B.d));
  if(A.d!==L||B.d!==L)st.push(fh(x,L)+s+fh(y,L));
  st.push(fh(x+s+y,L));
  return st.concat(chain(x+sg*y,L)).join(' = ')}
function mulCore(An,Ad,Bn,Bd){var g1=gcd(An,Bd),g2=gcd(Bn,Ad),n1=An/g1,d2=Bd/g1,n2=Bn/g2,d1=Ad/g2,st=[],nt=[];
  if(g1>1||g2>1){st.push(fh(n1,d1)+' · '+fh(n2,d2));if(g1>1)nt.push(An+' i '+Bd+' s '+g1);if(g2>1)nt.push(Bn+' i '+Ad+' s '+g2)}
  st.push(fh(n1+' · '+n2,d1+' · '+d2));
  return{c:st.concat(chain(n1*n2,d1*d2)).join(' = '),n:nt.length?'Kratimo '+nt.join(', ')+'.':''}}
function solMul(a,b){var A=imp(a),B=imp(b),m=mulCore(A.n,A.d,B.n,B.d);if(a.w||b.w)m.c=fh(A.n,A.d)+' · '+fh(B.n,B.d)+' = '+m.c;return m}
function solDiv(a,b){var A=imp(a),B=imp(b),m=mulCore(A.n,A.d,B.d,B.n),st=[];
  if(a.w||b.w)st.push(fh(A.n,A.d)+' : '+fh(B.n,B.d));
  st.push(fh(A.n,A.d)+' · '+fh(B.d,B.n));m.c=st.join(' = ')+' = '+m.c;return m}
function nt(m){return m.n?'<br>'+sm(m.n):''}
function one(e,a,h,s,ex){return{q:'Izračunaj: '+e,parts:[{k:'f',a:a}],h:h,s:s,ex:ex}}

/* ---------- tipovi zadataka (svaki poziv daje nove brojeve) ---------- */
var D2=[2,3,4,5,6,7,8,9,10,12],D3=[2,3,4,5,6,8],D4=[2,3,4,5,6,10];
function hintZN(a,b){return 'Prvo ih svedi na zajednički nazivnik, a onda po starom. Najmanji zajednički nazivnik brojeva '+a.d+' i '+b.d+' je '+lcm(a.d,b.d)+'.'}
function g_z1(){var d=pk([5,7,8,9,10,11,12,15]),sg=pk([1,-1]),a=ri(1,d+4),b=ri(1,d+4);
  if(gcd(a,d)>1||gcd(b,d)>1||a===b)return null;if(sg<0&&a<b){var t=a;a=b;b=t}
  var s=sg>0?' + ':' − ',e=fh(a,d)+s+fh(b,d);
  return one(e,Fr(a+sg*b,d),'Nazivnici su jednaki: '+(sg>0?'zbroji':'oduzmi')+' brojnike, a nazivnik prepiši. Na kraju skrati ako se može.',e+' = '+fh(a+s+b,d)+' = '+chain(a+sg*b,d).join(' = '),'F('+a+','+d+')'+(sg>0?'+':'-')+'F('+b+','+d+')')}
function g_z2(){var f=rp([3,4,5,7,8,9,10]),v=ri(0,3),a,b,sg;
  if(v===0){a=I(1);b=f;sg=-1}else if(v===1){a=I(ri(1,5));b=f;sg=1}else if(v===2){a=Q(f.n+f.d,f.d);b=I(1);sg=-1}else{a=I(ri(2,6));b=f;sg=-1}
  var s=sg>0?' + ':' − ',e=H(a)+s+H(b);
  return one(e,sg>0?fadd(V(a),V(b)):fsb(V(a),V(b)),'Prirodni broj zapiši kao razlomak s istim nazivnikom, npr. 1 = '+fh(f.d,f.d)+'.',e+' = '+solAS(a,b,sg),X(a)+(sg>0?'+':'-')+X(b))}
function g_z3(){var a=rp(D2),b=rp(D2);if(a.d===b.d||lcm(a.d,b.d)>60)return null;var e=H(a)+' + '+H(b);
  return one(e,fadd(V(a),V(b)),hintZN(a,b),e+' = '+solAS(a,b,1),X(a)+'+'+X(b))}
function g_z4(){var a=rp(D2),b=rp(D2);if(a.d===b.d||lcm(a.d,b.d)>60)return null;if(ri(0,3)===0)a=Q(a.n+a.d,a.d);
  var va=V(a),vb=V(b);if(va.n*vb.d===vb.n*va.d)return null;if(va.n*vb.d<vb.n*va.d){var t=a;a=b;b=t}
  var e=H(a)+' − '+H(b);return one(e,fsb(V(a),V(b)),hintZN(a,b),e+' = '+solAS(a,b,-1),X(a)+'-'+X(b))}
function g_z5(){var a=rm(D3,4),b=ri(0,9)<7?rm(D3,3):rp(D3);if(lcm(a.d,b.d)>24)return null;if(ri(0,1)){var t=a;a=b;b=t}
  var e=H(a)+' + '+H(b);return one(e,fadd(V(a),V(b)),'Mješovite brojeve pretvori u neprave razlomke pa svedi na zajednički nazivnik. Može i ovako: posebno zbroji cijele, posebno razlomke.',e+' = '+solAS(a,b,1),X(a)+'+'+X(b))}
function g_z6(){var a,b;if(ri(0,3)===0){b=rm(D3,3);a=I(b.w+ri(1,6))}else{a=rm(D3,6);b=ri(0,9)<7?rm(D3,4):rp(D3)}
  if(lcm(a.d,b.d)>24)return null;var va=V(a),vb=V(b);if(va.n*vb.d<=vb.n*va.d)return null;
  var e=H(a)+' − '+H(b);return one(e,fsb(va,vb),'Mješovite brojeve pretvori u neprave razlomke pa svedi na zajednički nazivnik. Prirodni broj zapiši s nazivnikom 1.',e+' = '+solAS(a,b,-1),X(a)+'-'+X(b))}
function g_m1(){var n=ri(2,9),f=rp([3,4,5,6,7,8,9,10,12]),a=I(n),b=f;if(ri(0,1)){a=f;b=I(n)}var m=solMul(a,b),e=H(a)+' · '+H(b);
  return one(e,fmul(V(a),V(b)),'Prirodni broj zapiši kao razlomak s nazivnikom 1: '+n+' = '+fh(n,1)+'. Zatim množi brojnik s brojnikom, nazivnik s nazivnikom.',e+' = '+m.c+nt(m),X(a)+'*'+X(b))}
function g_m2(){var P=[2,3,4,5,7,9,11],a=rp(P),b=rp(P);if(gcd(a.n,b.d)>1||gcd(b.n,a.d)>1)return null;var m=solMul(a,b),e=H(a)+' · '+H(b);
  return one(e,fmul(V(a),V(b)),'Brojnik puta brojnik, nazivnik puta nazivnik.',e+' = '+m.c,X(a)+'*'+X(b))}
function g_m3(){var P=[4,6,8,9,10,12,14,15,16,20,21],a=rq(P,24),b=rq(P,24);if(!a||!b)return null;
  if(gcd(a.n,b.d)===1&&gcd(b.n,a.d)===1)return null;if(a.n===1&&b.n===1)return null;var m=solMul(a,b),e=H(a)+' · '+H(b);
  return one(e,fmul(V(a),V(b)),'Prije množenja krati unakrsno: brojnik jednog razlomka s nazivnikom drugog. Brojevi ostanu mali.',e+' = '+m.c+nt(m),X(a)+'*'+X(b))}
function g_m4(){var K=[2,3,4,5,7],k=[pk(K),pk(K),pk(K)],f=[];
  for(var t=0;t<3;t++){var N=ri(1,5)*k[t],Dn=ri(1,5)*k[(t+1)%3];if(gcd(N,Dn)>1||Dn===1||N>30||Dn>30)return null;f.push(Q(N,Dn))}
  var R=Fr(f[0].n*f[1].n*f[2].n,f[0].d*f[1].d*f[2].d),ns=f.map(function(x){return x.n}),ds=f.map(function(x){return x.d});
  for(var i=0;i<3;i++)for(var j=0;j<3;j++){var g=gcd(ns[i],ds[j]);ns[i]/=g;ds[j]/=g}
  var e=H(f[0])+' · '+H(f[1])+' · '+H(f[2]);
  return one(e,R,'Kod tri razlomka radi isto: krati svaki brojnik s nazivnicima dok god ide, pa tek onda množi.',e+' = '+fh(ns.join(' · '),ds.join(' · '))+' = '+chain(ns[0]*ns[1]*ns[2],ds[0]*ds[1]*ds[2]).join(' = ')+'<br>'+sm('Prije množenja skraćeni su brojnici s nazivnicima.'),f.map(X).join('*'))}
function g_m5(v,g){var a=rm([2,3,4,5,6,8],3),b=ri(0,1)?rm([2,3,4,5],2):rp([2,3,4,5,6,7,9]);if(ri(0,1)&&!g){var t=a;a=b;b=t}
  var R=fmul(V(a),V(b));if(R.n/R.d>30)return null;var m=solMul(a,b),e=H(a)+' · '+H(b),
   T=one(e,R,'Mješoviti broj prvo pretvori u nepravi razlomak: cijeli dio pomnoži nazivnikom i dodaj brojnik. Tek onda množi.',e+' = '+m.c+nt(m),X(a)+'*'+X(b));
  T.steps=[];[a,b].forEach(function(o){if(o.w&&o.n)T.steps.push({p:'Pretvori '+H(o)+' u nepravi razlomak.',k:'f',a:V(o),imp:1,w:o.w+' · '+o.d+' + '+o.n+' = '+(o.w*o.d+o.n)+', pa je '+H(o)+' = '+ih(o)+'.'})});
  T.steps.push({p:'Sad pomnoži (smiješ prvo kratiti) i zapiši skraćen rezultat.',k:'f',a:R,w:e+' = '+m.c});
  return T}
function g_m6(){var a=rm([2,3,4,5,6,9],5),b=I(ri(2,12));if(ri(0,1)){var t=a;a=b;b=t}var m=solMul(a,b),e=H(a)+' · '+H(b);
  return one(e,fmul(V(a),V(b)),'Mješoviti broj pretvori u nepravi razlomak, a prirodni zapiši s nazivnikom 1. Krati prije množenja.',e+' = '+m.c+nt(m),X(a)+'*'+X(b))}
function g_d1(){var v=ri(0,2),o=v===0?rq(D2,12):v===1?I(ri(2,12)):rm([2,3,4,5],3);if(!o)return null;var i=imp(o),
   s=v===0?'Zamijeni brojnik i nazivnik: '+H(o)+' → <b>'+fh(i.d,i.n)+'</b>':v===1?o.w+' = '+fh(o.w,1)+', pa je recipročni broj <b>'+fh(1,o.w)+'</b>':H(o)+' = '+ih(o)+', pa je recipročni broj <b>'+fh(i.d,i.n)+'</b>';
  return{q:'Koji je broj recipročan broju '+H(o)+'?',parts:[{k:'f',a:Fr(i.d,i.n),one:1}],h:'Zamijeni mjesta brojniku i nazivniku. Prirodni broj prvo zapiši s nazivnikom 1, a mješoviti kao nepravi razlomak.',s:s,ex:'1/'+X(o)}}
function g_d2(v,g){var a=ri(0,4)?rp(D2):rq(D2,12),b=rp(D2);if(!a)return null;var va=V(a),vb=V(b);if(va.n*vb.d===vb.n*va.d)return null;
  var R=fdiv(va,vb),m=solDiv(a,b),e=H(a)+' : '+H(b),T=one(e,R,'Dijeliti razlomkom znači množiti njegovim recipročnim razlomkom: prvi razlomak prepiši, drugi okreni.',e+' = '+m.c+nt(m),X(a)+'/'+X(b));
  T.steps=[{p:'Koji je broj recipročan djelitelju '+H(b)+'?',k:'f',a:Fr(b.d,b.n),raw:1,w:'Zamijeni brojnik i nazivnik: '+fh(b.d,b.n)+'.'},
   {p:'Sad pomnoži: '+H(a)+' · '+fh(b.d,b.n)+'. Ne moraš još kratiti.',k:'f',a:R,raw:1,fin:1,w:H(a)+' · '+fh(b.d,b.n)+' = '+fh(a.n+' · '+b.d,a.d+' · '+b.n)+' = '+fh(a.n*b.d,a.d*b.n)+'.'},
   {p:'Zapiši skraćen rezultat.',k:'f',a:R,w:e+' = '+m.c}];
  return T}
function g_d3(){var f=rp([2,3,4,5,7,8,9]),a,b;if(ri(0,2)){a=I(ri(2,17));b=f}else{a=f;b=I(ri(2,9))}var m=solDiv(a,b),e=H(a)+' : '+H(b);
  return one(e,fdiv(V(a),V(b)),'Prirodni broj zapiši kao razlomak s nazivnikom 1. Zatim množi recipročnim brojem djelitelja.',e+' = '+m.c+nt(m),X(a)+'/'+X(b))}
function g_d4(){var r=ri(0,9),a,b;if(r<6){a=rm(D3,4);b=rm(D3,3)}else if(r<8){a=rm(D3,4);b=rp(D2)}else{a=rp(D2);b=rm(D3,3)}
  var R=fdiv(V(a),V(b));if(R.n/R.d>30||R.n===R.d)return null;var m=solDiv(a,b),e=H(a)+' : '+H(b);
  return one(e,R,'Mješovite brojeve prvo pretvori u neprave razlomke. Zatim množi recipročnim brojem djelitelja.',e+' = '+m.c+nt(m),X(a)+'/'+X(b))}
function g_d5(v,g){var a=ri(0,3)?rp(D2):rq(D2,11),b=rp(D2);if(!a)return null;var va=V(a),vb=V(b);if(va.n*vb.d===vb.n*va.d)return null;
  var R=fdiv(va,vb),m=solDiv(a,b),e=dfh(H(a),H(b)),
   T={q:'Izračunaj dvojni razlomak: '+e,parts:[{k:'f',a:R}],h:'Glavna razlomačka crta znači dijeljenje: gornji razlomak podijeli donjim. Kraće: vanjski puta vanjski kroz unutarnji puta unutarnji.',
    s:e+' = '+H(a)+' : '+H(b)+' = '+m.c+nt(m)+'<br>'+sm('Kraće, vanjski puta vanjski kroz unutarnji puta unutarnji:')+fh(a.n+' · '+b.d,a.d+' · '+b.n),ex:X(a)+'/'+X(b)};
  T.steps=[{p:'Zapiši kao dijeljenje: '+H(a)+' : '+H(b)+'. Koji je broj recipročan djelitelju?',k:'f',a:Fr(b.d,b.n),raw:1,w:'Djelitelj je donji razlomak '+H(b)+'. Recipročni broj je '+fh(b.d,b.n)+'.'},
   {p:'Pomnoži '+H(a)+' · '+fh(b.d,b.n)+' i zapiši skraćen rezultat.',k:'f',a:R,w:H(a)+' : '+H(b)+' = '+m.c}];
  return T}
var DEC=[['0,5',1,2,5,10],['1,5',3,2,15,10],['2,5',5,2,25,10],['0,2',1,5,2,10],['0,4',2,5,4,10],['0,6',3,5,6,10],['1,2',6,5,12,10],['0,25',1,4,25,100],['0,75',3,4,75,100],['5,5',11,2,55,10],['0,1',1,10,1,10],['0,3',3,10,3,10]];
function rdec(){var x=pk(DEC),o=Q(x[1],x[2]);o.dec=x[0];o.rn=x[3];o.rd=x[4];return o}
function asF(o){if(o.dec)return o.dec+' = '+(o.rn===o.n?fh(o.n,o.d):fh(o.rn,o.rd)+' = '+fh(o.n,o.d));if(o.n===0)return o.w+' = '+fh(o.w,1);if(o.w)return H(o)+' = '+ih(o);return ''}
function g_d6(){var v=ri(0,4),a,b;
  if(v===0){a=I(ri(2,9));b=rp(D2)}else if(v===1){a=rp(D2);b=I(ri(2,9))}else if(v===2){a=rdec();b=ri(0,1)?rm([2,3,5],2):rp([3,4,5,6,8])}else if(v===3){a=rm(D3,3);b=rp(D2)}else{a=rp(D2);b=rm(D3,3)}
  var R=fdiv(V(a),V(b));if(R.n===R.d||R.n/R.d>30)return null;
  var pre=[asF(a),asF(b)].filter(Boolean).map(function(x){return sm('Zapiši kao razlomak:')+x+'<br>'}).join(''),A=imp(a),B=imp(b),m=solDiv(Q(A.n,A.d),Q(B.n,B.d)),e=dfh(H(a),H(b));
  return{q:'Izračunaj dvojni razlomak: '+e,parts:[{k:'f',a:R}],h:'Sve zapiši kao razlomke: prirodni broj s nazivnikom 1, mješoviti kao nepravi razlomak, decimalni kao razlomak (0,5 = '+fh(5,10)+'). Zatim gornji podijeli donjim.',
   s:pre+e+' = '+fh(A.n,A.d)+' : '+fh(B.n,B.d)+' = '+m.c+nt(m),ex:X(a)+'/'+X(b)}}
function g_d7(){var a=rp(D4),b=rp(D4),c=rp(D4),e=rp(D4),s1=pk([1,-1]),s2=pk([1,-1]);if(a.d===b.d||c.d===e.d)return null;
  var T=s1>0?fadd(V(a),V(b)):fsb(V(a),V(b)),B=s2>0?fadd(V(c),V(e)):fsb(V(c),V(e));if(T.n<=0||B.n<=0)return null;
  var R=fdiv(T,B);if(R.n===R.d)return null;var S1=s1>0?' + ':' − ',S2=s2>0?' + ':' − ',top=H(a)+S1+H(b),bot=H(c)+S2+H(e),m=solDiv(Q(T.n,T.d),Q(B.n,B.d));
  return{q:'Izračunaj: '+dfh(top,bot),parts:[{k:'f',a:R}],h:'Prvo izračunaj račun iznad glavne crte, zatim onaj ispod nje. Na kraju gornji rezultat podijeli donjim.',
   s:sm('Gore:')+top+' = '+solAS(a,b,s1)+'<br>'+sm('Dolje:')+bot+' = '+solAS(c,e,s2)+'<br>'+sm('Zatim:')+fh(T.n,T.d)+' : '+fh(B.n,B.d)+' = '+m.c+nt(m),
   ex:'('+X(a)+(s1>0?'+':'-')+X(b)+')/('+X(c)+(s2>0?'+':'-')+X(e)+')'}}
function g_k1(){var o=rq([2,3,4,5,6,7,8,9,10],12);if(!o)return null;var e=sq(par(H(o)));
  return one(e,Fr(o.n*o.n,o.d*o.d),'Kvadrirati znači pomnožiti broj samim sobom: kvadriraj i brojnik i nazivnik.',e+' = '+H(o)+' · '+H(o)+' = '+fh(o.n+' · '+o.n,o.d+' · '+o.d)+' = '+chain(o.n*o.n,o.d*o.d).join(' = '),X(o)+'**2')}
function g_k2(){var n=ri(2,9),d=ri(2,9);if(gcd(n,d)>1)return null;var top=ri(0,1),e=top?fh(sq(n),d):fh(n,sq(d));
  return one(e,top?Fr(n*n,d):Fr(n,d*d),'Pazi: nema zagrade! Kvadrira se samo ono na čemu piše dvojka.',e+' = '+(top?fh(n+' · '+n,d):fh(n,d+' · '+d))+' = '+chain(top?n*n:n,top?d:d*d).join(' = ')+'<br>'+sm('Kvadrira se samo '+(top?'brojnik':'nazivnik')+'.'),top?'F('+n+'**2,'+d+')':'F('+n+','+d+'**2)')}
function g_k3(){var o=rm([2,3,4,5],3),i=imp(o),e=sq(par(H(o)));
  return one(e,Fr(i.n*i.n,i.d*i.d),'Mješoviti broj prvo pretvori u nepravi razlomak, a zatim kvadriraj brojnik i nazivnik.',e+' = '+sq(par(ih(o)))+' = '+fh(i.n+' · '+i.n,i.d+' · '+i.d)+' = '+chain(i.n*i.n,i.d*i.d).join(' = '),X(o)+'**2')}
function g_r1(v,g){var A=rp(D3),B=rp(D3),C=rp(D3),f=g?ri(0,3):ri(0,5),mul=f===0||f===1||f===4,Mv=mul?fmul(V(B),V(C)):fdiv(V(B),V(C)),op=mul?' · ':' : ',first=H(B)+op+H(C),pm,e,R,ex;
  if(Mv.d>60||(!mul&&B.n===C.n&&B.d===C.d))return null;
  if(f===0||f===2){pm=1;e=H(A)+' + '+first;R=fadd(V(A),Mv);ex=X(A)+'+'+X(B)+(mul?'*':'/')+X(C)}
  else if(f===1||f===3){pm=-1;e=H(A)+' − '+first;R=fsb(V(A),Mv);ex=X(A)+'-'+X(B)+(mul?'*':'/')+X(C)}
  else if(f===4){pm=-1;e=first+' − '+H(A);R=fsb(Mv,V(A));ex=X(B)+'*'+X(C)+'-'+X(A)}
  else{pm=1;e=first+' + '+H(A);R=fadd(Mv,V(A));ex=X(B)+'/'+X(C)+'+'+X(A)}
  if(R.n<=0)return null;
  var m=mul?solMul(B,C):solDiv(B,C),MO=OF(Mv),two=f>=4?solAS(MO,A,pm):solAS(A,MO,pm),second=f>=4?H(MO)+(pm>0?' + ':' − ')+H(A):H(A)+(pm>0?' + ':' − ')+H(MO),
   T=one(e,R,'Redoslijed: prvo množenje i dijeljenje, tek onda zbrajanje i oduzimanje.',sm('Prvo '+(mul?'množenje':'dijeljenje')+':')+first+' = '+m.c+'<br>'+sm('Zatim:')+second+' = '+two,ex);
  if(f<4)T.steps=[{p:'Što računaš prvo?',k:'c',o:[first,H(A)+(pm>0?' + ':' − ')+H(B)],a:0,w:'Množenje i dijeljenje dolaze prije zbrajanja i oduzimanja, pa je prvo '+first+'.'},
    {p:'Izračunaj: '+first,k:'f',a:Mv,raw:1,w:first+' = '+m.c},
    {p:'Sad dovrši: '+second+'. Zapiši skraćen rezultat.',k:'f',a:R,w:second+' = '+two}];
  return T}
function g_r2(){var A=rp(D3),B=rp(D3),C=rp(D3),f=ri(0,3),pm=f===1?-1:f===3?pk([1,-1]):1;if(A.d===B.d)return null;
  var S=pm>0?fadd(V(A),V(B)):fsb(V(A),V(B));if(S.n<=0)return null;
  var SO=OF(S),sgn=pm>0?' + ':' − ',br=par(H(A)+sgn+H(B)),inner='('+X(A)+(pm>0?'+':'-')+X(B)+')',e,R,m,ex,second;
  if(f<2){e=br+' · '+H(C);R=fmul(S,V(C));m=solMul(SO,C);ex=inner+'*'+X(C);second=H(SO)+' · '+H(C)}
  else if(f===2){e=br+' : '+H(C);R=fdiv(S,V(C));m=solDiv(SO,C);ex=inner+'/'+X(C);second=H(SO)+' : '+H(C)}
  else{e=H(C)+' · '+br;R=fmul(V(C),S);m=solMul(C,SO);ex=X(C)+'*'+inner;second=H(C)+' · '+H(SO)}
  return one(e,R,'Redoslijed: prvo ono u zagradi, zatim množenje ili dijeljenje.',sm('Prvo zagrada:')+H(A)+sgn+H(B)+' = '+solAS(A,B,pm)+'<br>'+sm('Zatim:')+second+' = '+m.c,ex)}
function g_r3(){var A=rq([2,3,4,5],5),B=rp(D3),f=ri(0,3);if(!A)return null;var A2=Fr(A.n*A.n,A.d*A.d),sqA=sq(par(H(A))),k=sm('Prvo kvadriranje:')+sqA+' = '+SH(A2)+'<br>'+sm('Zatim:'),e,R,s,ex;
  if(f===0){e=sqA+' + '+H(B);R=fadd(A2,V(B));s=k+SH(A2)+' + '+H(B)+' = '+solAS(OF(A2),B,1);ex=X(A)+'**2+'+X(B)}
  else if(f===1){R=fsb(V(B),A2);if(R.n<=0)return null;e=H(B)+' − '+sqA;s=k+H(B)+' − '+SH(A2)+' = '+solAS(B,OF(A2),-1);ex=X(B)+'-'+X(A)+'**2'}
  else if(f===2){e=sqA+' · '+H(B);R=fmul(A2,V(B));s=k+SH(A2)+' · '+H(B)+' = '+solMul(OF(A2),B).c;ex=X(A)+'**2*'+X(B)}
  else{if(A.d===B.d||A.n>A.d)return null;var S=fadd(V(A),V(B));e=sq(par(H(A)+' + '+H(B)));R=Fr(S.n*S.n,S.d*S.d);
    s=sm('Prvo zagrada:')+H(A)+' + '+H(B)+' = '+solAS(A,B,1)+'<br>'+sm('Zatim kvadriranje:')+sq(par(SH(S)))+' = '+chain(S.n*S.n,S.d*S.d).join(' = ');ex='('+X(A)+'+'+X(B)+')**2'}
  return one(e,R,'Redoslijed: 1. zagrade, 2. kvadriranje, 3. množenje i dijeljenje, 4. zbrajanje i oduzimanje.',s,ex)}
var NAZ=[[2,3,6],[2,4,8],[2,5,10],[3,4,12],[2,3,4],[3,6,9]];
function g_a1(){var F=shuf(pk(NAZ)),a=rp([F[0]]),b=rp([F[1]]),c=rp([F[2]]),f=ri(0,2),s1=f===2?-1:1,s2=f===1?-1:1;
  var L=lcm(lcm(a.d,b.d),c.d),x=a.n*L/a.d,y=b.n*L/b.d,z=c.n*L/c.d,r=x+s1*y+s2*z;if(r<=0||x+s1*y<=0)return null;
  var S1=s1>0?' + ':' − ',S2=s2>0?' + ':' − ',ex='a'+S1+'b'+S2+'c';
  return{q:'Zadano je a = '+H(a)+', b = '+H(b)+', c = '+H(c)+'.<br>Izračunaj: '+ex,parts:[{k:'f',a:Fr(r,L)}],h:'Umjesto slova upiši zadane razlomke. Zatim sve svedi na zajednički nazivnik '+L+'.',
   s:ex+' = '+H(a)+S1+H(b)+S2+H(c)+' = '+fh(x,L)+S1+fh(y,L)+S2+fh(z,L)+' = '+fh(x+S1+y+S2+z,L)+' = '+chain(r,L).join(' = '),ex:X(a)+(s1>0?'+':'-')+X(b)+(s2>0?'+':'-')+X(c)}}
function g_a2(){var F=shuf(pk(NAZ)),a=rp([F[0]]),c=rp([F[1]]),n=ri(2,6),m=ri(2,6),sg=pk([1,-1]),P1=fmul(Fr(n),V(a)),P2=fmul(Fr(m),V(c)),R=sg>0?fadd(P1,P2):fsb(P1,P2);if(R.n<=0)return null;
  var S=sg>0?' + ':' − ',ex=n+' · a'+S+m+' · c';
  return{q:'Zadano je a = '+H(a)+', c = '+H(c)+'.<br>Izračunaj: '+ex,parts:[{k:'f',a:R}],h:'Umjesto slova upiši razlomke. Prvo oba množenja, zatim '+(sg>0?'zbrajanje':'oduzimanje')+'.',
   s:ex+' = '+n+' · '+H(a)+S+m+' · '+H(c)+' = '+SH(P1)+S+SH(P2)+' = '+solAS(OF(P1),OF(P2),sg),ex:n+'*'+X(a)+(sg>0?'+':'-')+m+'*'+X(c)}}
function g_a3(){var k=ri(2,6),c=ri(1,4),a=ri(0,9)<6?rp([2,3,4,5,6,10]):rm([2,3,5],3),sg=ri(0,3)?1:-1,P=fmul(Fr(k),V(a)),R=sg>0?fadd(P,Fr(c)):fsb(P,Fr(c));if(R.n<=0||(R.n===V(a).n&&R.d===V(a).d))return null;
  var S=sg>0?' + ':' − ',ex=k+'a'+S+c,m=solMul(I(k),a);
  return{q:'Izračunaj vrijednost izraza '+ex+' za a = '+H(a)+'.',parts:[{k:'f',a:R}],h:k+'a znači '+k+' · a. Umjesto a upiši '+H(a)+', pomnoži, pa '+(sg>0?'dodaj':'oduzmi')+' '+c+'.',
   s:ex+' = '+k+' · '+H(a)+S+c+'<br>'+sm('Množenje:')+k+' · '+H(a)+' = '+m.c+'<br>'+sm('Zatim:')+SH(P)+S+c+' = '+solAS(OF(P),I(c),sg),ex:k+'*'+X(a)+(sg>0?'+':'-')+c}}
function g_a4(){var x=rp([2,3,4,5,6]),p=ri(2,7),q=ri(2,7),r=ri(2,7),three=ri(0,3)>0,k=three?p+q-r:p+q;if(k<=1)return null;
  var ex=three?p+'x + '+q+'x − '+r+'x':p+'x + '+q+'x',num=three?p*x.n+' + '+q*x.n+' − '+r*x.n:p*x.n+' + '+q*x.n;
  return{q:'Izračunaj vrijednost izraza '+ex+' za x = '+H(x)+'.',parts:[{k:'f',a:Fr(k*x.n,x.d)}],h:'Umjesto svakog x upiši '+H(x)+'. Svi razlomci imaju isti nazivnik, pa računaj samo s brojnicima.',
   s:ex+' = '+p+' · '+H(x)+' + '+q+' · '+H(x)+(three?' − '+r+' · '+H(x):'')+' = '+fh(num,x.d)+' = '+chain(k*x.n,x.d).join(' = ')+'<br>'+sm('Kraće: '+ex+' = '+k+'x.'),ex:'('+p+'+'+q+(three?'-'+r:'')+')*'+X(x)}}
function g_a5(){var x=pk([Q(1,2),Q(2,3),Q(3,2),Q(3,4),Q(1,3),Q(2,5),Q(4,3),Q(5,2),Q(1,4),Q(3,5)]),c=ri(1,3),X2=Fr(x.n*x.n,x.d*x.d),ex=sq('x')+' + '+c;
  return{q:'Izračunaj vrijednost izraza '+ex+' za x = '+H(x)+'.',parts:[{k:'f',a:fadd(X2,Fr(c))}],h:sq('x')+' znači x · x. Prvo kvadriraj '+H(x)+', a zatim dodaj '+c+'.',
   s:ex+' = '+sq(par(H(x)))+' + '+c+' = '+SH(X2)+' + '+c+' = '+solAS(OF(X2),I(c),1),ex:X(x)+'**2+'+c}}
function lets(){var k=ri(2,4),L=shuf('abcdmnxy'.split('')).slice(0,k).sort(),cut=ri(1,k-1);return[L.slice(0,cut).join(''),L.slice(cut).join(''),L.join('')]}
function monoT(h1,h2,L,coef,s,ex){return{q:'Pojednostavi: '+h1+L[0]+' · '+h2+L[1],parts:[{k:'f',a:coef,l:'Broj ispred slova (koeficijent):'},{k:'c',l:'Slova:',o:[L[2],L[2].slice(0,-1),L[0]+' + '+L[1]],a:0}],h:'Brojeve pomnoži s brojevima, a slova samo prepiši jedno do drugog, po abecedi.',s:s,ex:ex}}
function g_a6(){var L=lets(),c1=ri(0,3)?ri(2,6):1,c2=ri(2,9),k=c1*c2,h1=c1===1?'':String(c1);
  return monoT(h1,String(c2),L,Fr(k),h1+L[0]+' · '+c2+L[1]+' = '+(c1===1?'':c1+' · ')+c2+' · '+L[0]+' · '+L[1]+' = <b>'+k+L[2]+'</b>',c1+'*'+c2)}
function g_a7(){var L=lets(),v=ri(0,2),c1,c2,h1,h2,pre='';
  if(v===0){var d=pk([['0,1',1,10,[10,20,30]],['0,5',1,2,[2,4,6,8]],['0,2',1,5,[5,10,15]],['0,25',1,4,[4,8,12]]]);c1=Fr(d[1],d[2]);h1=d[0];c2=Fr(pk(d[3]));h2=String(c2.n);pre=d[0]+' = '+fh(d[1],d[2])+'. '}
  else if(v===1){var f=rp([2,3,4,5]);c1=V(f);h1=H(f);c2=Fr(f.d*ri(1,4));h2=String(c2.n)}
  else{var a=rp([2,3,4,5,6]),b=rp([2,3,4,5,6]);if(gcd(a.n,b.d)===1&&gcd(b.n,a.d)===1)return null;c1=V(a);h1=H(a);c2=V(b);h2=H(b)}
  var k=fmul(c1,c2),u=k.n===1&&k.d===1;
  return monoT(h1,h2,L,k,sm(pre+'Brojevi:')+h1+' · '+h2+' = '+SH(k)+'<br>'+sm('Slova:')+L[0]+' · '+L[1]+' = '+L[2]+'<br>'+sm('Rezultat:')+'<b>'+(u?'':SH(k))+L[2]+'</b>'+(u?'<br>'+sm('Koeficijent 1 ne pišemo.'):''),'F('+c1.n+','+c1.d+')*F('+c2.n+','+c2.d+')')}
function g_o1(){var b=pk([2,3,4,5,6,8,10]),a=ri(1,b-1);if(gcd(a,b)>1)return null;var n=b*ri(2,12),m=solMul(Q(a,b),I(n));
  return{q:'Koliko je '+fh(a,b)+' od '+n+'?',parts:[{k:'f',a:Fr(a*n,b)}],h:'Riječ „od” znači puta: '+fh(a,b)+' · '+n+'. Prvo skrati '+n+' i '+b+'.',s:fh(a,b)+' od '+n+' = '+fh(a,b)+' · '+n+' = '+m.c+nt(m),ex:'F('+a+','+b+')*'+n}}
function g_o2(){var P=[3,4,5,6,8,9,10,12],a=rp(P),b=rp(P);if(gcd(a.n,b.d)===1&&gcd(b.n,a.d)===1)return null;var m=solMul(a,b);
  return{q:'Koliko je '+H(a)+' od '+H(b)+'?',parts:[{k:'f',a:fmul(V(a),V(b))}],h:'Riječ „od” znači puta. Krati unakrsno prije množenja.',s:H(a)+' od '+H(b)+' = '+H(a)+' · '+H(b)+' = '+m.c+nt(m),ex:X(a)+'*'+X(b)}}
/* zadaci riječima i dijagrami su stalni (fx = broj inačica) */
var W1=[{t:'Razred ima 24 učenika. '+fh(5,6)+' učenika trenira neki sport. Koliko učenika trenira sport?',l:'Odgovor: Sport trenira',u:'učenika.',a:20,s:fh(5,6)+' od 24 = '+fh(5,6)+' · 24 = 5 · 4 = <b>20</b>'},
 {t:'Knjiga ima 240 stranica. Maja je pročitala '+fh(5,8)+' knjige. Koliko je stranica pročitala?',l:'Odgovor: Pročitala je',u:'stranica.',a:150,s:fh(5,8)+' od 240 = '+fh(5,8)+' · 240 = 5 · 30 = <b>150</b>'},
 {t:'Put do škole dug je 900 metara. Luka je prešao '+fh(2,3)+' puta. Koliko je metara prešao?',l:'Odgovor: Prešao je',u:'metara.',a:600,s:fh(2,3)+' od 900 = '+fh(2,3)+' · 900 = 2 · 300 = <b>600</b>'}];
function g_w1(v){var x=W1[v];return{tx:1,q:x.t,parts:[{k:'n',l:x.l,u:x.u,a:x.a}],h:'Traži se dio od cjeline. Riječ „od” znači puta: razlomak pomnoži ukupnim brojem.',s:x.s}}
function g_w2(v){var hint='Put je brzina puta vrijeme. Mješovite brojeve prvo pretvori u neprave razlomke.',a,b,m;
  if(v<2){a=v?M(80,1,2):M(18,1,2);b=v?M(1,1,3):M(2,1,2);m=solMul(a,b);
    return{tx:1,q:(v?'Automobil vozi ':'Biciklist vozi ')+H(a)+' km na sat. Koliko kilometara prijeđe za '+H(b)+' sata?',parts:[{k:'f',l:'Odgovor: Prijeđe',u:'km.',a:fmul(V(a),V(b))}],h:hint,s:sm('put = brzina · vrijeme')+'<br>'+H(a)+' · '+H(b)+' = '+m.c+nt(m),ex:X(a)+'*'+X(b)}}
  a=M(15,1,2);b=M(12,3,4);var S=fadd(V(a),V(b));
  return{tx:1,q:'Dva biciklista krenu istodobno s istog mjesta u suprotnim smjerovima. Prvi vozi '+H(a)+' km na sat, a drugi '+H(b)+' km na sat. Koliko su kilometara udaljeni nakon 2 sata?',parts:[{k:'f',l:'Odgovor: Udaljeni su',u:'km.',a:fmul(S,Fr(2))}],h:hint+' Svaki prijeđe svoj put, a udaljenost je zbroj ta dva puta.',
   s:sm('U jednom satu udalje se za:')+H(a)+' + '+H(b)+' = '+solAS(a,b,1)+'<br>'+sm('Za 2 sata:')+MH(S)+' · 2 = '+solMul(OF(S),I(2)).c,ex:'('+X(a)+'+'+X(b)+')*2'}}
var W4=[{t:'U razredu je 25 učenika. 20 % učenika nosi naočale. Koliko učenika nosi naočale?',l:'Odgovor: Naočale nosi',u:'učenika.',p:20,x:25},
 {t:'Iva dobiva 40 € džeparca mjesečno. 15 % stavlja u kasicu. Koliko eura mjesečno stavi u kasicu?',l:'Odgovor: U kasicu stavi',u:'eura.',p:15,x:40},
 {t:'U voćnjaku je 300 stabala. 35 % stabala su jabuke. Koliko je stabala jabuka u voćnjaku?',l:'Odgovor: U voćnjaku je',u:'stabala jabuka.',p:35,x:300}];
function g_w4(v){var w=W4[v],y=w.p*w.x/100;return{tx:1,q:w.t,parts:[{k:'n',l:w.l,u:w.u,a:y}],h:'Traži se postotni iznos: y = p % · x. Postotak zapiši kao razlomak s nazivnikom 100.',s:w.p+' % od '+w.x+' = '+fh(w.p,100)+' · '+w.x+' = '+fh(w.p*w.x,100)+' = <b>'+dc(y)+'</b>',ex:'F('+w.p+',100)*'+w.x}}
var W3=[{t:'Bicikl košta 320 €. Na sniženju je 15 %. Koliki je popust u eurima i koliko bicikl košta nakon sniženja?',p:15,x:320},
 {t:'Tenisice koštaju 85 €. Sniženje je 20 %. Koliki je popust u eurima i koliko tenisice koštaju nakon sniženja?',p:20,x:85},
 {t:'Perilica rublja košta 450 €. Tko plati gotovinom, dobiva 9 % popusta. Koliki je popust u eurima i koliko se plaća gotovinom?',p:9,x:450}];
function g_w3(v){var w=W3[v],y=w.p*w.x/100,z=w.x-y;return{tx:1,q:w.t,parts:[{k:'n',l:'Popust iznosi',u:'€.',a:y},{k:'n',l:'Nova cijena je',u:'€.',a:z}],h:'Prvo izračunaj postotni iznos (popust): y = p % · x. Zatim ga oduzmi od cijene.',
  s:sm('Popust:')+w.p+' % od '+w.x+' = '+fh(w.p,100)+' · '+w.x+' = '+fh(w.p*w.x,100)+' = <b>'+dc(y)+' €</b><br>'+sm('Nova cijena:')+w.x+' − '+dc(y)+' = <b>'+dc(z)+' €</b>',ex:'F('+w.p+',100)*'+w.x,ex2:w.x+'-F('+w.p+',100)*'+w.x}}
function g_p2(v,g){var p=pk([5,10,15,20,25,30,40,50,60,75,4,8,12,2]),x=pk([20,40,50,60,80,100,120,150,200,250,300,400,500,600,800,900,1200]);if(p*x%100)return null;var y=p*x/100,
   T={q:'Koliko je '+p+' % od '+x+'?',parts:[{k:'n',a:y}],h:'Postotak je razlomak s nazivnikom 100: '+p+' % = '+fh(p,100)+'. Postotni iznos: y = p % · x.',s:p+' % od '+x+' = '+fh(p,100)+' · '+x+' = '+fh(p+' · '+x,100)+' = '+fh(p*x,100)+' = <b>'+y+'</b>',ex:'F('+p+',100)*'+x};
  T.steps=[{p:'Postotak je razlomak s nazivnikom 100. Upiši brojnik:',k:'i',l:p+' % =',u:'/ 100',a:p,w:p+' % = '+fh(p,100)+'.'},{p:'Izračunaj postotni iznos: '+fh(p,100)+' · '+x,k:'n',a:y,w:T.s}];
  return T}
function g_p3(){var p=pk([3,4,6,7,8,9,11,12,15,35,45]),x=ri(13,999);if(p*x%100===0)return null;var y=p*x/100;
  return{q:'Koliko je '+p+' % od '+x+'?',parts:[{k:'n',a:y}],h:'y = p % · x = '+fh(p,100)+' · '+x+'. Dijeljenje sa 100 pomiče decimalni zarez dva mjesta ulijevo.',s:p+' % od '+x+' = '+fh(p,100)+' · '+x+' = '+fh(p*x,100)+' = <b>'+dc(y)+'</b>',ex:'F('+p+',100)*'+x}}
var THEMES=[{t:'Omiljeno voće',h:'Voće',c:['jabuka','banana','jagoda','naranča']},{t:'Omiljena boja',h:'Boja',c:['plava','crvena','zelena','žuta','ljubičasta']},{t:'Kućni ljubimci',h:'Ljubimac',c:['pas','mačka','ribica','papiga']},{t:'Omiljeni predmet',h:'Predmet',c:['matematika','tjelesni','likovni','glazbeni','priroda']}];
function tbl(th,f){return '<table class="ft"><tr><th>'+th.h+'</th><th>Frekvencija</th></tr>'+th.c.map(function(c,i){return '<tr><td>'+c+'</td><td>'+f[i]+'</td></tr>'}).join('')+'</table>'}
function g_s1(){var th=pk(THEMES),f=th.c.map(function(){return ri(1,9)}),i=ri(0,f.length-1);
  return{tx:1,q:'<p><b>'+th.t+'</b></p>'+tbl(th,f),parts:[{k:'i',l:'Frekvencija podatka „'+th.c[i]+'”:',a:f[i]},{k:'i',l:'Ukupan broj podataka:',a:sum(f)}],h:'Frekvencija kazuje koliko se puta podatak pojavljuje: pročitaj je iz tablice. Ukupan broj podataka je zbroj svih frekvencija.',s:'Frekvencija podatka „'+th.c[i]+'” je <b>'+f[i]+'</b>.<br>'+sm('Ukupno:')+f.join(' + ')+' = <b>'+sum(f)+'</b>'}}
function g_s2(){var th=pk(THEMES),f=th.c.map(function(){return ri(1,12)}),t=sum(f);if([12,15,16,18,20,24,25,30,36,40].indexOf(t)<0)return null;var i=ri(0,f.length-1);
  return{tx:1,q:'<p><b>'+th.t+'</b></p>'+tbl(th,f)+'<p>Kolika je relativna frekvencija podatka „'+th.c[i]+'”?</p>',parts:[{k:'f',a:Fr(f[i],t)}],h:'Relativna frekvencija = frekvencija podatka : ukupan broj podataka. Prvo zbroji sve frekvencije. Na kraju skrati.',s:sm('Ukupno:')+f.join(' + ')+' = '+t+'<br>'+sm('Relativna frekvencija:')+chain(f[i],t).join(' = '),ex:'F('+f[i]+','+t+')'}}
var DS=[{t:'Omiljeni sport u 6. a',h:'Sport',c:['nogomet','košarka','rukomet','plivanje','tenis'],f:[8,5,3,6,2],d:[0,3]},
 {t:'Prodani sladoledi u jednom satu',h:'Okus',c:['čokolada','vanilija','jagoda','limun'],f:[9,6,7,3],d:[0,3]},
 {t:'Kako učenici dolaze u školu',h:'Način',c:['pješice','autobus','auto','bicikl'],f:[10,7,5,2],d:[1,3]}];
function chart(c,f,small){var n=c.length,top=Math.max.apply(null,f)+1,W=small?260:420,Hh=small?170:230,L=30,B=small?24:30,T=10,pw=(W-L-8)/n,bw=pw*.62,ph=Hh-B-T,s='<svg class="chart" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="Stupčasti dijagram">';
  for(var y=0;y<=top;y++){var yy=T+ph-ph*y/top;s+='<line x1="'+L+'" x2="'+(W-4)+'" y1="'+yy+'" y2="'+yy+'" stroke="'+(y?'#e6d3c2':'#1b1a1f')+'" stroke-width="'+(y?1:2)+'"/>'+((!small||y%2===0)?'<text x="'+(L-6)+'" y="'+(yy+4)+'" text-anchor="end">'+y+'</text>':'')}
  f.forEach(function(v,i){var x=L+pw*i+(pw-bw)/2,h=ph*v/top;s+='<rect x="'+x+'" y="'+(T+ph-h)+'" width="'+bw+'" height="'+h+'" rx="3" fill="#e8590c"/><text x="'+(x+bw/2)+'" y="'+(Hh-B+16)+'" text-anchor="middle">'+(small?c[i].slice(0,3)+'.':c[i])+'</text>'});
  return s+'</svg>'}
function g_s3(v){var D=DS[v];return{tx:1,q:'<p><b>'+D.t+'</b></p>'+chart(D.c,D.f)+'<p>Očitaj dijagram i popuni tablicu frekvencija.</p>',parts:D.c.map(function(c,i){return{k:'i',l:c+':',a:D.f[i]}}),h:'Visina stupca odgovara frekvenciji. Od vrha stupca pogledaj ulijevo, na brojeve uz os.',s:D.c.map(function(c,i){return c+': <b>'+D.f[i]+'</b>'}).join(', ')}}
function g_s4(v){var D=DS[v],mx=D.f.indexOf(Math.max.apply(null,D.f)),i=D.d[0],j=D.d[1];
  return{tx:1,q:'<p><b>'+D.t+'</b></p>'+chart(D.c,D.f),parts:[{k:'c',l:'Koji podatak ima najveću frekvenciju?',o:D.c.slice(),a:mx,ns:1},{k:'i',l:'Koliko je ukupno podataka?',a:sum(D.f)},{k:'i',l:'Koliko je više odgovora „'+D.c[i]+'” nego „'+D.c[j]+'”?',a:D.f[i]-D.f[j]}],h:'Najveću frekvenciju ima najviši stupac. Za ukupan broj zbroji visine svih stupaca.',
   s:sm('Najviši stupac:')+'<b>'+D.c[mx]+'</b> ('+D.f[mx]+')<br>'+sm('Ukupno:')+D.f.join(' + ')+' = <b>'+sum(D.f)+'</b><br>'+sm('Razlika:')+D.f[i]+' − '+D.f[j]+' = <b>'+(D.f[i]-D.f[j])+'</b>'}}
function g_s5(v){var D=DS[v],f=D.f,a=f.slice(),b=f.slice(),t=a[0];a[0]=a[1];a[1]=t;b[2]+=2;
  return{tx:1,q:'<p><b>'+D.t+'</b></p>'+tbl(D,f)+'<p>Koji stupčasti dijagram prikazuje podatke iz tablice?</p>',parts:[{k:'c',o:[chart(D.c,f,1),chart(D.c,a,1),chart(D.c,b,1)],a:0}],h:'Usporedi stupac po stupac: visina svakog stupca mora biti jednaka frekvenciji iz tablice.',s:'Točan je dijagram u kojem su visine stupaca redom '+f.join(', ')+'.'}}

var SKD=[['z1','z','Jednaki nazivnici',g_z1],['z2','z','Prirodni broj i razlomak',g_z2],['z3','z','Zbrajanje, različiti nazivnici',g_z3],['z4','z','Oduzimanje, različiti nazivnici',g_z4],['z5','z','Zbrajanje mješovitih brojeva',g_z5],['z6','z','Oduzimanje mješovitih brojeva',g_z6],
 ['m1','m','Prirodni broj · razlomak',g_m1],['m2','m','Razlomak · razlomak',g_m2],['m3','m','Množenje s kraćenjem',g_m3],['m4','m','Tri razlomka',g_m4],['m5','m','Množenje mješovitih brojeva',g_m5],['m6','m','Mješoviti · prirodni broj',g_m6],
 ['d1','d','Recipročni broj',g_d1],['d2','d','Razlomak : razlomak',g_d2],['d3','d','Dijeljenje s prirodnim brojem',g_d3],['d4','d','Dijeljenje mješovitih brojeva',g_d4],['d5','d','Dvojni razlomak',g_d5],['d6','d','Dvojni: prirodni, mješoviti, decimalni',g_d6],['d7','d','Dvojni razlomak s računom',g_d7],
 ['k1','k','Kvadrat razlomka',g_k1],['k2','k','Kvadrat bez zagrade',g_k2],['k3','k','Kvadrat mješovitog broja',g_k3],['r1','k','Redoslijed bez zagrada',g_r1],['r2','k','Redoslijed sa zagradama',g_r2],['r3','k','Redoslijed s kvadratom',g_r3],
 ['a1','a','Vrijednost izraza a ± b ± c',g_a1],['a2','a','Vrijednost izraza s množenjem',g_a2],['a3','a','Vrijednost izraza za zadani a',g_a3],['a4','a','Izraz s više x',g_a4],['a5','a','Izraz s kvadratom',g_a5],['a6','a','Množenje monoma',g_a6],['a7','a','Monomi s razlomkom ili decimalnim brojem',g_a7],
 ['o1','p','Razlomak od broja',g_o1],['o2','p','Razlomak od razlomka',g_o2],['w1','p','Riječima: dio od cjeline',g_w1,3],['w2','p','Riječima: put',g_w2,3],['p2','p','Postotni iznos',g_p2],['p3','p','Postotni iznos, decimalni rezultat',g_p3],['w4','p','Riječima: postotak',g_w4,3],['w3','p','Riječima: popust',g_w3,3],
 ['s1','s','Frekvencija iz tablice',g_s1],['s2','s','Relativna frekvencija',g_s2],['s3','s','Očitavanje dijagrama',g_s3,3],['s4','s','Pitanja o dijagramu',g_s4,3],['s5','s','Dijagram za tablicu',g_s5,3]];
var SK={},SKL=SKD.map(function(x){var s={id:x[0],st:x[1],nm:x[2],gen:x[3],fx:x[4]||0};SK[s.id]=s;return s});
function okTask(t){return t.parts.concat(t.steps||[]).every(function(p){return p.k==='f'?p.a.n>0&&p.a.d<=100&&p.a.n/p.a.d<=400:p.k==='c'?true:p.a>=0})}
function mixOpts(p){if(p.k!=='c'||p.ns)return;var idx=shuf(p.o.map(function(_,i){return i}));p.o=idx.map(function(i){return p.o[i]});p.a=idx.indexOf(p.a)}
function gen(id,v,g){var sk=SK[id];if(sk.fx&&(v==null||v>=sk.fx))v=ri(0,sk.fx-1);
  for(var i=0;i<3000;i++){var t=sk.gen(v,g);if(t&&okTask(t)){t.sk=id;t.v=sk.fx?v:null;t.parts.concat(t.steps||[]).forEach(mixOpts);return t}}
  throw new Error('gen '+id)}

/* ---------- pravila (kartice) ---------- */
function ex(h){return '<p class="ex">'+h+'</p>'}
function dbl(a,b,c,d){return dfh(fh(a,b),fh(c,d))}
var STS=[
{id:'z',nm:'Zbrajanje i oduzimanje',sub:'ponavljanje',c:'#e8590c',les:[
 {id:'Lz1',nm:'Jednaki i različiti nazivnici',seq:'z1 z1 z2 z3 z3 z4 z4',cards:[
  {h:'Jednaki nazivnici',b:'<p>Razlomke <b>jednakih nazivnika</b> zbrajamo tako da zbrojimo <b>brojnike</b>, a <b>nazivnik</b> prepišemo. Kod oduzimanja brojnike oduzmemo.</p>'+ex(fh(3,5)+' + '+fh(4,5)+' = '+fh('3 + 4',5)+' = '+fh(7,5)+' = '+mh(1,2,5))+'<p>Prirodni broj prvo zapiši kao razlomak s istim nazivnikom:</p>'+ex('1 − '+fh(3,8)+' = '+fh(8,8)+' − '+fh(3,8)+' = '+fh(5,8))},
  {h:'Različiti nazivnici',b:'<p>Prvo ih <b>svedemo na zajednički nazivnik</b>, a onda po starom.</p>'+ex(fh(3,4)+' + '+fh(1,3)+' = '+fh(9,12)+' + '+fh(4,12)+' = '+fh(13,12)+' = '+mh(1,1,12))+'<p>Na kraju rezultat <b>skrati do kraja</b>:</p>'+ex(fh(1,4)+' + '+fh(5,12)+' = '+fh(3,12)+' + '+fh(5,12)+' = '+fh(8,12)+' = '+fh(2,3))}]},
 {id:'Lz2',nm:'Mješoviti brojevi',seq:'z5 z5 z6 z6 z2',cards:[
  {h:'Mješoviti brojevi',b:'<p>Pretvori ih u <b>neprave razlomke</b> pa računaj kao i prije.</p>'+ex(mh(5,3,4)+' − '+mh(2,1,6)+' = '+fh(23,4)+' − '+fh(13,6)+' = '+fh(69,12)+' − '+fh(26,12)+' = '+fh(43,12)+' = '+mh(3,7,12))+'<p>Može i ovako: posebno cijeli, posebno razlomci.</p>'+ex(mh(2,1,2)+' + '+mh(3,3,4)+' = 5 + '+fh(5,4)+' = '+mh(6,1,4))+'<p>Kad oduzimaš od prirodnog broja, jedan cijeli pretvori u razlomak:</p>'+ex('10 − '+mh(1,1,4)+' = '+mh(9,4,4)+' − '+mh(1,1,4)+' = '+mh(8,3,4))}]}]},
{id:'m',nm:'Množenje',c:'#c92a2a',les:[
 {id:'Lm1',nm:'Prirodni broj i razlomak',seq:'m1 m1 m1 m2 m2',cards:[
  {h:'Množenje razlomaka',b:'<p>Množenje je kraće zbrajanje:</p>'+ex(fh(2,5)+' + '+fh(2,5)+' + '+fh(2,5)+' = 3 · '+fh(2,5)+' = '+fh(6,5))+'<p>Prirodni broj zapiši kao razlomak s nazivnikom 1 (3 = '+fh(3,1)+'). Zatim množi <b>brojnik s brojnikom, nazivnik s nazivnikom</b>.</p>'+ex('4 · '+fh(3,4)+' = '+fh(4,1)+' · '+fh(3,4)+' = '+fh(12,4)+' = 3')+ex(fh(2,3)+' · '+fh(5,7)+' = '+fh('2 · 5','3 · 7')+' = '+fh(10,21))+'<p>Pazi: 3 · '+fh(1,2)+' = '+fh(3,2)+', a '+mh(3,1,2)+' = 3 + '+fh(1,2)+'. To nije isto!</p>'}]},
 {id:'Lm2',nm:'Krati prije množenja',seq:'m2 m3 m3 m3 m4 m4',cards:[
  {h:'Krati prije množenja',b:'<p>Prije množenja smiješ <b>kratiti unakrsno</b>: brojnik jednog razlomka s nazivnikom drugog. Brojevi ostanu mali, a rezultat je odmah skraćen.</p>'+ex(fh(5,6)+' · '+fh(7,10)+' = '+fh(1,6)+' · '+fh(7,2)+' = '+fh(7,12)+'<br>'+sm('Kratimo 5 i 10 s 5.'))+'<p>Isto vrijedi i za tri razlomka: krati svaki brojnik s nazivnicima dok god ide.</p>'}]},
 {id:'Lm3',nm:'Mješoviti brojevi',seq:'m5* m5* m5 m6 m6 m5',cards:[
  {h:'Množenje mješovitih brojeva',b:'<p>Mješoviti broj <b>prvo pretvori u nepravi razlomak</b>, tek onda množi.</p>'+ex(mh(2,1,4)+' · '+mh(2,1,3)+' = '+fh(9,4)+' · '+fh(7,3)+' = '+fh(3,4)+' · '+fh(7,1)+' = '+fh(21,4)+' = '+mh(5,1,4))+ex(mh(3,2,3)+' · 12 = '+fh(11,3)+' · '+fh(12,1)+' = '+fh(11,1)+' · '+fh(4,1)+' = 44')}]}]},
{id:'d',nm:'Dijeljenje i dvojni razlomci',c:'#c2255c',les:[
 {id:'Ld1',nm:'Dijeljenje razlomaka',seq:'d1 d1 d2* d2* d2 d2',cards:[
  {h:'Recipročni broj',b:'<p>Recipročni broj dobiješ kad brojniku i nazivniku <b>zamijeniš mjesta</b>.</p>'+ex(fh(3,4)+' → '+fh(4,3)+' &nbsp; &nbsp; 5 = '+fh(5,1)+' → '+fh(1,5)+' &nbsp; &nbsp; '+mh(2,1,3)+' = '+fh(7,3)+' → '+fh(3,7))},
  {h:'Dijeljenje razlomaka',b:'<p>Razlomak se dijeli razlomkom tako da se <b>pomnoži recipročnim razlomkom djelitelja</b>.</p>'+ex(fh('a','b')+' : '+fh('c','d')+' = '+fh('a','b')+' · '+fh('d','c'))+ex(fh(2,3)+' : '+fh(3,4)+' = '+fh(2,3)+' · '+fh(4,3)+' = '+fh(8,9))+'<p>Prvi razlomak prepiši, znak : zamijeni znakom ·, a drugi razlomak okreni.</p>'}]},
 {id:'Ld2',nm:'Prirodni i mješoviti brojevi',seq:'d3 d3 d4 d4 d2',cards:[
  {h:'Prirodni i mješoviti brojevi',b:'<p>Prirodni broj zapiši kao razlomak s nazivnikom 1, a mješoviti kao nepravi razlomak. Dalje je sve isto.</p>'+ex('17 : '+fh(5,7)+' = '+fh(17,1)+' · '+fh(7,5)+' = '+fh(119,5)+' = '+mh(23,4,5))+ex(mh(4,3,5)+' : '+mh(2,3,10)+' = '+fh(23,5)+' : '+fh(23,10)+' = '+fh(23,5)+' · '+fh(10,23)+' = 2')}]},
 {id:'Ld3',nm:'Dvojni razlomci',seq:'d5* d5 d5 d6 d6 d7',cards:[
  {h:'Dvojni razlomci',b:'<p>Razlomačka crta znači dijeljenje: a : b = '+fh('a','b')+'. U dvojnom razlomku <b>glavna (duža) crta</b> dijeli gornji razlomak donjim.</p>'+ex(dbl(2,3,5,8)+' = '+fh(2,3)+' : '+fh(5,8)+' = '+fh(2,3)+' · '+fh(8,5)+' = '+fh(16,15)+' = '+mh(1,1,15))+'<p>Kraće: vanjski puta vanjski kroz unutarnji puta unutarnji, '+fh('2 · 8','3 · 5')+'.</p><p>Prirodni broj zapiši s nazivnikom 1. Ako je gore ili dolje račun, prvo izračunaj njega.</p>'+ex(dfh(6,fh(4,5))+' = '+fh(6,1)+' · '+fh(5,4)+' = '+fh(30,4)+' = '+fh(15,2)+' = '+mh(7,1,2))}]}]},
{id:'k',nm:'Kvadrati i redoslijed računanja',c:'#862e9c',les:[
 {id:'Lk1',nm:'Kvadrat razlomka',seq:'k1 k1 k2 k2 k3 k3',cards:[
  {h:'Kvadrat razlomka',b:'<p>Kvadrirati znači pomnožiti broj samim sobom.</p>'+ex(sq(par(fh(2,3)))+' = '+fh(2,3)+' · '+fh(2,3)+' = '+fh(4,9))+'<p><b>Pazi na zagradu!</b> Bez nje se kvadrira samo ono na čemu dvojka piše:</p>'+ex(fh(sq(2),3)+' = '+fh(4,3)+' '+sm('(kvadrira se samo brojnik)'))+ex(fh(2,sq(3))+' = '+fh(2,9)+' '+sm('(kvadrira se samo nazivnik)'))+'<p>Mješoviti broj prvo pretvori u nepravi razlomak:</p>'+ex(sq(par(mh(3,1,2)))+' = '+sq(par(fh(7,2)))+' = '+fh(49,4)+' = '+mh(12,1,4))}]},
 {id:'Lk2',nm:'Redoslijed računanja',seq:'r1* r1 r1 r2 r2 r3 r3',cards:[
  {h:'Redoslijed računanja',b:'<ol><li>zagrade</li><li>kvadriranje</li><li>množenje i dijeljenje</li><li>zbrajanje i oduzimanje</li></ol>'+ex(fh(2,3)+' − '+fh(1,8)+' : '+fh(3,4)+' = '+fh(2,3)+' − '+fh(1,8)+' · '+fh(4,3)+' = '+fh(2,3)+' − '+fh(1,6)+' = '+fh(3,6)+' = '+fh(1,2))+ex(par(fh(1,2)+' + '+fh(1,4))+' · '+fh(2,3)+' = '+fh(3,4)+' · '+fh(2,3)+' = '+fh(1,2))}]}]},
{id:'a',nm:'Algebarski izrazi',c:'#364fc7',les:[
 {id:'La1',nm:'Vrijednost izraza',seq:'a1 a1 a2 a2 a3 a3',cards:[
  {h:'Vrijednost izraza',b:'<p>Umjesto slova upiši zadani broj pa izračunaj. Između broja i slova je množenje: 5a znači 5 · a.</p>'+ex(sm('a = '+fh(1,3)+', c = '+fh(1,6))+'<br>5 · a − 2 · c = 5 · '+fh(1,3)+' − 2 · '+fh(1,6)+' = '+fh(5,3)+' − '+fh(1,3)+' = '+fh(4,3)+' = '+mh(1,1,3))}]},
 {id:'La2',nm:'Jedan izraz, razne vrijednosti',seq:'a4 a4 a4 a5 a5',cards:[
  {h:'Isti izraz, razne vrijednosti',b:'<p>Umjesto <b>svakog</b> x upiši isti broj.</p>'+ex(sm('5x + 4x − 3x za x = '+fh(1,2))+'<br>5 · '+fh(1,2)+' + 4 · '+fh(1,2)+' − 3 · '+fh(1,2)+' = '+fh('5 + 4 − 3',2)+' = '+fh(6,2)+' = 3')+'<p>Kvadrat: '+sq('x')+' znači x · x.</p>'+ex(sm('x = '+fh(2,3)+':')+sq('x')+' + 2 = '+fh(4,9)+' + 2 = '+mh(2,4,9))}]},
 {id:'La3',nm:'Pojednostavljivanje',seq:'a6 a6 a6 a7 a7',cards:[
  {h:'Pojednostavljivanje',b:'<p>Brojeve pomnoži s brojevima, a slova samo prepiši jedno do drugog.</p>'+ex('2 · a · 5 · b = 2 · 5 · a · b = 10ab')+ex('3bc · 4d = 3 · 4 · bc · d = 12bcd')+'<p>Decimalni broj zapiši kao razlomak. Koeficijent 1 ne pišemo:</p>'+ex('0,1abc · 10x = '+fh(1,10)+' · 10 · abcx = abcx')}]}]},
{id:'p',nm:'Postotak i zadaci riječima',c:'#0b7285',les:[
 {id:'Lp1',nm:'Dio od cjeline',seq:'o1 o1 o2 o2 w1#0 w1#1 w2#0',cards:[
  {h:'Dio od cjeline',b:'<p>Riječ <b>od</b> znači <b>puta</b>.</p>'+ex(fh(2,3)+' od '+fh(6,8)+' = '+fh(2,3)+' · '+fh(6,8)+' = '+fh(1,2))+ex(fh(4,5)+' od 30 = '+fh(4,5)+' · 30 = 24')+'<p>U zadatku riječima na kraju napiši <b>odgovor rečenicom</b>.</p>'+ex(sm('Razred ima 30 učenika, '+fh(4,5)+' ide na izlet.')+'<br>'+sm('Odgovor: Na izlet ide 24 učenika.'))}]},
 {id:'Lp2',nm:'Postotak i postotni iznos',seq:'p2* p2* p2 p2 p3 p3',cards:[
  {h:'Postotak i postotni iznos',b:'<p><b>Postotak</b> je razlomak s nazivnikom 100: 5 % = '+fh(5,100)+'.</p><p><b>Osnovna vrijednost</b> (x) je veličina čiji se postotak traži. <b>Postotni iznos</b> (y) je broj koji dobiješ kad izračunaš taj postotak.</p>'+ex('y = p % · x')+ex(sm('Koliko je 5 % od 300?')+'<br>'+fh(5,100)+' · 300 = 5 · 3 = 15')}]},
 {id:'Lp3',nm:'Zadaci riječima',seq:'w4#0 w4#1 w3#0 w3#1 w2#1',cards:[
  {h:'Zadaci s postotkom',b:'<p>Prvo pronađi osnovnu vrijednost i postotak, pa izračunaj postotni iznos.</p><p><b>Popust (sniženje):</b> izračunaj postotni iznos, a zatim ga oduzmi od cijene.</p>'+ex(sm('Jakna košta 250 €, popust je 10 %.')+'<br>'+fh(10,100)+' · 250 = 25 €<br>250 − 25 = 225 €')}]}]},
{id:'s',nm:'Dijagram i tablica',c:'#2b8a3e',les:[
 {id:'Ls1',nm:'Frekvencija i relativna frekvencija',seq:'s1 s1 s2 s2 s2',cards:[
  {h:'Frekvencija',b:'<p><b>Frekvencija</b> je broj koji kazuje koliko se puta neki podatak pojavljuje u skupu podataka.</p><p><b>Relativna frekvencija</b> kazuje koliki je udio tog podatka u odnosu na cijelo:</p>'+ex(sm('relativna frekvencija =')+fh('frekvencija podatka','ukupan broj podataka'))+ex(sm('Od 24 učenika njih 6 ima psa:')+fh(6,24)+' = '+fh(1,4))}]},
 {id:'Ls2',nm:'Stupčasti dijagram',seq:'s3#0 s4#0 s3#1 s4#1 s5#0 s5#1',cards:[
  {h:'Stupčasti dijagram',b:'<p><b>Stupčasti dijagram</b> je grafički prikaz sastavljen od pravokutnika jednakih širina. <b>Visina</b> stupca odgovara frekvenciji podatka.</p>'+chart(['pas','mačka','zec'],[5,3,2])+'<p>Ovdje je frekvencija podatka „pas” 5, a ukupno je 5 + 3 + 2 = 10 podataka.</p>'}]}]}];
var LES={};STS.forEach(function(S){S.les.forEach(function(L){L.S=S;L.seq=L.seq.split(' ').map(function(x){var m=/^(\w+?)(\*)?(?:#(\d))?$/.exec(x);return{sk:m[1],g:m[2]?1:0,v:m[3]==null?null:+m[3]}});LES[L.id]=L})});
/* probni ispit: 12 zadataka istih tipova kao ogledni primjer u udžbeniku (str. 147) */
var EXAM=[['z3','z5'],['z4','z6'],['m3','m5'],['d2','d4'],['r1'],['r2'],['d5','d6'],['a5'],['a1','a2'],['p2','p3'],['w3'],['s2','s4']];
