{
/* ---------- more maps ---------- */
const sand=`<defs><pattern id="pSand" width="16" height="14" patternUnits="userSpaceOnUse"><path d="M3 4h.1M11 10h.1" stroke="#999" stroke-width="1.8" stroke-linecap="round"/></pattern></defs>`;
const turn=(x,y,a,s)=>`<g transform="rotate(${a} ${x} ${y})">${s}</g>`,side=(x,y,t,s=18)=>turn(x,y,-90,words(x,y+6,t,s));
const box=(x,y,w,h,t,s=18)=>shape(`M${x-w/2} ${y-h/2}h${w}v${h}h${-w}z`)+[].concat(t).map((l,i,a)=>words(x,y+6+(i-(a.length-1)/2)*20,l,s)).join('');
const campMap=route=>mapSvg(900,840,'Map of a campsite. The main gate is in the north. A drive goes south to a lane, which runs from west to east and crosses a stream. A path goes south from the lane to the beach and the sea.',sand+`
<path d="M-5 664C150 640 330 668 500 650C650 634 790 662 905 644V760H-5z" fill="#fbfbfb"/><path d="M-5 664C150 640 330 668 500 650C650 634 790 662 905 644V760H-5z" fill="url(#pSand)" stroke="#999"/>
${river(['M650 40C632 130 662 220 646 300C632 370 656 430 642 510C630 580 656 640 648 760'],20)}
<path d="M-5 742C120 722 260 756 420 738C580 720 740 754 905 732V845H-5z" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/>${words(450,800,'sea',22,'font-style="italic"')}${tag(790,700,'beach',62)}
${area('M40 446C90 424 170 432 206 456C222 510 214 580 196 616C140 634 70 630 44 606C28 560 26 490 40 446z','pWood')}${tag(124,532,'woods',72,20)}
${area('M372 446H584V612H372z','pGrass')}${line('M410 500l16-28 16 28zM500 494l16-28 16 28zM430 590l16-28 16 28zM534 584l16-28 16 28z',1.4)}${tag(478,540,'tents',60)}
${area('M690 118H796V296H690z','pGrass')}${[[699,136],[747,136],[699,264],[747,264]].map(([x,y])=>`<rect x="${x}" y="${y}" width="40" height="20" rx="4" fill="#fff" stroke="#222"/>`).join('')}${tag(743,216,'caravans',88)}
<ellipse cx="258" cy="312" rx="78" ry="34" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/>${words(258,318,'pond',19)}
${road(['M-6 52H906','M450 52V384','M20 384H806'])}<path d="M-6 52H906M450 52V384M24 384H803" stroke="#fff" stroke-width="30" fill="none"/>${turn(646,384,90,bridge(646,384,34,40))}
${path(['M300 402V680'],20)}<path d="M300 390V410" stroke="#fff" stroke-width="20"/>${words(190,58,'Coast Road',19)}${words(180,390,'lane',18)}${side(450,250,'drive')}${tag(613,232,'stream',60,17)}
${line('M430 78v26M470 78v26',5)}${words(532,98,'main gate',19,'font-weight="700"')}
${box(364,144,122,44,'reception')}${box(150,170,150,84,'car park')}${box(74,334,112,44,'farmhouse')}
${spot(514,144,'D',84,44)+spot(395,342,'G',56,44)+spot(505,342,'B',56,44)+spot(712,338,'H',68,46)+spot(712,432,'C',68,46)+spot(838,384,'A',62,56)+spot(253,530,'F',56,48)+spot(244,692,'E',66,42)+spot(358,692,'I',66,42)}
${panel(30,774,330,46)}${words(54,803,'Key',18,'font-weight="700" text-anchor="start"')}${line('M112 784l5 5v16l-5 5M136 784l-5 5v16l5 5',2)}${words(146,803,'bridge',18,'text-anchor="start"')}${path(['M218 797H258'],14)}${words(270,803,'path',18,'text-anchor="start"')}
${compass(838,780)}`,route);
const street=(l,w=30)=>road(l,w)+l.map(d=>`<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linejoin="round" fill="none"/>`).join('');
const gate=(x,y,a=0)=>turn(x,y,a,line(`M${x-20} ${y-13}v26M${x+20} ${y-13}v26`,5)),arrow=(x,y,a=0)=>turn(x,y,a,line(`M${x} ${y+18}v-34M${x-7} ${y-8}l7-9 7 9`,2.4));
const lake=(x,y,a,b,t='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/>${t?words(x,y+6,t,19):''}`;
const door=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0H36" stroke="#fff" stroke-width="6"/><circle r="3.6" fill="#222"/><circle cx="36" r="3.6" fill="#222"/>${line('M0 0L31 -15',2)}</g>`;
const L=(x,y,l)=>words(x,y+9,l,26,'font-weight="700"'),steps=(x,y,w,h,n=6)=>line(Array.from({length:n},(_,i)=>`M${x+i*w/(n-1)} ${y}v${h}`).join(''),1.4);
const keyBox=(x,y,w,s)=>panel(x,y,w,46)+words(x+22,y+29,'Key',18,'font-weight="700" text-anchor="start"')+s;
const keyDoor=(x,y)=>keyBox(x,y,196,door(x+82,y+28,0)+words(x+132,y+29,'door',18,'text-anchor="start"'));
const tent=(x,y,l,w=74,h=52)=>shape(`M${x-w/2} ${y+h/2}v${-h*.55}L${x} ${y-h/2-8}L${x+w/2} ${y-h*.05}v${h*.55}z`)+`<text x="${x}" y="${y+18}" font-size="24" font-weight="700">${l}</text>`;

const campusMap=route=>mapSvg(900,780,'Map of a university campus. The main entrance is in the west. The Avenue runs from west to east through a square in the centre. One road goes north from the square and one road goes south.',`
${area('M640 60H868V256H640z','pGrass')}${line('M664 82H844V234H664zM754 82V234',1.3)}<circle cx="754" cy="158" r="24" fill="none" stroke="#222"/>${tag(754,272,'sports field',112)}
${lake(690,600,104,58,'lake')}${street(['M-6 400H792','M450 60V400','M450 400V690'])}
${shape('M388 338h124v124H388z')}<path d="M388 386v28M512 386v28M436 338h28M436 462h28" stroke="#fff" stroke-width="5"/>${words(450,388,'central',18)+words(450,410,'square',18)}
${gate(24,400,90)}${words(62,352,'main',19,'font-weight="700"')+words(62,374,'entrance',19,'font-weight="700"')}${words(320,406,'The Avenue',18)}${words(640,406,'The Avenue',18)}
${box(172,342,104,56,'main hall')}${box(150,464,140,64,'car park')}${box(566,226,108,70,'library')}${box(612,344,84,50,'bank')}${box(296,650,120,60,'offices')}
${spot(306,342,'B',76,56)+spot(306,462,'H',76,56)+spot(372,226,'C',76,56)+spot(372,106,'E',76,56)+spot(552,106,'D',80,56)+spot(612,458,'A',84,54)+spot(832,400,'G',68,70)+spot(520,654,'I',72,56)+spot(390,560,'F',72,50)}
${compass(838,716)}`,route);

const zooMap=route=>{const an=(x,y,t,w,h,r=0)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="26" fill="#f7f7f7"/><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="26" fill="url(#pGrass)" stroke="#222" stroke-dasharray="7 4"/>${tag(x,y+6,t,t.length*10+10)}`;
return mapSvg(900,820,'Map of a wildlife park. The entrance is in the south. A path goes round a lake in the shape of a ring. Monkeys are in the south-west, elephants in the north and lions in the east.',`
${path(['M450 760V612','M450 612C250 612 150 500 150 380C150 250 260 152 450 152C640 152 750 250 750 380C750 500 650 612 450 612z'],28)}<path d="M450 640V606" stroke="#fff" stroke-width="28"/>
${lake(450,382,170,104,'lake')}
${an(104,590,'monkeys',150,120)}${an(634,68,'elephants',190,100)}${an(836,404,'lions',112,170)}${area('M60 700H210V780H60z','pWood')}${tag(135,746,'woods',66)}
${gate(450,752)}${words(450,800,'main entrance',19,'font-weight="700"')}
${spot(372,688,'E',68,48)+spot(530,688,'F',68,48)+spot(92,376,'A',66,54)+spot(214,376,'B',66,54)+spot(420,92,'C',74,52)+spot(188,140,'I',66,52)+spot(786,214,'G',72,54)+spot(684,390,'H',60,54)+spot(724,606,'D',76,56)}
${keyBox(560,752,130,path([`M625 775H670`],14))}${words(700,781,'path',18,'text-anchor="start"')}
${compass(838,746)}`.replace('width="130" height="46"','width="190" height="46"'),route)};

const museumPic=route=>mapSvg(900,740,'Plan of a museum. The main entrance is in the south and leads to the entrance hall. A corridor goes north from the hall, with rooms on both sides, to the lecture theatre.',`
${line('M400 620H40V40H860V620H500',3)}${line('M360 620V450H40M360 450H410M540 620V450H490M540 450H860M410 450V180M490 450V180M40 315H410M490 315H860M40 180H860M300 180V40M600 180V40M700 450V315M716 620V450',1.8)}
${door(360,520,90)+door(540,556,-90)+door(716,556,-90)+door(410,366,90)+door(410,232,90)+door(490,402,-90)+door(490,268,-90)+door(700,402,-90)+door(432,180,0)+door(720,180,0)+door(150,180,0)}
<path d="M40 86v44" stroke="#fff" stroke-width="7"/>${line('M34 86h12M34 130h12',4)}${line('M400 608v24M500 608v24',4)}${words(450,520,'entrance',18)+words(450,541,'hall',18)}${side(450,320,'corridor')}
${words(628,540,'café',20)}<g fill="none" stroke="#777"><circle cx="578" cy="486" r="12"/><circle cx="678" cy="486" r="12"/><circle cx="678" cy="586" r="12"/></g>${words(450,116,'lecture theatre',19)}${words(676,252,'Roman gallery',19)}
${L(200,532,'A')+L(226,380,'B')+L(226,246,'C')+L(596,380,'D')+L(782,380,'E')+L(170,108,'F')+L(730,108,'G')+L(790,532,'H')}
${arrow(450,662)}${words(450,704,'main entrance',19,'font-weight="700"')}${keyDoor(40,676)}${compass(812,680)}`,route);

const harbourMap=route=>mapSvg(900,820,'Map of a harbour town. The sea is in the east. Harbour Street goes east from the bus station to The Quay. Mill Street and The Quay run from north to south. Castle Lane joins them in the north. A pier goes out into the sea.',`
<path d="M646 -5C650 120 640 200 646 300C652 420 640 560 650 660C660 740 640 790 650 825H905V-5z" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/>${words(790,470,'sea',24,'font-style="italic"')}
${shape('M640 232H838V268H640z','#fff')}${line('M660 232v36M690 232v36M720 232v36M750 232v36',1)}${words(744,220,'pier',19)}
${line('M744 566q30 20 60 0l-8 20h-44zM774 562v-46l24 34h-24M700 640q22 16 46 0l-6 16h-34zM723 636v-34l18 24h-18',1.5)}
${street(['M-6 420H626','M250 -6V826','M250 150H626','M626 80V716'])}
${words(420,426,'Harbour Street',18)}${words(450,156,'Castle Lane',18)}${side(250,624,'Mill Street')}${side(626,338,'The Quay')}
${box(112,352,150,64,['bus','station'])}${box(112,490,150,70,'car park')}${box(430,226,96,60,'church')}${line('M430 196v-22M421 182h18',2)}${box(538,596,124,64,'fish market')}
${area('M300 500H440V740H300z','pGrass')}${tag(370,622,'park',50)}
${spot(318,366,'A',70,54)+spot(318,474,'B',70,40)+spot(556,366,'C',84,54)+spot(556,474,'D',84,54)+spot(806,250,'E',58,50)+spot(556,226,'F',70,60)+spot(180,150,'G',76,56)+spot(626,756,'H',78,50)+spot(430,88,'I',84,56)}
${compass(832,750)}`,route);

const sportsPic=route=>mapSvg(980,760,'Plan of a sports centre. The main entrance is in the east. A corridor goes west from the entrance hall. The swimming pool is on the north side and the sports hall is on the south side.',`
${line('M860 330V60H40V640H860V390',3)}${line('M680 60V326M680 394V640M680 250H860M680 460H860M500 60V320H680M500 320H150M260 60V320M150 320V390H680M40 320H150M40 390H150M500 390V640M300 390V640M40 520H300',1.8)}
${door(760,250,0)+door(740,460,0)+door(600,320,0)+door(420,320,0)+door(180,320,0)+door(150,338,90)+door(590,390,0)+door(400,390,0)+door(210,390,0)+door(120,520,0)+door(260,264,90)}
${line('M848 330h24M848 390h24',4)}${shape('M712 268h104v32H712z')}${words(764,291,'reception',18)}${words(410,361,'corridor',18)}${words(770,424,'entrance hall',17)}
<rect x="286" y="96" width="188" height="150" rx="6" fill="#d6d6d6" stroke="#777"/>${line('M286 134h188M286 172h188M286 210h188',1,'stroke-dasharray="8 6"')}${tag(380,278,'swimming pool',130)}${words(400,524,'sports hall',19)}
${L(150,180,'A')+L(210,460,'B')+L(590,180,'C')+L(92,364,'D')+L(770,150,'E')+L(590,524,'F')+L(170,590,'G')+L(770,556,'H')}
${arrow(900,360,-90)}${words(926,306,'main',19,'font-weight="700"')+words(926,328,'entrance',19,'font-weight="700"')}${keyDoor(40,690)}${compass(450,702)}`,route);

const shelf=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#eee" stroke="#777"/>`+line(w>h?Array.from({length:Math.floor(w/9)-1},(_,i)=>`M${x+9*(i+1)} ${y}v${h}`).join(''):Array.from({length:Math.floor(h/9)-1},(_,i)=>`M${x} ${y+9*(i+1)}h${w}`).join(''),.8);
const libraryPic=route=>mapSvg(900,760,'Plan of a library. The entrance is in the south-west. The help desk is near the entrance, the stairs are in the south, the computers are in the middle, and there are separate rooms in the north-east and south-east corners.',`
${line('M130 640H40V40H860V640H220',3)}${line('M690 40V210H860M690 640V480H860',1.8)}${door(690,120,90)+door(690,540,90)}${line('M130 628v24M220 628v24',4)}
${shelf(44,230,22,190)+shelf(834,250,22,190)+shelf(330,614,230,22)+shelf(44,44,150,22)+shelf(44,66,22,90)}
${shape('M224 440h120v52H224z')}${words(284,472,'help desk',18)}${shape('M530 412h96v108h-96z')}${steps(530,412,96,108,7)}${tag(578,472,'stairs',56,18)}
${[330,400,470].map(x=>`<rect x="${x}" y="222" width="46" height="32" rx="3" fill="#fff" stroke="#222"/><path d="M${x+12} 262h22" stroke="#222" stroke-width="2"/>`).join('')}${words(424,296,'computers',19)}
${spot(126,120,'A',62,50)+spot(112,324,'B',62,50)+spot(424,112,'C',70,50)+spot(436,466,'H',62,50)+spot(784,344,'E',62,50)+spot(446,574,'G',70,50)}${L(782,128,'D')+L(782,566,'F')}
${arrow(175,686)}${words(175,732,'entrance',19,'font-weight="700"')}${keyDoor(330,690)}${compass(838,704)}`,route);

const castleMap=route=>{const tower=(x,y,l)=>`<circle cx="${x}" cy="${y}" r="38" fill="#fff" stroke="#222" stroke-width="4"/>${L(x,y,l)}`;
return mapSvg(900,840,'Map of a castle. Water goes all the way round the walls. The main bridge and the gate are in the south. There is a tower at each corner, and the old tower is in the middle of the courtyard. A small bridge crosses the water in the east.',`
<rect x="176" y="70" width="548" height="548" rx="54" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/><rect x="232" y="126" width="436" height="436" fill="#fff" stroke="#222" stroke-width="10"/>
${words(450,106,'water',19,'font-style="italic"')}${path(['M450 760V640'],34)}<path d="M430 552H470V630H430z" fill="#fff"/>${line('M430 566V632M470 566V632M430 584h40M430 602h40M430 620h40',1.6)}<path d="M430 562H470" stroke="#fff" stroke-width="13"/>${words(450,536,'gate',18)}${tag(520,598,'main bridge',98,17)}
<path d="M668 330v28" stroke="#fff" stroke-width="14"/><path d="M660 327H730V361H660z" fill="#fff"/>${line('M662 327H728M662 361H728M684 327v34M704 327v34',1.6)}
${shape('M396 300h108v96H396z','#eee',3)}${words(450,342,'old',18)+words(450,364,'tower',18)}<circle cx="450" cy="466" r="13" fill="#d6d6d6" stroke="#222"/>${words(494,472,'well',18)}
${tower(236,130,'A')+tower(664,130,'B')+tower(236,558,'C')+tower(664,558,'D')}${spot(292,344,'E',72,130)+spot(608,250,'F',72,90)+spot(450,166,'G',130,54)+spot(376,706,'H',74,50)+spot(784,344,'I',80,62)}
${area('M30 220C70 200 120 210 140 236C150 320 150 420 134 470C100 494 50 486 32 462C20 380 20 290 30 220z','pWood')}${tag(86,350,'woods',66)}${box(616,724,170,76,'car park')}${path(['M467 736H531'],20)}
${compass(832,760)}`,route)};

const farmMap=route=>mapSvg(900,820,'Map of a farm. The main road is in the east. A farm track goes west from the road, then turns south, then turns east. There is an orchard in the north, a pond in the middle and a river in the south.',`
${river(['M-10 776C140 746 300 800 470 772C620 748 760 792 910 764'],34)}${words(740,784,'river',18,'font-style="italic"')}
${street(['M862 -6V740','M862 170H130V622H620'],30)}${side(862,430,'Main Road')}${words(690,176,'farm track',18)}
${area('M250 40H440V134H250z','pWood')}${tag(345,94,'orchard',76)}${lake(420,410,110,62,'pond')}${box(720,96,160,72,'car park')}${box(690,380,130,80,'farmhouse')}${area('M540 480H800V572H540z','pGrass')}${tag(670,532,'field',52)}
${spot(560,98,'B',84,60)+spot(560,240,'E',84,60)+spot(345,240,'D',84,60)+spot(66,170,'A',62,66)+spot(66,410,'G',62,66)+spot(206,410,'C',80,66)+spot(330,556,'H',84,60)+spot(330,690,'I',84,60)+spot(674,622,'F',98,84)}
${compass(62,720)}`,route);

const stationPic=route=>mapSvg(900,760,'Plan of a railway station. The main entrance is in the south. The platforms are in the north. The bank is on the west side and the café is on the east side. The escalators are in the middle.',`
${line('M400 640H40V40M500 640H860V624M860 560V40',3)}${Array.from({length:6},(_,i)=>{const x=72+i*132;return`<rect x="${x}" y="40" width="96" height="186" fill="#f1f1f1" stroke="#999"/>${line(`M${x+108} 40v186M${x+118} 40v186`,1.3)}<path d="M${x+113} 44v182" stroke="#777" stroke-width="16" stroke-dasharray="2 8"/>${words(x+48,206,i+1,20,'font-weight="700"')}`}).join('')}${tag(450,96,'platforms',96,20)}
${line('M40 252H860',1.6,'stroke-dasharray="12 9"')}
${line('M40 380H170V270H40M170 380V510H40M170 510V640M860 380H730V270H860M730 380V552H860M730 470H860',1.8)}
${words(105,452,'bank',19)}${words(795,432,'café',19)}${shape('M398 388h104v116H398z')}${steps(398,388,104,116,8)}${tag(450,452,'escalators',92,18)}
${line('M848 560h24M848 624h24',4)}${words(800,600,'side exit',17)}
${L(105,334,'D')+L(105,584,'G')+L(795,334,'B')+L(795,512,'F')}${spot(320,606,'A',110,56)+spot(580,606,'C',110,56)+spot(450,316,'E',84,50)+spot(284,446,'H',70,56)}
${door(170,308,90)+door(170,560,90)+door(170,426,90)+door(730,344,-90)+door(730,444,-90)+door(730,530,-90)}
${line('M400 628v24M500 628v24',4)}${arrow(450,682)}${words(450,730,'main entrance',19,'font-weight="700"')}${keyDoor(40,690)}${compass(838,700)}`,route);

const showMap=route=>mapSvg(900,860,'Map of a village show in a field. The entrance is in the north-east corner. The main arena is in the centre, an old oak tree is in the west, and a river runs along the south side.',`
${river(['M-10 756C160 730 330 780 520 752C680 730 800 770 910 748'],40)}${words(200,752,'river',18,'font-style="italic"')}
${shape('M34 34H866V700C700 716 520 690 380 706C250 716 130 692 34 706z','#fff',2)}<path d="M866 70v66" stroke="#fff" stroke-width="8"/>${gate(866,103,90)}${arrow(842,103,-90)}${words(774,92,'entrance',19,'font-weight="700"')}
<ellipse cx="450" cy="386" rx="170" ry="104" fill="#f7f7f7" stroke="#222" stroke-width="2"/><ellipse cx="450" cy="386" rx="156" ry="90" fill="url(#pGrass)" stroke="#777" stroke-dasharray="6 5"/>${tag(450,392,'main arena',104,20)}
<path d="M104 418c-34 4-52-22-38-46c-8-28 20-48 42-38c20-18 52-6 52 20c22 14 14 52-14 54c-8 12-30 16-42 10z" fill="#f1f1f1" stroke="#222" stroke-width="1.6"/>${line('M104 418v36M118 414v40',2)}${words(110,366,'oak',18)+words(110,386,'tree',18)}
${tent(110,110,'A')+tent(450,196,'B')+tent(786,630,'C')+tent(110,630,'D')+tent(450,574,'E')+tent(700,386,'F')+tent(218,386,'G',66)+tent(760,190,'H')+tent(300,110,'I')}
${box(560,86,130,52,'music stage',17)}${compass(838,796)}`,route);
Object.assign(maps,{camp:campMap,campus:campusMap,zoo:zooMap,museum:museumPic,harbour:harbourMap,sports:sportsPic,library:libraryPic,castle:castleMap,farm:farmMap,station:stationPic,show:showMap});
}
