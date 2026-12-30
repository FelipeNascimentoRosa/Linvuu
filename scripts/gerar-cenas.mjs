// Linvuu · Pequenas crônicas. Run from any directory with node scripts/gerar-cenas.mjs.
// Original vector scenes. No network, font or runtime dependencies. Coordinates in a 480 × 360 frame.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const destination = fileURLToPath(new URL('../public/scenes/', import.meta.url));
mkdirSync(destination, {recursive:true});
const ink='#123D3B', deep='#102F32', teal='#177569', green='#39977C',
  mint='#A7D9BC', sun='#FFBE43', gold='#DA7B22', coral='#E96146', wine='#AC3932',
  paper='#FFFAE4', ivory='#FFE3AD', sky='#99D7DC', sea='#457D86';
const path=(d,fill='none',stroke,width=2)=>`<path d="${d}" fill="${fill}"${stroke?' stroke="'+stroke+'" stroke-width="'+width+'"':''}/>`;
const line=(d,c=ink,w=2)=>path(d,'none',c,w);
const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const g=(transform,content)=>`<g transform="${transform}">${content}</g>`;
const at=(x,y,s,angle,content)=>g(`translate(${x} ${y}) rotate(${angle}) scale(${s})`,content);
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const twinkle=(x,y,s,c=paper)=>at(x,y,s,0,path('M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14',c));
const defs=`<defs>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#8CD1D1"/><stop offset="1" stop-color="#FFF4C2"/></linearGradient>
<linearGradient id="warm" x2=".8" y2="1"><stop stop-color="#FFD997"/><stop offset="1" stop-color="#F59A66"/></linearGradient>
<linearGradient id="cold" x2="0" y2="1"><stop stop-color="#6187B4"/><stop offset="1" stop-color="#BCD8E4"/></linearGradient>
<pattern id="dash" width="15" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(23)"><path d="M5 1v4m7 5v2" stroke="#FFF2CF" stroke-width="2" opacity=".23"/></pattern>
<pattern id="tile" width="47" height="47" patternUnits="userSpaceOnUse"><path d="M23 0Q23 23 47 23Q23 23 23 47Q23 23 0 23Q23 23 23 0" fill="#FFFBDE" opacity=".24"/></pattern>
</defs>`;
function leafy(x,y,s,angle){
  return at(x,y,s,angle,line('M0 0Q-3-90 8-135',ink,3)+
    times(7,i=>at(i-2,-18-i*16,1-i*.065,i%2?62:-62,
      path('M0 0Q-34-32 1-70Q21-32 0 0', [teal,green,ink][i%3])+line('M0-1Q-4-26 1-55',mint,1.4))));
}
function plant(x,y,s){
 return at(x,y,s,0,leafy(-4,0,.72,-25)+leafy(4,0,.95,23)+path('M-38-5H38L30 50H-30Z',coral)+
   rect(-42,-7,84,12,wine,4)+line('M-31 20l12 12 10-12 10 12 10-12 10 12 10-12',ivory,4));
}
function windowScene(x,y,s){
 return at(x,y,s,0,rect(-9,-12,189,220,teal,5)+rect(-4,-7,179,210,ivory,3)+rect(1,-2,169,200,'url(#dawn)')+
   dot(125,49,32,paper)+path('M1 119L55 90 88 119V200H1',coral)+rect(1,119,70,80,paper)+
   path('M71 200V137L128 101 170 135V200',gold)+rect(92,138,78,62,ivory)+
   times(3,i=>rect(i*23+8,130,11,23,sea,2)+rect(i*23+99,148,10,18,coral,1))+
   line('M0 72H171M85-5V199',paper,8)+rect(-15,197,200,10,paper,4)+
   line('M26 35q9-5 14 3q2-9 12-10M56 48q5-3 9 2q3-6 9-6',teal,2));
}
const skinTones={
 ana:['#C77449','#90412E','#803728','#F88C66',deep],
 sami:['#F1A262','#BB583B','#94412F','#F67A55',ink],
 ines:['#FFC199','#C96853','#94412F','#F99077','#D7E2CF']
};
function face(who,winter=false){
 const [skin,shadow,brown,blush,hair]=skinTones[who];
 const ana=who==='ana',sami=who==='sami',ines=who==='ines';
 const eye=(x,y,size)=>at(x,y,size,0,
    path('M-13 0Q-4-15 12-1Q0 14-13 0',paper)+oval(-3,-1,6.3,8,deep)+dot(-5,-4,2,paper)+
    line('M-14 0Q-5-15 13-1',deep,3)+(!sami?line('M10-3l4-4',ink,2):''));
 const back=ana?
   times(14,i=>g('rotate('+i*26+')',dot(0,-59,24+i%3*4,hair)))+dot(0,0,74,hair)
   :sami?path('M-59-39Q-45-103 35-65Q88-49 56 18L42 40-55 8Z',hair)
   :dot(51,-61,35,'#91B9B2')+dot(52,-69,32,hair)+line('M30-60Q43-90 69-85','#83B5B0',3)+
   line('M39-52L91-96',gold,7)+path('M87-98l13-5-7 11',paper)+oval(5,-14,69,70,hair);
 const blushes=oval(-45,16,10,6,blush)+oval(23,18,15,8,blush);
 const profile=path('M-58-28Q-56-64-15-65Q50-70 51-6Q60 31 32 55Q4 76-23 65Q-51 53-56 28Q-62 1-58-28',skin)+
  path('M-56-33Q-33-38-15-50Q11-25 42-21L45 5Q40-16 32-17Q3-22-18-39Q-38-28-56-28',shadow)+
  oval(50,11,15,17,skin)+line('M47 16Q47 4 57 6',brown,3)+
  (sami?'':dot(52,25,5,sun)+path('M52 26Q38 43 53 49Q64 44 52 26',sun)+line('M51 31l-2 8',paper,1.5))+
  blushes+eye(-39,-2,.85)+eye(9,0,1)+
  line('M-53-19Q-45-27-33-23M-3-20Q10-26 22-18',ink,5)+
  line('M-19-1Q-21 7-28 12Q-28 17-17 17',brown,2.6)+
  (ana?line('M-48 14h.4M-42 17h.4M16 16h.4M23 13h.4M28 18h.4',brown,2.5):'')+
  (sami?path('M-58 17Q-56 38-37 40Q-21 21-5 33Q31 43 41 2L49-4Q54 38 31 60Q-5 88-41 57Q-56 42-58 17',ink)+
    oval(-12,34,21,11,skin)+line('M-44 40l4 6M10 55l9-5M26 47l5-7','#41766B',2):'')+
  path('M-32 28Q-15 34 4 25Q-3 45-18 43Q-28 40-32 28',sami?brown:'#873233')+
  path('M-29 29Q-13 33 1 27Q-4 34-16 35Q-25 34-29 29',paper)+
  (ines?line('M29 6l6-2M25 9l6 3M-45 9l-6 2M12 26l2 4',brown,1.5):'')+
  (sami?line('M-25 0q5-5 14 0M33-2L49-6',deep,3)+
   '<g fill="none" stroke="#102F32" stroke-width="3.7"><circle cx="-42" cy="0" r="18"/><circle cx="11" cy="2" r="22"/></g>':'');
 const fringe=ana?
   times(7,i=>dot(-53+16*i,-51+Math.abs(i-2)*4,16+i%2*3,hair))+dot(40,-19,17,hair)+
    line('M-66-44q4-13 15-9M-27-60q6-13 16-7M32-58q15-3 18 9M62-33q11 2 8 14','#38615B',3):
  sami?path('M-49-34Q-76-40-61-69Q-58-59-47-65Q-14-98 8-76Q49-90 57-42L43 3L32-22Q12-25 0-52Q-14-33-49-34',hair)+
    line('M-45-52Q-16-54-9-67M10-64Q29-65 37-43','#4C8070',3):
  path('M-62-12Q-73-73-15-76Q66-82 52-7L42 1Q41-12 23-19Q-7-26-17-51Q-40-25-62-29',hair)+
    line('M-15-62Q-3-34 32-29M-26-53Q-39-38-56-40M10-68Q29-61 40-42','#84AFA7',3);
 const hat=winter?
   dot(15,-100,18,paper)+path('M-70-53Q-72-104 2-98Q75-97 75-32Z',wine)+
   path('M-71-57Q-19-66 76-48L72-24Q-11-44-74-34Z',coral)+
   times(12,i=>line('M'+(-66+12*i)+' '+(-53+(i-3)**2*.13)+'l-1 14',ivory,2)):'';
 return back+profile+fringe+hat;
}

function person(who,coat,trim,winter=false){
 const [skin,shadow]=skinTones[who];
 const body='M-146 257Q-139 119-89 102L-26 81H31L89 102Q148 120 153 257Z';
 return path(body,coat)+path(body,'url(#dash)')+
   path('M-45 89L-9 226 40 87',paper)+
   path('M-26 35L-29 93Q-10 128 28 85L24 30',skin)+path('M-26 38L-28 83Q-5 84 25 53L25 28',shadow)+
   path('M-33 78L-73 98-54 131-64 143-8 226ZM34 78L70 97 54 129 68 143-8 226Z',trim)+
   line('M-93 150Q-79 184-82 231M98 143Q79 184 91 218',trim,4)+
   rect(42,174,37,7,paper,3)+dot(-9,234,5,paper)+
   face(who,winter)+(winter?
   path('M-72 63Q-2 99 73 62L79 108Q51 131 19 134L46 264H-33L-38 129Q-92 104-72 63',teal)+
   line('M-62 85Q-8 119 69 79M-57 102Q7 126 65 101M-18 148L-6 245M-1 148L15 246',mint,5):'');
}
const mirror=content=>g('scale(-1 1)',content);
const wall=c=>rect(0,0,480,360,c);
const family=at(126,224,.94,-12,rect(-91,-105,187,238,'#B35338',4)+rect(-94,-110,187,238,paper,4)+
 rect(-82,-96,162,181,sky)+dot(41,-57,25,ivory)+path('M-82 13Q-20-36 80 6V85H-82',green)+
 at(-22,-19,.41,0,person('ines',teal,ink))+at(37,21,.25,0,mirror(person('ana',sun,gold)))+
 path('M-9 98C-24 84-31 101-9 115C12 102 6 84-9 98',coral)+
 rect(60,27,52,20,skinTones.ana[0],10)+rect(69,48,37,16,skinTones.ana[0],8));
const br=wall('url(#warm)')+wall('url(#tile)')+
 leafy(27,212,1.6,15)+leafy(467,226,1.8,-7)+
 at(309,141,1.11,-6,person('ana',sun,gold))+family+twinkle(184,65,1.3)+twinkle(210,80,.6);
const key=at(118,232,1,29,dot(0,0,33,gold)+dot(0,-4,33,sun)+dot(0,-6,14,gold)+dot(0,-6,9,paper)+
 path('M-10 24V118H25V104H7V94H21V77H7V24',gold)+path('M-12 21V114H20V106H2V91H17V78H2V21',sun)+
 line('M-25-6Q-20-29 4-29M-6 35V101',paper,4));
const de=wall(mint)+windowScene(25,25,1.18)+rect(0,287,480,73,teal)+plant(33,241,.97)+
 at(324,133,1.09,2,person('sami',teal,ink))+
 path('M257 360Q194 311 136 272L179 218Q238 236 302 305L332 360',teal)+
 at(153,226,1,27,rect(-24,-24,75,63,skinTones.sami[0],28)+
 times(3,i=>rect(-27,7+i*14,45-i*4,16,skinTones.sami[0],8)))+key+
 rect(108,189,51,20,skinTones.sami[0],10)+twinkle(63,254,.8)+twinkle(135,280,.65);

function clock(x,y,r){
 return at(x,y,r/64,0,dot(0,0,67,deep)+dot(0,0,61,sun)+dot(0,0,56,paper)+
 times(12,i=>g('rotate('+i*30+')',line('M0-50V-43',ink,3)))+
 line('M-24-13L0 0 16-37',ink,6)+line('M-7-8L24 27',coral,2)+dot(0,0,6,coral));
}
const es=wall('url(#dawn)')+path('M0 0H480V28H0ZM0 19L275 131H0',teal)+
 line('M0 13H480M361 15V51M412 14V54',ink,8)+
 path('M80 191H480V360H0V280Q8 200 80 191',paper)+rect(0,283,480,43,coral)+
 times(5,i=>rect(16+i*105,209,94,61,teal,9)+path('M'+(47+i*105)+' 209l-27 56h22l27-56',green))+
 clock(386,107,65)+at(150,148,1.17,3,mirror(person('sami',coral,wine)))+
 line('M331 314V272Q331 259 344 259H393Q406 259 406 272V313',ink,9)+
 rect(276,301,185,95,gold,16)+rect(279,296,163,87,sun,15)+
 times(4,i=>rect(297+35*i,308,10,60,gold,5))+at(366,319,1,10,rect(-31,-19,62,39,paper,4)+path('M-23 12L-6-12 5 1 13-6 25 12',teal));
const fr=wall('url(#warm)')+wall('url(#tile)')+windowScene(287,21,.96)+
 rect(180,173,300,190,wine,39)+rect(240,236,263,135,paper,19)+
 at(410,225,1,-12,rect(-64,-31,128,62,ivory,19)+line('M-51-28V29M51-28V29',coral,4))+
 rect(230,269,280,85,green,19)+rect(230,269,280,85,'url(#tile)',19)+
 at(144,141,1.09,6,mirror(person('ines',wine,coral)))+
 rect(310,309,170,54,gold,8)+plant(392,268,.77)+twinkle(270,74,1.2);
const ru=wall('url(#cold)')+dot(96,84,54,ivory)+
 path('M0 162L111 73 258 159V360H0',sea)+line('M-10 160L111 73 261 157',paper,10)+
 path('M17 352V223A97 97 0 0 1 211 223V352',ivory)+
 path('M35 352V223A79 79 0 0 1 193 223V352',ink)+
 times(3,i=>rect(46+i*47,221,40,119,teal,3)+rect(51+i*47,228,30,62,sun,3)+line('M'+(65+i*47)+' 229v60',gold,3))+
 path('M0 328L238 314V360H0',paper)+
 line('M114 150V174',paper,3)+dot(114,186,16,sun)+dot(114,187,11,ivory)+
 at(330,154,1.12,-4,person('ana',coral,wine,true))+
 times(49,i=>{const x=(47*i+21)%480,y=(i*79+34)%355;
 return x>242&&x<413&&y<250?'':dot(x,y,1+i%4,paper)})+twinkle(208,78,1.25)+twinkle(42,40,.73);
for(const [id,art] of Object.entries({br,es,fr,de,ru})){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360" stroke-linecap="round" stroke-linejoin="round">'+defs+art+'</svg>';
 writeFileSync(destination+id+'.svg',svg+'\n');
}

