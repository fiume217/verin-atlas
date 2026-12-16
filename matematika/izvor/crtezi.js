/* 6/7 razlomci (verzija 2): crteži (SVG, kao flomasterom u bilježnici).
   Svaka funkcija prima opis iz sadrzaj.js (polje crt) i vraća SVG kao tekst. */
var CRT=(function(){
/* crte idu kroz filtar koji ih malo zatrese (kao rukom), slova ostaju oštra */
function svg(w,h,s,opis,slova){return '<svg class="crtez" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" style="width:'+f(w/17)+'em" role="img" aria-label="'+opis+'"><g filter="url(#drhtaj)">'+s+'</g>'+(slova||'')+'</svg>'}
function f(x){return Math.round(x*10)/10}

/* traka podijeljena na d dijelova, prvih n obojeno */
function traka(x,y,w,h,d,n,boja){var cw=w/d,s='';
  if(n>0)s+='<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(cw*n)+'" height="'+h+'" rx="5" class="f-'+(boja||'zuta')+'"/>';
  s+='<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+h+'" rx="7" class="crta"/>';
  for(var i=1;i<d;i++)s+='<line x1="'+f(x+cw*i)+'" y1="'+f(y+1)+'" x2="'+f(x+cw*i)+'" y2="'+f(y+h-1)+'" class="crta tanka"/>';
  return s}

/* k dana, svaki dan n/d epizode */
function epizode(o){var W=340,rh=46,x0=78,bw=W-x0-6,s='',t='';
  for(var r=0;r<o.k;r++){var y=8+r*rh;
    t+='<text x="2" y="'+(y+21)+'" class="slovo">'+(r+1)+'. dan</text>';s+=traka(x0,y,bw,30,o.d,o.n)}
  return svg(W,o.k*rh+6,s,o.k+' dana, svaki dan '+o.n+'/'+o.d+' epizode',t)}

/* isti dijelovi složeni jedan do drugoga: n/d kao cijele epizode i ostatak */
function zbroj(o){var W=340,rh=46,x0=78,bw=W-x0-6,redova=Math.ceil(o.n/o.d),s='',t='';
  for(var r=0;r<redova;r++){var y=8+r*rh,n=Math.min(o.d,o.n-r*o.d);
    t+='<text x="2" y="'+(y+21)+'" class="slovo">'+(r+1)+'. ep.</text>';s+=traka(x0,y,bw,30,o.d,n,n===o.d?'menta':'zuta')}
  return svg(W,redova*rh+6,s,o.n+'/'+o.d+' složeno u cijele epizode',t)}

/* trake jedna ispod druge: r = [[obojeno, dijelova], ...]; natpis = riječ uz redni broj retka */
function trake(o){var W=340,rh=46,x0=o.natpis?78:6,bw=W-x0-6,B=['zuta','roza','menta'],s='',t='';
  o.r.forEach(function(x,i){var y=8+i*rh;
    if(o.natpis)t+='<text x="2" y="'+(y+21)+'" class="slovo">'+(i+1)+'. '+o.natpis+'</text>';
    s+=traka(x0,y,bw,30,x[1],x[0],B[i%3])});
  return svg(W,o.r.length*rh+6,s,o.r.map(function(x,i){return(i+1)+'. traka: obojeno '+x[0]+' od '+x[1]+' dijelova'}).join(', '),t)}

/* čokolada r × s: označeno „stupci” stupaca, a u njima „redovi” redova */
function cokolada(o){var cw=52,ch=44,x0=10,y0=10,W=o.s*cw+2*x0,H=o.r*ch+2*y0,s='',i,j;
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+(o.stupci*cw)+'" height="'+(o.r*ch)+'" class="f-zuta"/>';
  if(o.redovi)s+='<rect x="'+x0+'" y="'+y0+'" width="'+(o.stupci*cw)+'" height="'+(o.redovi*ch)+'" class="f-roza"/>';
  for(i=0;i<o.r;i++)for(j=0;j<o.s;j++)s+='<rect x="'+(x0+j*cw+5)+'" y="'+(y0+i*ch+5)+'" width="'+(cw-10)+'" height="'+(ch-10)+'" rx="6" class="crta tanka kocka"/>';
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+(o.s*cw)+'" height="'+(o.r*ch)+'" rx="8" class="crta"/>';
  if(o.redovi)s+='<rect x="'+(x0+2)+'" y="'+(y0+2)+'" width="'+(o.stupci*cw-4)+'" height="'+(o.redovi*ch-4)+'" rx="7" class="crta crvena"/>';
  return svg(W,H,s,(o.ime||'Čokolada')+' '+o.r+' puta '+o.s+': označeno '+o.stupci+' od '+o.s+' stupaca'+(o.redovi?', a u njima '+o.redovi+' od '+o.r+' reda, ukupno '+(o.stupci*o.redovi)+' kockica':''))}

function kriska(cx,cy,r,i,d){var a0=-Math.PI/2+i*2*Math.PI/d,a1=-Math.PI/2+(i+1)*2*Math.PI/d;
  return 'M'+cx+' '+cy+'L'+f(cx+r*Math.cos(a0))+' '+f(cy+r*Math.sin(a0))+'A'+r+' '+r+' 0 0 1 '+f(cx+r*Math.cos(a1))+' '+f(cy+r*Math.sin(a1))+'Z'}
/* krug podijeljen na d dijelova, n obojeno; rez = vide se svi rezovi, jos = još toliko dijelova u drugoj boji */
function pizza(cx,cy,r,d,n,rez,jos){var s='',i,a;
  if(rez){for(i=0;i<n+(jos||0)&&i<d;i++)s+='<path d="'+kriska(cx,cy,r,i,d)+'" class="'+(i<n?'f-zuta':'f-roza')+'"/>';
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="crta"/>';
    for(i=0;i<d;i++){a=-Math.PI/2+i*2*Math.PI/d;s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+f(cx+r*Math.cos(a))+'" y2="'+f(cy+r*Math.sin(a))+'" class="crta tanka"/>'}
    return s}
  if(n>=d)s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="f-zuta"/>';
  else{s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="crta tanka crtkano"/>';for(i=0;i<n;i++)s+='<path d="'+kriska(cx,cy,r,i,d)+'" class="f-zuta crta"/>'}
  if(n>=d){s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="crta"/>';
    for(i=0;i<d/2;i++){a=-Math.PI/2+i*2*Math.PI/d;s+='<line x1="'+f(cx+r*Math.cos(a))+'" y1="'+f(cy+r*Math.sin(a))+'" x2="'+f(cx-r*Math.cos(a))+'" y2="'+f(cy-r*Math.sin(a))+'" class="crta tanka"/>'}}
  return s}

/* „cijele” cijelih krugova i n/d još jednoga; grupe = koliko redaka, natpis = riječ uz redni broj retka */
function pizze(o){var grupe=o.grupe||1,sam=!o.cijele,r=sam?58:31,kor=2*r+14,rh=2*r+16,x0=o.natpis?84:8,kom=o.cijele+(o.n||o.jos?1:0),W=x0+kom*kor,s='',t='';
  for(var g=0;g<grupe;g++){var cy=8+r+g*rh;
    if(o.natpis)t+='<text x="2" y="'+(cy+6)+'" class="slovo">'+(g+1)+'. '+o.natpis+'</text>';
    for(var i=0;i<o.cijele;i++)s+=pizza(x0+r+i*kor,cy,r,o.d,o.d);
    if(o.n||o.jos)s+=pizza(x0+r+o.cijele*kor,cy,r,o.d,o.n,o.rez,o.jos)}
  return svg(W,grupe*rh,s,(grupe>1?grupe+' puta: ':'')+(o.cijele?o.cijele+' cijela kruga':'')+(o.cijele&&o.n?' i ':'')+(o.n?'krug podijeljen na '+o.d+' dijelova, obojeno '+o.n+(o.jos?' i još '+o.jos:''):'')+(o.cijele&&!o.n?', svaki podijeljen na '+o.d+' dijela':''),t)}

/* 100 kockica, obojeno p; blok = [stupaca, redova] ako obojene čine pravokutnik */
function sto(o){var c=24,x0=8,y0=8,W=10*c+2*x0,s='',i,cijeli=Math.floor(o.p/10),ost=o.p%10;
  if(o.blok)s+='<rect x="'+x0+'" y="'+y0+'" width="'+(o.blok[0]*c)+'" height="'+(o.blok[1]*c)+'" class="f-zuta"/>';
  else{if(cijeli)s+='<rect x="'+x0+'" y="'+y0+'" width="'+(10*c)+'" height="'+(cijeli*c)+'" class="f-zuta"/>';
    if(ost)s+='<rect x="'+x0+'" y="'+(y0+cijeli*c)+'" width="'+(ost*c)+'" height="'+c+'" class="f-zuta"/>'}
  for(i=1;i<10;i++)s+='<line x1="'+(x0+i*c)+'" y1="'+y0+'" x2="'+(x0+i*c)+'" y2="'+(y0+10*c)+'" class="crta tanka kocka"/><line x1="'+x0+'" y1="'+(y0+i*c)+'" x2="'+(x0+10*c)+'" y2="'+(y0+i*c)+'" class="crta tanka kocka"/>';
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+(10*c)+'" height="'+(10*c)+'" rx="6" class="crta"/>';
  if(o.blok)s+='<rect x="'+(x0+2)+'" y="'+(y0+2)+'" width="'+(o.blok[0]*c-3)+'" height="'+(o.blok[1]*c-3)+'" rx="5" class="crta crvena"/>';
  return svg(W,W,s,'Sto kockica, obojeno '+o.p)}

/* stupčasti dijagram: c = podaci, f = frekvencije */
function stupci(o){var n=o.c.length,max=Math.max.apply(null,o.f),u=22,L=34,T=12,B=30,W=340,ph=max*u,pw=(W-L-8)/n,bw=pw*.56,B5=['zuta','roza','menta','lila','nebo'],s='',t='',y,i;
  for(y=1;y<=max;y++)s+='<line x1="'+L+'" y1="'+(T+ph-y*u)+'" x2="'+(W-4)+'" y2="'+(T+ph-y*u)+'" class="crta tanka kocka"/>';
  for(y=0;y<=max;y++)t+='<text x="'+(L-8)+'" y="'+(T+ph-y*u+5)+'" text-anchor="end" class="slovo malo">'+y+'</text>';
  for(i=0;i<n;i++){var x=L+pw*i+(pw-bw)/2,h=o.f[i]*u;
    s+='<rect x="'+f(x)+'" y="'+(T+ph-h)+'" width="'+f(bw)+'" height="'+h+'" class="f-'+B5[i%5]+'"/><path d="M'+f(x)+' '+(T+ph)+'V'+(T+ph-h)+'H'+f(x+bw)+'V'+(T+ph)+'" class="crta"/>';
    t+='<text x="'+f(x+bw/2)+'" y="'+(T+ph+21)+'" text-anchor="middle" class="slovo malo">'+o.c[i]+'</text>'}
  s+='<path d="M'+L+' '+(T-6)+'V'+(T+ph)+'H'+(W-2)+'" class="crta"/>';
  return svg(W,T+ph+B,s,'Stupčasti dijagram: '+o.c.map(function(c,i){return c+' '+o.f[i]}).join(', '),t)}

/* Mrlja: pomoćnik koji izleti iz bočice tinte (vlastiti lik) */
function duh(){return '<svg viewBox="0 0 140 150" width="140" height="150" aria-hidden="true">'+
  '<path d="M72 16C92 12 112 24 116 44c10 4 14 18 4 26 2 18-12 34-30 36-6 12-12 22-24 34-4 6-10 6-8-2 4-12 2-24-4-32-18-2-32-16-30-34-12-6-12-24 2-28C30 26 50 14 72 16Z" fill="var(--tinta)"/>'+
  '<circle cx="126" cy="22" r="5" fill="var(--tinta)"/><circle cx="135" cy="38" r="3" fill="var(--tinta)"/><circle cx="15" cy="24" r="4" fill="var(--tinta)"/>'+
  '<ellipse cx="55" cy="55" rx="9.5" ry="11.5" fill="#fff"/><ellipse cx="89" cy="55" rx="9.5" ry="11.5" fill="#fff"/>'+
  '<circle cx="57.5" cy="58" r="4.8" fill="var(--tinta)"/><circle cx="91.5" cy="58" r="4.8" fill="var(--tinta)"/><circle cx="59" cy="56" r="1.6" fill="#fff"/><circle cx="93" cy="56" r="1.6" fill="#fff"/>'+
  '<ellipse cx="42" cy="75" rx="6.5" ry="4.2" fill="var(--roza)"/><ellipse cx="102" cy="75" rx="6.5" ry="4.2" fill="var(--roza)"/>'+
  '<path d="M62 79q10 10 20 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>'}
/* bočica tinte iz koje Mrlja viri (gumb „ne kužim”) */
function boca(){return '<svg viewBox="0 0 40 44" width="40" height="44" aria-hidden="true">'+
  '<path d="M21 9c-7-5 1-10 5-6" fill="none" stroke="var(--tinta)" stroke-width="2.4" stroke-linecap="round"/><circle cx="30.5" cy="5" r="1.7" fill="var(--tinta)"/>'+
  '<rect x="14" y="9" width="12" height="9" rx="2" fill="var(--papir)" stroke="var(--tinta)" stroke-width="2.4"/>'+
  '<rect x="5.5" y="16.5" width="29" height="24.5" rx="6.5" fill="var(--papir)" stroke="var(--tinta)" stroke-width="2.4"/>'+
  '<path d="M8.5 25.5q5.7-3 11.5 0t11.5 0V35a3.5 3.5 0 0 1-3.5 3.5H12a3.5 3.5 0 0 1-3.5-3.5Z" fill="var(--tinta)"/>'+
  '<circle cx="16" cy="31.5" r="2.3" fill="#fff"/><circle cx="24" cy="31.5" r="2.3" fill="#fff"/><circle cx="16.6" cy="32" r="1" fill="var(--tinta)"/><circle cx="24.6" cy="32" r="1" fill="var(--tinta)"/></svg>'}

return{epizode:epizode,zbroj:zbroj,trake:trake,cokolada:cokolada,pizze:pizze,sto:sto,stupci:stupci,duh:duh,boca:boca}})();
