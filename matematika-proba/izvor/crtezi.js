/* Tajna razlomaka, proba 2.0: crteži (SVG, kao flomasterom u bilježnici).
   Svaka funkcija prima opis iz sadrzaj.js (polje crt) i vraća SVG kao tekst. */
var CRT=(function(){
/* crte idu kroz filtar koji ih malo zatrese (kao rukom), slova ostaju oštra */
function svg(w,h,s,opis,slova){return '<svg class="crtez" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+opis+'"><g filter="url(#drhtaj)">'+s+'</g>'+(slova||'')+'</svg>'}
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

/* čokolada r × s: označeno „stupci” stupaca, a u njima „redovi” redova */
function cokolada(o){var cw=52,ch=44,x0=10,y0=10,W=o.s*cw+2*x0,H=o.r*ch+2*y0,s='',i,j;
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+(o.stupci*cw)+'" height="'+(o.r*ch)+'" class="f-zuta"/>';
  if(o.redovi)s+='<rect x="'+x0+'" y="'+y0+'" width="'+(o.stupci*cw)+'" height="'+(o.redovi*ch)+'" class="f-roza"/>';
  for(i=0;i<o.r;i++)for(j=0;j<o.s;j++)s+='<rect x="'+(x0+j*cw+5)+'" y="'+(y0+i*ch+5)+'" width="'+(cw-10)+'" height="'+(ch-10)+'" rx="6" class="crta tanka kocka"/>';
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+(o.s*cw)+'" height="'+(o.r*ch)+'" rx="8" class="crta"/>';
  if(o.redovi)s+='<rect x="'+(x0+2)+'" y="'+(y0+2)+'" width="'+(o.stupci*cw-4)+'" height="'+(o.redovi*ch-4)+'" rx="7" class="crta crvena"/>';
  return svg(W,H,s,'Čokolada '+o.r+' puta '+o.s+': označeno '+o.stupci+' od '+o.s+' stupaca'+(o.redovi?', a u njima '+o.redovi+' od '+o.r+' reda, ukupno '+(o.stupci*o.redovi)+' kockica':''))}

function kriska(cx,cy,r,i,d){var a0=-Math.PI/2+i*2*Math.PI/d,a1=-Math.PI/2+(i+1)*2*Math.PI/d;
  return 'M'+cx+' '+cy+'L'+f(cx+r*Math.cos(a0))+' '+f(cy+r*Math.sin(a0))+'A'+r+' '+r+' 0 0 1 '+f(cx+r*Math.cos(a1))+' '+f(cy+r*Math.sin(a1))+'Z'}
function pizza(cx,cy,r,d,n){var s='',i,a;
  if(n>=d)s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="f-zuta"/>';
  else{s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="crta tanka crtkano"/>';for(i=0;i<n;i++)s+='<path d="'+kriska(cx,cy,r,i,d)+'" class="f-zuta crta"/>'}
  if(n>=d){s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="crta"/>';
    for(i=0;i<d/2;i++){a=-Math.PI/2+i*2*Math.PI/d;s+='<line x1="'+f(cx+r*Math.cos(a))+'" y1="'+f(cy+r*Math.sin(a))+'" x2="'+f(cx-r*Math.cos(a))+'" y2="'+f(cy-r*Math.sin(a))+'" class="crta tanka"/>'}}
  return s}

/* mješoviti broj u pizzama: „cijele” cijelih i n/d još jedne; grupe = koliko ekipa */
function pizze(o){var r=31,kor=76,rh=78,x0=84,W=x0+(o.cijele+1)*kor+6,s='',t='';
  for(var g=0;g<o.grupe;g++){var cy=8+r+g*rh;
    t+='<text x="2" y="'+(cy+6)+'" class="slovo">'+(g+1)+'. ekipa</text>';
    for(var i=0;i<o.cijele;i++)s+=pizza(x0+r+i*kor,cy,r,o.d,o.d);
    s+=pizza(x0+r+o.cijele*kor,cy,r,o.d,o.n)}
  return svg(W,o.grupe*rh+8,s,(o.grupe>1?o.grupe+' ekipe, svaka ':'')+o.cijele+' cijele pizze i '+o.n+'/'+o.d,t)}

return{epizode:epizode,zbroj:zbroj,cokolada:cokolada,pizze:pizze}})();
