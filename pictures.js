// Drawings: small icons for the list, the park map, the water filter and the home picture.
const icon=k=>{const r=(x,y,w,h,f='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`,l=d=>`<path d="${d}" fill="none"/>`,Y='#ffd21f';
const g={
form:r(2,2,60,46)+l('M9 13h14M9 25h18M9 37h12')+r(32,8,23,9,Y)+r(32,20,23,9)+r(32,32,23,9),
table:r(2,2,60,46)+r(2,2,60,12,Y)+l('M2 14h60M2 26h60M2 37h60M22 2v46M42 2v46'),
map:r(2,2,60,46)+l('M32 48V8M6 27h52')+`<ellipse cx="48" cy="14" rx="9" ry="6" fill="${Y}"/>`+r(12,32,10,9)+r(40,32,10,9)+r(12,12,10,9),
town:l('M2 27h60M18 27v21M40 27V2')+r(23,10,11,11,Y)+r(46,10,12,11)+r(6,34,8,10)+r(25,33,12,10)+r(46,33,12,10),
plan:r(2,2,60,46)+l('M2 22h60M22 2v20M42 2v20M2 32h20v16M42 32v16')+r(22,2,20,20,Y),
mcq:`<circle cx="9" cy="10" r="6" fill="none"/><circle cx="9" cy="25" r="6" fill="${Y}"/><circle cx="9" cy="25" r="2" fill="#111"/><circle cx="9" cy="40" r="6" fill="none"/>`+l('M22 10h38M22 25h30M22 40h34'),
match:r(2,3,22,11,Y)+r(2,19,22,11)+r(2,35,22,11)+r(40,3,22,11)+r(40,19,22,11,Y)+r(40,35,22,11)+l('M24 8L40 24M24 24L40 40M24 40L40 8'),
flow:r(14,2,36,11)+r(14,20,36,11,Y)+r(14,38,36,11)+l('M32 13v6M32 31v6'),
notes:r(6,2,52,46)+l('M14 11h20M18 20h32M18 28h14M18 37h26')+r(35,23,16,9,Y),
summary:l('M2 7h60M2 19h16M44 19h18M2 31h60M2 43h22')+r(22,13,18,11,Y)+r(28,37,18,11,Y),
sentence:l('M2 12h28M54 12h8M2 38h24')+r(33,5,18,13,Y)+r(30,31,28,13)+`<text x="2" y="30" font-size="15" font-weight="700" fill="#111" stroke="none">?</text>`,
diagram:r(4,4,22,42)+r(4,22,22,12,Y)+l('M26 12h12M26 28h12M26 40h12')+r(40,7,22,9)+r(40,23,22,9)+r(40,36,22,9)};
return `<svg viewBox="0 0 64 50" stroke="#111" stroke-width="2" aria-hidden="true">${g[k]}</svg>`};

const heroPic=()=>{let b='';for(let i=0;i<46;i++){const h=12+Math.abs(Math.sin(i*.55)*Math.cos(i*.21))*48;b+=`<rect x="${i*12}" y="${330-h}" width="7" height="${h}"/>`}
return `<svg viewBox="0 0 550 330" role="img" aria-label="Headphones above a sound wave"><path d="M150 210v-40a125 125 0 0 1 250 0v40" fill="none" stroke="#111" stroke-width="20"/><rect x="122" y="160" width="58" height="104" rx="26" fill="#111"/><rect x="370" y="160" width="58" height="104" rx="26" fill="#111"/><rect x="172" y="170" width="20" height="84" rx="10" fill="#fff"/><rect x="358" y="170" width="20" height="84" rx="10" fill="#fff"/><g fill="#111">${b}</g></svg>`};

/* ---------- maps: thin black lines, grey water, dotted paths, a compass and a key ---------- */
const ROAD='#bdbdbd',HOUSE='#dedede';
/* names that stand on a road get a clear strip of road behind them */
const words=(x,y,t,s=19,o='')=>`<text x="${x}" y="${y}" font-size="${s}" ${/(Street|Lane|Row|Road|Avenue|Quay|Bridge St|farm track|to Hadley|^lane|^drive)$/.test(t)?`stroke="${ROAD}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"`:''} ${o}>${t}</text>`;
const line=(d,w=1.5,o='')=>`<path d="${d}" fill="none" stroke="#222" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const shape=(d,f='#fff',w=1.6)=>`<path d="${d}" fill="${f}" stroke="#222" stroke-width="${w}" stroke-linejoin="round"/>`;
const band=(l,w,edge,fill,dash='')=>l.map(d=>`<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w+3.4}" stroke-linejoin="round" ${dash}/>`).join('')+l.map(d=>`<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
const street=(l,w=30)=>band(l,w,'#222',ROAD)+dashes(l);
const path=(l,w=20)=>band(l,w,'#222','#fff','stroke-dasharray="3 5"'),dashes=l=>l.map(d=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="15 13"/>`).join(''),road=(l,w=30)=>band(l,w,'#222',ROAD)+dashes(l),river=(l,w=30)=>band(l,w,'#777','#d6d6d6');
const bridge=(x,y,w,h)=>line(`M${x-w/2-7} ${y-h/2-7}l7 7v${h}l-7 7M${x+w/2+7} ${y-h/2-7}l-7 7v${h}l7 7`,2);
/* a building seen from above, with one corner cut out when it is big enough */
const house=(x,y,w,h,k=0,f=HOUSE)=>{const a=w>=70&&h>=48?Math.min(16,(w-44)/2):0,b=Math.min(13,h/4),X=x-w/2,Y=y-h/2;return shape(!a?`M${X} ${Y}h${w}v${h}h${-w}z`:[`M${X} ${Y}h${w-a}v${b}h${a}v${h-b}h${-w}z`,`M${X} ${Y}h${w}v${h-b}h${-a}v${b}h${a-w}z`,`M${X} ${Y}h${w}v${h}h${a-w}v${-b}h${-a}z`,`M${X+a} ${Y}h${w-a}v${h}h${-w}v${b-h}h${a}z`][k%4],f)};
const ring=(x,y,l,r=16.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#222" stroke-width="1.4"/><text x="${x}" y="${y+7.8}" font-size="22" font-weight="700">${l}</text>`;
const spot=(x,y,l,w=50,h=38)=>house(x,y,w,h,l.charCodeAt(0))+ring(x,y,l);
const panel=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#f1f1f1" stroke="#bbb"/>`;
const compass=(x,y)=>`<circle cx="${x}" cy="${y}" r="21" fill="#fff" stroke="#222" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="#222" stroke-width="1"/>`+[45,135,225,315].map(a=>`<g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y-19}l5 14-5 5z" fill="#222"/><path d="M${x} ${y-19}l-5 14 5 5z" fill="#fff" stroke="#222" stroke-width=".8"/></g>`).join('')+[0,90,180,270].map(a=>`<g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y-33}l7 26-7 7z" fill="#222"/><path d="M${x} ${y-33}l-7 26 7 7z" fill="#fff" stroke="#222" stroke-width="1"/></g>`).join('')+[['N',0,-38],['S',0,52],['E',44,6.5],['W',-45,6.5]].map(([l,a,b])=>words(x+a,y+b,l,18,'font-weight="700"')).join('');
const patterns=`<defs><pattern id="pWood" width="26" height="24" patternUnits="userSpaceOnUse"><path d="M7 11a4 4 0 1 1 .1 0zM7 11v4M20 22a4 4 0 1 1 .1 0zM20 22v3" fill="none" stroke="#8a8a8a" stroke-width="1.2"/></pattern><pattern id="pGrass" width="28" height="20" patternUnits="userSpaceOnUse"><path d="M5 9l-2-5M6 9V3M7 9l2-5M19 19l-2-5M20 19v-6M21 19l2-5" fill="none" stroke="#999" stroke-width="1.1"/></pattern><pattern id="pWet" width="34" height="18" patternUnits="userSpaceOnUse"><path d="M2 5h12M7 5V1M18 14h12M24 14v-4" fill="none" stroke="#999" stroke-width="1.1"/></pattern></defs>`;
const area=(d,p)=>`<path d="${d}" fill="#f7f7f7"/><path d="${d}" fill="url(#${p})" stroke="#999" stroke-width="1"/>`;
const tag=(x,y,t,w,s=19)=>`<rect x="${x-w/2}" y="${y-s*.95}" width="${w}" height="${s*1.35}" rx="4" fill="#fff"/>`+words(x,y,t,s);
const mapSvg=(w,h,alt,body,route)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" fill="#111">${patterns}<rect width="${w}" height="${h}" fill="#fff"/>${body}${route?`<path d="${route}" fill="none" stroke="#c62018" stroke-width="6" stroke-dasharray="14 9" stroke-linejoin="round"/>${(m=>`<circle cx="${m[1]}" cy="${m[2]}" r="9" fill="#c62018"/>`)(route.match(/^M([\d.]+) ([\d.]+)/))}`:''}</svg>`;

const parkMap=route=>mapSvg(900,820,'Map of a park. The entrance is in the south. A path goes north to a fountain in the centre. From the fountain, paths go west, east and north. The north path goes between the woods and the lake, and over a bridge across the river.',`
${shape('M62 78C70 40 150 52 230 40C330 26 420 48 520 36C640 24 770 34 826 58C872 78 842 150 856 222C868 300 850 372 862 450C872 540 858 598 800 612C680 634 560 612 450 620C330 630 200 612 110 616C50 616 48 560 54 490C62 400 40 330 50 250C56 190 50 130 62 78z','#fff',2.2)}
${river(['M572 128C520 150 480 134 432 146C360 164 320 112 240 122C170 130 120 168 57 154'],26)}${words(152,122,'river',19,'font-style="italic"')}
<path d="M552 132C566 84 630 96 684 74C748 52 822 92 814 158C808 220 762 226 720 252C676 276 612 266 590 224C574 194 540 176 552 132z" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/>${words(690,166,'lake',21)}
${area('M96 200C130 172 210 184 262 178C330 168 398 186 394 220C390 262 330 258 236 262C160 268 110 268 92 246C82 230 84 214 96 200z','pWood')}${tag(238,228,'woods',72,21)}
${area('M742 428C776 412 830 420 838 460C846 510 836 566 798 582C760 594 728 574 730 528C732 490 722 446 742 428z','pGrass')}${tag(784,506,'meadow',84)}
${area('M92 462C130 438 212 452 220 492C228 540 210 580 150 584C96 586 78 560 80 524C80 500 74 476 92 462z','pWet')}${tag(150,524,'wetland',84)}
${path(['M450 618C472 560 428 480 450 366C466 300 420 250 438 176C440 150 441 130 441 98','M450 366C392 404 330 338 262 354C200 370 160 396 104 366','M450 366C520 332 580 396 660 362C716 338 760 384 802 364'])}${bridge(441,144,24,34)}
<circle cx="450" cy="366" r="30" fill="#fff" stroke="#222" stroke-width="1.6"/><circle cx="450" cy="366" r="19" fill="#d6d6d6" stroke="#777"/>${words(530,324,'fountain',19)}
<rect x="438" y="604" width="25" height="34" fill="#fff"/>${line('M436 606v26M465 606v26',5)}
${road(['M0 701C220 693 520 709 900 697'],32)}${words(640,709,'Oakfield Road',18)}
${words(450,664,'main entrance',19,'font-weight="700"')}
${spot(372,538,'A')+spot(528,538,'B')+spot(82,366,'C')+spot(262,402,'D')+spot(262,304,'E')+spot(441,78,'F')+spot(664,290,'G')+spot(824,364,'H')+spot(664,414,'I')}
${panel(40,734,430,66)}${words(66,774,'Key',18,'font-weight="700" text-anchor="start"')}${line('M126 752l5 5v20l-5 5M150 752l-5 5v20l5 5',2)}${words(160,774,'bridge',18,'text-anchor="start"')}${path(['M240 767H290'],14)}${words(302,774,'path',18,'text-anchor="start"')}${line('M364 754v26M378 754v26',4)}${words(390,774,'gate',18,'text-anchor="start"')}
${compass(812,756)}`,route);

const townMap=route=>mapSvg(900,740,'Map of a town. The railway station is in the south-west. Station Road goes north to the High Street, which runs from west to east. Bridge Street goes north from the High Street and over the river. Church Lane goes south from the High Street in the east.',`
${river(['M-10 192C120 156 210 236 360 200C470 172 560 210 680 200C780 190 830 172 910 196'],44)}${words(170,206,'river',20,'font-style="italic"')}
${street(['M0 372H900','M190 372V588','M560 372V0','M780 372V676'])}${bridge(560,200,34,56)}
${words(86,379,'High Street',19)}<g transform="translate(196 494) rotate(-90)">${words(0,0,'Station Road',18)}</g><g transform="translate(566 316) rotate(-90)">${words(0,0,'Bridge St',17)}</g><g transform="translate(786 556) rotate(-90)">${words(0,0,'Church Lane',18)}</g>
${line('M826 372h44M860 365l10 7-10 7',2)}${words(780,378,'to Hadley',17)}
${house(190,612,168,44,1)}${words(190,619,'railway station',19,'font-weight="700"')}${line('M0 650H752M0 664H752M808 650H900M808 664H900',1.3)}<path d="M0 657H752M808 657H900" stroke="#222" stroke-width="20" stroke-dasharray="2.5 13"/>
${house(285,322,118,48,2)}${words(285,328,'bank',19)}${house(99,319,126,54,1)}${words(99,325,'town hall',19)}${house(674,322,124,48,3)}${words(674,328,'cinema',19)}${house(816,322,92,48,0)}${words(816,328,'hotel',19)}
${shape('M824 508h60v84h-60z',HOUSE)}${line('M854 500v-22M846 485h16',2)}${words(854,556,'church',18)}
${shape('M22 420h84v110H22z')}${words(64,470,'car',18)+words(64,492,'park',18)}
${area('M372 500C430 484 540 490 590 502C606 540 598 590 580 616C510 630 420 626 378 612C362 580 358 530 372 500z','pWood')}${tag(480,562,'gardens',86,20)}
${area('M30 40C90 26 210 30 262 48C282 80 272 120 240 132C170 146 80 140 34 122C18 98 18 60 30 40z','pGrass')}${tag(148,92,'playing fields',130)}
${spot(456,422,'A',84,40)+spot(710,547,'B',68)+spot(622,262,'C',72)+spot(476,318,'D',104,50)+spot(254,499,'E',62)+spot(486,93,'F',84,50)+spot(674,422,'G',90,40)+spot(142,452,'H',44,56)+spot(642,82,'I',100,56)}
${panel(40,684,190,46)}${words(62,713,'Key',18,'font-weight="700" text-anchor="start"')}${line('M122 694l5 5v16l-5 5M146 694l-5 5v16l5 5',2)}${words(156,713,'bridge',18,'text-anchor="start"')}
${compass(842,70)}`,route);

const turn8=(x,y)=>line(`M${x} ${y}v-24M${x} ${y-24}c14 1 25 10 27 24`,1.6);
const planPic=route=>{const door=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M1 0H35" stroke="#fff" stroke-width="6"/>${line('M0 0V-30',2.4)}${line('M0 -30C18 -29 34 -17 36 0',1.4)}</g>`;
return mapSvg(900,740,'Plan of a building. The main entrance is in the south. Two rooms are on the west side and a café is on the east side. A corridor crosses the building. North of it are four rooms and the theatre. The stairs are at the east end.',`
${line('M400 580H40V40H860V580H500',3)}${line('M40 320H860M40 384H320V580M40 480H320M860 384H580V580M240 40V320M436 40V320M680 40V320',1.8)}
${door(320,508,90)+door(320,410,90)+door(580,446,-90)+door(328,320,0)+door(134,320,0)+door(540,320,0)+door(582,320,0)+door(706,320,0)}
${line('M400 568v24M500 568v24',4)}
${words(558,190,'theatre',22)}${line('M476 92h164M476 112h164M476 132h164',1.2)}${words(720,490,'café',22)}<g fill="none" stroke="#777"><circle cx="650" cy="430" r="13"/><circle cx="800" cy="430" r="13"/><circle cx="650" cy="544" r="13"/><circle cx="800" cy="544" r="13"/></g>
${shape('M392 430h116v34H392z')}${words(450,453,'reception',19)}${words(96,358,'corridor',18)}
${line('M800 322v60M812 322v60M824 322v60M836 322v60M848 322v60',1.4)}${words(768,358,'stairs',18)}
${line('M450 634v-34M443 610l7-11 7 11',2.4)}${words(450,656,'main entrance',19,'font-weight="700"')}
${panel(40,676,470,50)}${words(62,707,'Key',18,'font-weight="700" text-anchor="start"')}${turn8(134,714)}${words(180,707,'door',18,'text-anchor="start"')}${line('M262 690v22M292 690v22',4)}${words(306,707,'open entrance',18,'text-anchor="start"')}
${compass(812,676)}`,route)};
const maps={park:parkMap,town:townMap,plan:planPic};

const filterPic=()=>{let d='';for(let i=0;i<170;i++)d+=`<circle cx="${91+(i*84.05)%138}" cy="${243+(i*i*.37+i*61.3)%168}" r="1.1" fill="#666"/>`;
for(let i=0;i<45;i++)d+=`<ellipse cx="${95+(i%9)*15.6+(Math.floor(i/9)%2)*5}" cy="${426+Math.floor(i/9)*17}" rx="7" ry="6" fill="#fff" stroke="#444"/>`;
const ld=(y,x)=>`<path d="M${x} ${y*5.6}H350" stroke="#222" stroke-width="1"/>`;
return `<svg viewBox="0 0 350 560" preserveAspectRatio="none" role="img" aria-label="A tall box cut open. From the top: cover, plate, water, thin layer, deep layer, bottom layer, and an outlet that goes up the left side."><path d="M70 45V545H250V45H235V505H85V45z" fill="#e4e4e4" stroke="#222" stroke-width="1.5"/><rect x="60" y="24" width="200" height="20" fill="#fff" stroke="#222" stroke-width="1.5"/>
<rect x="86" y="150" width="148" height="76" fill="#eee"/><path d="M92 164h22M130 172h22M176 162h22M106 190h22M160 196h22M202 184h22" stroke="#999"/><path d="M86 118H234" stroke="#222" stroke-width="6"/><path d="M94 118H234" stroke="#fff" stroke-width="6" stroke-dasharray="4 14"/>
<path d="M110 126v16M146 126v16M182 126v16M218 126v16" stroke="#777" stroke-width="1.5"/><rect x="86" y="225" width="148" height="10" fill="#555"/><path d="M86 417H234" stroke="#222"/>${d}
<path d="M160 520H38V205H14V222" fill="none" stroke="#222" stroke-width="13"/><path d="M161 520H38V205H14V223" fill="none" stroke="#fff" stroke-width="10"/><path d="M14 236c-9 14-9 22 0 22s9-8 0-22z" fill="#999"/>
${ld(6,262)+ld(21,236)+ld(41,236)+ld(60,236)+ld(79,236)+ld(93,162)}</svg>`};
