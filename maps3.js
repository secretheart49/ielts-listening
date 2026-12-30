{
/* ---------- six more maps ---------- */
const{sand,turn,side,box,street,gate,arrow,lake,door,tent,L,steps,keyDoor}=mapTools;
const quarterMap=route=>mapSvg(900,840,'Map of a shopping area. The entrance is in the south. Weaver Street goes north to Clock Square and on to a canal. Baker Row and Silk Lane cross it from west to east.',`
${river(['M-10 52H910'],46)}${words(200,59,'canal',20,'font-style="italic"')}${path(['M-10 116H910'],20)}${words(730,122,'canal path',17)}
${street(['M450 800V128','M100 330H812','M60 560H840'])}<circle cx="450" cy="330" r="54" fill="#fff" stroke="#222" stroke-width="1.6"/><rect x="434" y="314" width="32" height="32" fill="#eee" stroke="#222"/>${line('M450 330v-10M450 330h7',2)}${words(566,372,'Clock Square',17)}
${side(450,684,'Weaver Street',17)}${words(210,566,'Baker Row',18)}${words(264,336,'Silk Lane',18)}
${gate(450,774)}${words(560,800,'main entrance',19,'font-weight="700"')}${arrow(450,814)}
${box(170,668,210,116,'car park')}${box(716,668,180,116,'supermarket')}${box(366,430,86,50,'bank')}${box(720,446,200,110,'cinema')}${box(166,262,110,60,'library')}${box(366,192,104,52,['post','office'],17)}
${spot(366,640,'A',76,60)+spot(534,640,'B',76,60)+spot(366,506,'C',76,48)+spot(534,460,'D',76,90)+spot(300,262,'E',76,60)+spot(610,262,'F',76,60)+spot(752,262,'G',76,60)+spot(64,330,'H',58,74)+spot(534,192,'I',76,52)}
${compass(836,784)}`,route);
const gardenMap=route=>mapSvg(900,820,'Map of a garden. The gate is in the west. A path goes east to a round pond in the centre. From the pond, one path goes north to a glasshouse, one goes east up to a hill, and one goes south and then east to a lake.',`
${shape('M40 60C120 30 300 44 450 40C620 34 800 40 850 90C884 200 860 330 868 450C876 600 870 720 800 770C600 800 300 782 120 776C40 760 44 640 48 520V320C40 200 30 100 40 60z','#fff',2.2)}
${area('M620 70C700 56 800 60 832 104C850 150 842 190 812 214C740 226 650 220 616 190C596 150 596 100 620 70z','pWood')}${tag(724,146,'woods',70,21)}
<path d="M640 742C700 704 820 712 850 736C850 760 830 772 780 774C720 778 650 776 640 742z" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/>${words(742,756,'lake',19)}
${path(['M46 420H300','M400 320V110','M500 420C600 420 640 372 742 330','M400 520C400 620 480 660 742 664'],24)}
<circle cx="400" cy="420" r="100" fill="none" stroke="#222" stroke-width="27.4" stroke-dasharray="3 5"/><circle cx="400" cy="420" r="100" fill="none" stroke="#fff" stroke-width="24"/><path d="M290 420h14M400 334v-22M486 420h22M400 506v22" stroke="#fff" stroke-width="22"/>
<circle cx="400" cy="420" r="68" fill="#d6d6d6" stroke="#777" stroke-width="1.7"/>${words(400,427,'pond',20)}
${shape('M300 52H500V106H300z','#f1f1f1')}${line('M340 52v54M380 52v54M420 52v54M460 52v54M300 79h200',1)}${tag(400,86,'glasshouse',100)}
${line('M770 372c20-40 60-40 80 0M790 362c12-20 30-20 42 0',1.4)}${words(812,398,'hill',18)}
${gate(52,420,90)}${words(92,384,'gate',19,'font-weight="700"')}${box(166,350,90,50,'shop')}
${spot(258,346,'A',62,52)+spot(170,494,'B',76,54)+spot(316,206,'C',76,54)+spot(484,206,'D',76,54)+spot(560,340,'E',70,52)+spot(600,474,'F',76,54)+spot(782,316,'G',62,54)+spot(308,600,'H',76,54)+spot(784,664,'I',62,50)}
${compass(112,706)}`,route);
const hospitalPic=route=>mapSvg(900,760,'Plan of the ground floor of a hospital. The main entrance is in the west. A corridor goes east from the entrance hall. Another corridor goes north. There is a garden in the south-east.',`
${line('M40 300V40H860V620H40V370',3)}${line('M220 40V300H520V40M370 40V300M590 40V300H860M590 170H860M40 240H220M220 370V620M220 370H860M380 370V620M540 370V620M700 370V620M700 494H860M40 430H220',1.8)}
<path d="M220 302V368" stroke="#fff" stroke-width="6"/>
<rect x="541" y="371" width="158" height="248" fill="#f7f7f7"/><rect x="541" y="371" width="158" height="248" fill="url(#pGrass)"/>${tag(620,500,'garden',74)}
${door(130,240,0)+door(296,300,0)+door(520,170,90)+door(590,110,-90)+door(590,240,-90)+door(300,370,0)+door(460,370,0)+door(620,370,0)+door(738,370,0)+door(700,556,-90)+door(130,430,0)}
${line('M28 300h24M28 370h24',4)}${shape('M66 254H176V288H66z')}${words(121,277,'reception',17)}${words(136,344,'entrance hall',17)}
${words(130,146,'gift shop',19)}${words(300,500,'X-ray',19)}${words(420,341,'corridor',18)}${shape('M812 306H854V364H812z','#ddd')}${words(833,341,'lift',16)}
${L(295,170,'A')+L(445,170,'B')+L(725,240,'C')+L(725,110,'D')+L(460,500,'E')+L(780,436,'F')+L(130,530,'G')+L(780,562,'H')}
${words(140,668,'main entrance',19,'font-weight="700"')}${arrow(14,335,90)}${line('M60 662C24 650 14 540 14 366',1.3,'stroke-dasharray="4 5"')}${keyDoor(330,690)}${compass(812,692)}`,route);
const festivalMap=route=>mapSvg(900,880,'Map of a music festival in a field. The entrance is in the north. A path goes south to the main stage. Another path crosses it from west to east and then turns south.',`
${shape('M40 40H860V760C700 800 560 776 420 790C280 800 140 776 40 790z','#fff',2)}<path d="M418 40h64" stroke="#fff" stroke-width="8"/>${gate(450,40)}${words(562,28,'entrance',19,'font-weight="700"')}${arrow(450,70,180)}
${path(['M450 98V640','M170 340H764V680'],26)}<path d="M450 322v36" stroke="#fff" stroke-width="24"/>
${area('M66 480H290V736H66z','pGrass')}${[[104,520],[200,520],[104,690],[200,690]].map(([x,y])=>line(`M${x} ${y+22}l16-28 16 28z`,1.4)).join('')}${tag(178,612,'camping field',122)}
${shape('M320 652H580V740H320z','#eee',2.4)}${words(450,703,'main stage',22)}${shape('M62 296H168V384H62z','#eee',2)}${words(115,336,'small',18)+words(115,358,'stage',18)}${box(566,268,116,54,'first aid')}
${tent(350,176,'A')+tent(550,176,'B')+tent(300,258,'C')+tent(300,430,'D')+tent(566,430,'E')+spot(824,340,'F',56,62)+tent(674,570,'G')+spot(826,570,'H',52,60)+tent(364,560,'I')}
${compass(812,824)}`,route);
const islandMap=route=>mapSvg(900,860,'Map of an island. The village and the ferry are in the south-east. A path goes all the way round the coast. Another path crosses the island from west to east, north of a hill. The lighthouse is in the north.',`
<rect x="-5" y="-5" width="910" height="870" fill="#d6d6d6"/><path d="M700 740C620 800 500 790 400 786C260 790 130 740 90 640C40 560 36 460 44 360C50 220 130 100 260 76C360 54 420 40 500 44C640 40 780 110 830 230C880 340 880 460 850 560C836 640 780 690 700 740z" fill="#fff" stroke="#222" stroke-width="2.2"/>
${words(80,60,'sea',24,'font-style="italic"')}
${path(['M690 640C570 690 400 690 290 640C180 590 156 480 166 370C186 250 290 170 470 160C640 160 740 260 750 400C754 500 740 580 690 640z','M166 370C300 330 560 330 746 372'],22)}<path d="M160 380l14-14M738 360l16 22M680 642l22-10" stroke="#fff" stroke-width="18"/>
${line('M330 520c30-90 190-90 230 0M366 500c24-56 130-56 158 0M402 482c16-28 70-28 88 0',1.5)}${words(446,552,'hill',21)}
${shape('M452 118l5-46h26l5 46z','#fff',2)}${line('M455 96h31M452 72h36l-8-14h-20z',1.6)}${words(556,102,'lighthouse',18)}
${[[770,560],[806,540],[782,604]].map(([x,y])=>shape(`M${x-13} ${y}v-14l13-11 13 11v14z`)).join('')}${tag(690,596,'village',68,19)}${shape('M716 716l16 14 84 74-14 16-96-84z','#fff')}${words(690,812,'ferry',19,'font-weight="700"')}
<path d="M58 500C40 540 60 610 92 640C120 640 124 600 108 560C96 520 84 500 58 500z" fill="#fbfbfb"/><path d="M58 500C40 540 60 610 92 640C120 640 124 600 108 560C96 520 84 500 58 500z" fill="url(#pSand)" stroke="#999"/>${tag(112,672,'beach',62)}${sand}
${spot(566,598,'A',56,46)+spot(480,734,'B',56,46)+spot(238,704,'C',56,46)+spot(96,370,'D',60,46)+spot(242,500,'E',56,46)+spot(252,138,'F',56,46)+spot(590,254,'G',56,46)+spot(816,430,'H',54,46)+spot(446,290,'I',56,44)}
${compass(836,68)}`,route);
const villageMap=route=>mapSvg(900,860,'Map of a history village. The entrance is in the south-west. The street goes north, turns east over a stream, turns north past the village green, and then turns west over the stream again.',`
${river(['M440 -10C426 90 454 180 440 260C424 360 456 460 440 560C430 660 452 760 440 870'],36)}${side(441,380,'stream',18)}
${street(['M100 790V600H780V200H310'],34)}<path d="M440 180v40M440 580v40" stroke="#bdbdbd" stroke-width="34"/>${turn(440,200,90,bridge(440,200,38,46))+turn(440,600,90,bridge(440,600,38,46))}
${area('M510 320H650V480H510z','pGrass')}${tag(580,394,'village',66)+tag(580,418,'green',60)}
${box(660,122,120,64,'church')}${line('M660 90v-26M650 72h20',2)}${area('M165 285H335V395H165z','pWood')}${tag(250,346,'orchard',74)}
${gate(100,770)}${words(172,838,'entrance',19,'font-weight="700"')}${arrow(100,828)}
${spot(190,712,'A',76,56)+spot(300,532,'B',80,56)+spot(330,670,'C',80,56)+spot(560,532,'D',80,56)+spot(560,670,'E',80,56)+spot(850,400,'F',62,80)+spot(720,392,'G',50,70)+spot(660,272,'H',80,50)+spot(260,200,'I',72,64)}
${compass(818,774)}`,route);
Object.assign(maps,{quarter:quarterMap,garden:gardenMap,hospital:hospitalPic,festival:festivalMap,island:islandMap,village:villageMap});
}
