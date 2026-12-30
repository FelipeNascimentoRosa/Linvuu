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
let mood='start';
const skinTones={
 lia:['#8B503A','#5B3029','#4A2020','#C36150','#2F1F32'],
 leo:['#ECB184','#AD644A','#844335','#EE8667','#873C31'],
 ana:['#C77449','#90412E','#803728','#F88C66',deep],
 sami:['#F1A262','#BB583B','#94412F','#F67A55',ink],
 ines:['#FFC199','#C96853','#94412F','#F99077','#D7E2CF']
};
function face(who,winter=false){
 const [skin,shadow,brown,blush,hair]=skinTones[who];
 const ana=who==='ana',sami=who==='sami',ines=who==='ines';
 const thinking=mood==='hint', delighted=mood==='smile';
 const eye=(x,y,size)=>at(x,y,size,0,delighted?line('M-12 2Q-2-13 12 1',deep,4):
    path('M-13 0Q-4-15 12-1Q0 14-13 0',paper)+oval(thinking?-6:-3,thinking?-3:-1,6.3,8,deep)+dot(thinking?-8:-5,thinking?-6:-4,2,paper)+
    line('M-14 0Q-5-15 13-1',deep,3)+(!sami?line('M10-3l4-4',ink,2):''));
 const back=who==='lia'?dot(27,-78,41,hair)+dot(-20,-81,34,hair)+line('M-37-77Q-3-90 39-66',sun,11)+oval(1,-24,70,65,hair):
  who==='leo'?oval(0,-28,63,62,hair):ana?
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
  line(thinking?'M-53-26Q-44-33-32-28M-4-18Q8-21 23-17':'M-53-19Q-45-27-33-23M-3-20Q10-26 22-18',ink,5)+
  line('M-19-1Q-21 7-28 12Q-28 17-17 17',brown,2.6)+
  (ana?line('M-48 14h.4M-42 17h.4M16 16h.4M23 13h.4M28 18h.4',brown,2.5):'')+
  (sami?path('M-58 17Q-56 38-37 40Q-21 21-5 33Q31 43 41 2L49-4Q54 38 31 60Q-5 88-41 57Q-56 42-58 17',ink)+
    oval(-12,34,21,11,skin)+line('M-44 40l4 6M10 55l9-5M26 47l5-7','#41766B',2):'')+
  (thinking?line('M-29 31Q-20 38-4 30',brown,3):
  delighted?path('M-35 26Q-15 35 7 23Q-4 59-28 42Z','#732734')+path('M-31 28Q-12 35 4 26Q-10 42-29 32',paper)+path('M-24 41Q-17 36-8 40Q-17 48-24 41',coral):
  path('M-32 28Q-15 34 4 25Q-3 45-18 43Q-28 40-32 28',sami?brown:'#873233')+
  path('M-29 29Q-13 33 1 27Q-4 34-16 35Q-25 34-29 29',paper))+
  (ines?line('M29 6l6-2M25 9l6 3M-45 9l-6 2M12 26l2 4',brown,1.5):'')+
  (sami?line('M-25 0q5-5 14 0M33-2L49-6',deep,3)+
   '<g fill="none" stroke="#102F32" stroke-width="3.7"><circle cx="-42" cy="0" r="18"/><circle cx="11" cy="2" r="22"/></g>':'');
 const fringe=who==='lia'?path('M-62-24Q-67-75-17-73Q58-85 51-2Q11-16-18-52Q-25-33-62-24',hair)+
 times(4,i=>line('M'+(-19+13*i)+' -68q-2 16 22 29','#613949',3))+dot(51,24,6,sky):
 who==='leo'?path('M-55-22Q-87-52-56-73L-61-88Q-43-72-20-87Q20-110 29-80Q78-76 49-5L32-33Q22-33 10-57Q-3-29-55-22',hair)+
 line('M-47-45Q-20-47-9-67M-30-43Q-3-52 0-69','#DB7853',4)+line('M-44 14h1M-37 16h1M11 16h1M21 13h1',brown,3):
 ana?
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
   at(0,0,1,mood==='hint'?-8:mood==='smile'?4:0,face(who,winter))+(winter?
   path('M-72 63Q-2 99 73 62L79 108Q51 131 19 134L46 264H-33L-38 129Q-92 104-72 63',teal)+
   line('M-62 85Q-8 119 69 79M-57 102Q7 126 65 101M-18 148L-6 245M-1 148L15 246',mint,5):'');
}
const mirror=content=>g('scale(-1 1)',content);
const wall=c=>rect(0,0,480,360,c);
function portrait(who,coat,trim){
 const previous=mood;
 mood='start';
 const photo=person(who,coat,trim);
 mood=previous;
 return photo;
}
function compose(){
const family=at(126,224,.94,-12,rect(-91,-105,187,238,'#B35338',4)+rect(-94,-110,187,238,paper,4)+
 rect(-82,-96,162,181,sky)+dot(41,-57,25,ivory)+path('M-82 13Q-20-36 80 6V85H-82',green)+
 at(-22,-19,.41,0,portrait('lia',teal,ink))+at(37,21,.25,0,mirror(portrait('ana',sun,gold)))+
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

// At the café, the cup is set on the counter as the order lands.
const counter=(color)=>rect(0,284,480,76,color)+rect(0,284,480,10,ivory);
const cup=at(333,mood==='smile'?288:277,1,0,
 oval(0,35,89,12,wine)+oval(0,31,85,11,paper)+
 line('M40-22C100-50 84 15 40 12',paper,13)+
 path('M-57-37H57Q56 33 0 33Q-57 33-57-37',paper)+
 oval(0,-36,57,14,ivory)+oval(0,-34,49,10,'#70352B')+
 path('M0-29Q-37-40-12-40L0-37Q29-46 16-35',ivory)+
 line('M-22-62q-14-15 1-32M6-65q17-13 3-41M30-64q-9-10 0-22',paper,5));
const cafeScene=who=>wall(teal)+wall('url(#tile)')+windowScene(254,19,1.04)+leafy(19,214,1.5,26)+
 at(145,140,1.05,4,mirror(person(who,coral,wine)))+
 path('M56 302L85 221H99L101 261H192L206 221H219L230 313',ink)+
 dot(96,268,5,sun)+dot(202,268,5,sun)+counter('#A84A36')+cup+
 oval(128,326,80,17,ivory)+times(3,i=>dot(87+i*39,i===1?298:314,23,gold)+
 oval(82+i*39,i===1?290:306,16,10,sun)+line('M'+(78+i*39)+' '+(i===1?290:306)+'l5-5',paper,3));
// An informal exchange at a design studio.
const studio=wall('#F8C168')+rect(25,19,253,220,ivory,9)+rect(33,27,237,204,'#BA6246',6)+
 at(62,63,1,-7,rect(0,0,131,102,paper)+dot(53,53,31,teal)+path('M51 81L89 18 114 81',coral)+dot(65,0,6,ink))+
 at(201,73,1,9,rect(0,0,54,55,mint)+dot(26,1,5,ink))+
 rect(150,179,66,37,sun)+leafy(455,188,1.25,-24)+
 at(321,143,1.1,-5,person('leo',ink,teal))+
 line('M280 240L317 320 369 245',coral,6)+at(319,314,1,6,rect(-26,0,52,38,paper,3)+dot(-11,17,8,gold)+line('M2 15h16M2 23h9',teal,3))+
 rect(0,330,480,30,wine)+at(109,231,1,-5,rect(-90,-51,184,153,deep,12)+rect(-85,-46,174,136,sky,7)+
 path('M-84 90L-20 11 42 80 89 27V90',teal)+dot(40,-8,24,ivory)+rect(-94,92,252,10,ink,5))+
 plant(436,303,.63);
// Last table of the evening.
const bistro=wall('#24435B')+rect(19,18,254,249,deep,80)+rect(34,33,224,225,'#446688',75)+
 dot(119,89,31,ivory)+dot(132,79,27,'#446688')+
 times(7,i=>rect(35+i*31,151-i%3*16,32,98,ink)+times(3,j=>rect(42+i*31,162+j*25,11,14,(j+i)%3?gold:teal,2)))+
 line('M144 31V253M32 138H259',deep,10)+line('M411 0V52',ink,5)+dot(411,59,19,paper)+path('M368 53Q412-24 454 53',sun)+
 at(313,145,1.06,0,person('ines',paper,ivory))+path('M274 238L307 250 343 237V275L308 260 274 274Z',wine)+dot(308,255,10,coral)+
 counter(wine)+rect(0,294,480,66,'url(#tile)')+
 at(133,294,1,-13,rect(-56,-83,112,113,ink,5)+rect(-45,-74,92,91,ivory,3)+
 times(4,i=>line('M-31 '+(-55+13*i)+'h'+(i===3?30:43)+'M24 '+(-55+13*i)+'h11',wine,3)))+
 oval(352,321,89,19,ivory)+oval(352,316,67,13,paper)+times(4,i=>dot(328+i*14,313+i%2*7,3,gold))+
 rect(27,235,25,75,paper,6)+path('M40 237Q19 229 44 198Q58 224 40 237',sun);

const office=wall('url(#dawn)')+times(8,i=>rect(61*i,141-(i*27)%98,57,175,i%2?sea:teal)+
 times(4,j=>rect(61*i+9,151-(i*27)%98+20*j,39,8,i%3?sky:ivory)))+
 line('M20 0V260M238 0V260M451 0V260M0 103H480',paper,12)+rect(0,243,480,117,ivory)+
 at(150,140,1.05,5,mirror(person('lia',sun,gold)))+
 line('M106 228L142 313 190 236',teal,7)+rect(112,302,59,45,paper,5)+dot(128,320,9,coral)+line('M144 317h18M144 325h12',teal,3)+
 rect(0,336,480,24,ink)+plant(431,287,.76)+
 at(297,253,1,0,rect(-102,-81,212,142,ink,12)+rect(-93,-72,194,122,deep,6)+
 times(3,i=>dot(-80+13*i,-59,4,[coral,sun,mint][i]))+
 times(5,i=>line('M'+(-77+14*(i%3))+' '+(-40+18*i)+'h'+(74+(i*23)%57),[sky,mint,coral,sun,sky][i],7))+
 rect(-10,60,30,20,sea)+rect(-43,79,95,8,teal,3));
const album=who=>wall('url(#warm)')+wall('url(#tile)')+leafy(470,210,1.6,-18)+
 at(326,143,1.14,-4,person('leo',teal,deep))+
 at(134,192,.94,-10,rect(-95,-132,204,293,wine,22)+rect(-99,-136,204,293,deep,22)+
 rect(-89,-126,184,272,sky,15)+dot(43,-76,35,paper)+path('M-89 2L-20-49 16-12 66-45 95-20V135H-89',sea)+
 at(4,1,.59,5,mirror(portrait(who,sun,gold)))+rect(-89,102,184,44,ink,10)+dot(3,122,13,paper)+rect(-24,-122,57,10,deep,6)+
 times(3,i=>rect(76,17+23*i,43-i*4,21,skinTones.leo[0],10)))+twinkle(234,56,1.45);
// Conversations on the international home. Keep the face and prop visible in a wide crop.
const street=wall('url(#dawn)')+dot(79,78,43,paper)+
 times(6,i=>at(i*88-24,100+22*(i%3),1,0,rect(0,0,89,260,[ivory,'#F19B70',sun][i%3])+path('M-4 0L45-40 93 0',wine)+
 times(6,j=>rect(12+j%2*39,17+Math.floor(j/2)*58,24,40,j%2?sea:teal,11))))+
 line('M0 4Q218 74 480 5',deep,3)+times(10,i=>dot(19+i*50,18+Math.sin(i*.34)*32,8,paper))+
 rect(0,260,480,100,teal)+leafy(52,300,1.45,5)+leafy(425,300,1.57,9);
const hello=street+at(252,154,1.17,-3,person('sami',coral,wine))+
 at(90,223,.88,-16,rect(-26,18,56,150,coral,26)+rect(-26,-40,56,77,skinTones.sami[0],23)+
 times(4,i=>rect(-26+i*13,-85+Math.abs(1-i)*9,12,73,skinTones.sami[0],6))+
 at(25,-17,1,32,rect(-4,-33,15,54,skinTones.sami[0],8))+
 line('M-46-48q-12-18-4-38M-62-45q-12-13-9-31',paper,5));
const bakery=wall('url(#warm)')+wall('url(#tile)')+rect(249,38,220,211,wine,21)+
 times(3,j=>times(3,i=>at(282+66*i,82+68*j,.67,0,rect(-41,-34,83,42,gold,19)+line('M-22-26l-7 12M3-26l-7 12M28-26l-7 12',ivory,6)))+rect(249,90+j*68,220,10,ivory))+
 at(150,150,1.05,5,mirror(person('ines',teal,ink)))+counter(coral)+
 oval(349,313,104,20,paper)+times(3,i=>at(281+i*66,277-i%2*10,1,0,path('M-29-3H29L21 32H-20Z',teal)+times(4,k=>line('M'+(-19+k*12)+' 0v22',mint,3))+oval(0,-8,35,15,'#8B4732')+oval(0,-19,27,20,'#B86237')+dot(-13,-21,4,deep)+dot(11,-27,4,deep)))+twinkle(244,145,1.22);
const terrace=street+at(182,150,1.13,3,mirror(person('ana',sun,gold)))+counter(wine)+cup;
const riverside=wall('url(#dawn)')+dot(375,64,42,ivory)+path('M0 135L66 75 125 125 206 71 329 144 410 96 480 158V313H0',green)+
 rect(0,190,480,170,sky)+times(12,i=>rect(28+i*39,203+(i*23)%95,44,5,paper,3))+
 line('M0 298H480M0 316H480',teal,10)+leafy(20,362,1.3,21)+at(232,154,1.15,1,person('leo',teal,ink))+leafy(472,372,1.42,-28);
const cafe=cafeScene('lia'),coffee=cafeScene('sami');
const siblings=album('ana'),rafael=album('sami');
// The lesson story changes an object, the listener or the point of view.
// Keep the pictures inside the album still when the interlocutor reacts.
const water=at(342,237,1,0,oval(0,75,75,11,wine)+
 path('M-53-71H53L40 66Q0 79-40 66Z',paper)+path('M-45-37Q-22-28 0-37T45-37L35 60Q0 70-35 60Z',sky)+
 oval(0,-69,53,11,ivory)+oval(0,-68,47,8,teal)+line('M-32-38L-26 45',paper,5)+
 times(5,i=>dot(9+i%2*13,42-i*16,3+i%2,paper))+twinkle(42,-50,1.1));
const mug=(x,y,size)=>at(x,y,size,0,line('M40-25Q86-34 68-4Q60 7 41 8',ivory,11)+
 path('M-43-32H43Q42 28 0 30Q-42 28-43-32',paper)+oval(0,-32,43,11,ivory)+oval(0,-31,37,8,'#70402E')+line('M-12-53q-12-13 0-26M12-52q-14-16 0-32',paper,4));
const drinks=wall(teal)+wall('url(#tile)')+windowScene(284,25,.87)+leafy(40,270,1.6,6)+
 at(145,131,.98,2,mirror(person('leo',coral,wine)))+counter(wine);
const order=drinks+at(333,157,.91,-4,person('lia',gold,wine))+counter(teal)+mug(80,293,.9)+mug(215,293,.9)+at(154,140,.62,0,water);
const pair=street+at(254,132,1.1,-3,person('ana',sun,gold))+counter(wine)+mug(119,280,1.16)+mug(331,280,1.16);
const rolls=wall('url(#warm)')+wall('url(#tile)')+
 times(2,j=>times(4,i=>at(246+i*65,65+j*82,1,-12,rect(-24,-52,48,103,gold,24)+times(3,k=>line('M-11 '+(-22+k*25)+'l23-14',paper,5))))+rect(214,102+j*82,266,12,wine,6))+
 at(127,144,1.1,5,mirror(person('ines',wine,coral)))+counter(teal)+mug(103,286,1.1)+oval(339,311,118,21,ivory)+
 times(2,i=>at(287+100*i,272,1,-12,oval(0,0,51,33,gold)+oval(-2,-7,49,29,sun)+line('M-20-13l8-10M-5-7l10-14M12-3l11-15',paper,5)));
const dinner=wall('#293F62')+windowScene(166,20,.85)+rect(167,20,144,165,'#456080',3)+dot(250,70,29,ivory)+dot(260,58,25,'#456080')+
 line('M0 0Q220 152 480 0',ink,6)+times(9,i=>dot(18+55*i,26+Math.sin(i*.39)*63,8,sun))+
 at(116,163,.94,4,mirror(person('ana',wine,coral)))+at(367,159,.96,-4,person('leo',teal,ink))+counter(wine)+
 times(2,i=>oval(106+258*i,311,98,17,ivory)+oval(106+258*i,307,77,10,paper))+
 rect(225,245,24,81,ivory,8)+path('M236 248Q218 234 240 207Q257 234 236 248',sun);
const call=wall(deep)+rect(9,9,226,342,sky,19)+rect(245,9,226,342,ivory,19)+
 at(122,132,.89,4,mirror(person('sami',teal,ink)))+at(356,129,.91,-3,person('lia',coral,wine))+
 rect(232,0,16,360,deep)+rect(0,304,480,56,deep)+
 times(5,i=>rect(202+16*i,332-[6,11,17,9,6][i],7,[12,22,34,18,12][i],mint,4));
const camera=wall('url(#dawn)')+windowScene(22,35,1)+leafy(418,320,1.8,6)+at(241,148,1.15,1,person('sami',teal,ink))+
 line('M41 92V39H94M385 39H439V92M41 268V321H94M385 321H439V268',paper,7)+dot(409,66,10,coral)+twinkle(125,102,1.6);
const lessonArt={'joao-counter':cafeScene('leo'),'coffee-water':drinks+water,'coffee-friends':order,'terrace-pair':pair,'bread-counter':rolls,'dinner-friends':dinner,'video-call':call,'photo-mother':album('ines'),'camera-brother':camera};
const scenes={...lessonArt,coffee,rafael,hello,bakery,terrace,riverside,br,es,fr,de,ru,'br-cafe':cafe,'es-studio':studio,'fr-bistro':bistro,'de-office':office,'ru-family':siblings};
return scenes;
}
for(const state of ['start','hint','smile']){
 mood=state;
 for(const [id,art] of Object.entries(compose())){
  const accent=mood==='smile'?twinkle(37,43,1.6)+twinkle(61,69,.86,sun)+twinkle(431,45,1.7,sun):'';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360" stroke-linecap="round" stroke-linejoin="round">'+defs+art+accent+'</svg>';
  writeFileSync(destination+id+(state==='start'?'':'-'+state)+'.svg',svg+'\n');
 }
}
