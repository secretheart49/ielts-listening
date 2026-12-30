{
// Pictures of things: the coffee machine, the house, the termite mound, and the small pictures to choose from.
const thin='#777',ptr=l=>l.map(d=>line(d,1.4)).join('');
const coffeePic=r=>mapSvg(900,740,'A coffee machine seen from the front.',`
${shape('M280 200H640V560H280z','#f4f4f4',2.6)}${shape('M262 560H658V578H262z','#ddd',2)}
${shape('M310 96H430L418 200H322z','#fff',2)}${shape('M304 82H436V96H304z','#ddd',1.8)}
${line('M460 200V184H630V200M460 192H630',2)}${line('M480 184v-7M510 184v-7M540 184v-7M570 184v-7M600 184v-7',1.6)}
${shape('M640 250H718V470H640z','#fff',2)}${line('M640 282H718',1.6,'stroke-dasharray="7 5"')}
${shape('M340 224H580V272H340z','#ddd',1.6)}<circle cx="375" cy="248" r="10" fill="#fff" stroke="#222"/><circle cx="415" cy="248" r="10" fill="#fff" stroke="#222"/><circle cx="455" cy="248" r="10" fill="#fff" stroke="#222"/>${shape('M490 236H562V260H490z','#fff',1.3)}
${shape('M430 300H510V322H430z','#bbb',1.8)}${line('M456 322V346M484 322V346',5)}
${shape('M430 388H510L500 446H440z','#fff',2)}${line('M508 398c26 0 24 34-4 34',2)}
${shape('M340 452H600V466H340z','#bbb',1.5)}${line('M370 452v14M400 452v14M430 452v14M460 452v14M490 452v14M520 452v14M550 452v14M580 452v14',1)}
${shape('M340 482H600V546H340z','#fff',2)}${line('M430 514H510',6)}
${line('M282 300H262C250 300 252 320 252 340V446',9)}<path d="M282 300H262C250 300 252 320 252 340V444" fill="none" stroke="#fff" stroke-width="5"/>
<circle cx="306" cy="520" r="14" fill="#fff" stroke="#222" stroke-width="2"/>
${r?'':ptr(['M228 115L316 130','M662 115L590 178','M738 330L718 330','M168 355L246 355','M470 625V546','M168 520H290'])}`,r);
const heatPic=r=>mapSvg(900,740,'A house and its garden, cut open from the side.',`
<path d="M0 430H900V740H0z" fill="#ececec"/><path d="M0 430H430M800 430H900" stroke="#222" stroke-width="2.4"/>
${line('M10 430l5-12 4 12M40 430l5-12 4 12M190 430l5-12 4 12M230 430l5-12 4 12M300 430l5-12 4 12M345 430l5-12 4 12M840 430l5-12 4 12M870 430l5-12 4 12',1.2)}
${shape('M108 430V330H124V430z','#ddd',1.6)}<path d="M116 340c-60 8-78-46-44-66c-8-48 62-66 82-30c44-6 54 52 18 68c-6 24-34 32-56 28z" fill="#f7f7f7" stroke="#222" stroke-width="1.6"/>
${shape('M430 190H800V430H430z','#fff',3)}${shape('M400 196L615 60L830 196z','#ddd',2.6)}${line('M430 310H800',2.6)}${shape('M430 430H800V460H430z','#fff',2)}
${shape('M742 214H786V262H742z','#fff',1.6)}${line('M764 214V262M742 238H786',1.2)}
${shape('M740 372c0-14 54-14 54 0v44h-54z','#ddd',1.6)}${line('M740 396H794M746 416v12M788 416v12',1.6)}
${shape('M450 334H530V424H450z','#ddd',2.2)}${line('M462 352H518M462 364H518M462 376H518',1.6)}<circle cx="490" cy="402" r="9" fill="#fff" stroke="#222"/>
${shape('M460 222c0-14 60-14 60 0v72c0 14-60 14-60 0z','#fff',2.2)}${line('M460 222c0 12 60 12 60 0',1.4)}
${line('M490 334V306',5)}
${line('M530 416H548V446H790V452H560',4)}${line('M580 446v6M610 446v6M640 446v6M670 446v6M700 446v6M730 446v6M760 446v6',2)}
${line('M470 424V545H60V575H400V605H60V560',4)}
${shape('M416 328H430V352H416z','#fff',2)}
${r?'':ptr(['M220 634V607','M560 375H530','M550 250H520','M700 508V454','M350 332L416 338'])}`,r);
const moundPic=r=>{const room=(x,y,a=30,b=19)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fff" stroke="#222" stroke-width="1.6"/>${line(`M${x-a*.5} ${y+b*.45}c${a*.2} -${b*.9} ${a*.3} -${b*.9} ${a*.5} 0c${a*.2} -${b*.9} ${a*.3} -${b*.9} ${a*.5} 0`,1.1)}`;
return mapSvg(900,740,'A tall pile of earth, cut in half, so that you can see the inside.',`
<path d="M0 480H900V740H0z" fill="#f1f1f1"/>${line('M0 480H190M712 480H900',2.4)}
${shape('M180 480C230 400 250 330 300 230C340 150 380 70 450 60C520 70 556 150 598 230C650 330 668 400 720 480C700 560 600 600 450 600C300 600 200 560 180 480z','#cfcfcf',2.6)}
${shape('M250 480C290 400 306 330 350 240C380 170 410 110 450 104C490 110 520 170 548 240C594 330 610 400 650 480C630 540 560 562 450 562C340 562 270 540 250 480z','#ececec',1.6)}
${shape('M425 340V170C425 120 475 120 475 170V340z','#fff',1.8)}
${room(410,374)+room(478,372)+room(372,414)+room(444,414,34,20)+room(516,412)+room(410,454)+room(480,454)}
<ellipse cx="582" cy="492" rx="44" ry="25" fill="#fff" stroke="#222" stroke-width="7"/>${line('M560 494c10-12 40-12 46 0c-8 10-38 10-46 0zM556 490l-7-5M556 497l-7 4',1.6)}
${[380,450,515].map((x,i)=>`<path d="M${x} 556c-10 50 12 90 0 ${[178,184,178][i]}" fill="none" stroke="#222" stroke-width="13"/><path d="M${x} 552c-10 54 12 94 0 188" fill="none" stroke="#fff" stroke-width="9"/>`).join('')}
${r?'':ptr(['M660 115L475 180','M180 255L286 306','M180 435L344 416','M720 500H630','M620 662L522 646'])}`,r)};
const P=(b)=>`<svg viewBox="0 0 200 160" aria-hidden="true" stroke="#222" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"><rect width="200" height="160" fill="#fff" stroke="none"/>${b}</svg>`;
const nest=x=>`<path d="M52 50L100 18L148 50V146H52z" fill="#e6e6e6"/><path d="M42 54L100 14L158 54" stroke-width="6"/>${x}`;
const rot=(n,x,y,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const PICS={
box1:nest('<circle cx="100" cy="78" r="12" fill="#222"/>'),
box2:nest('<path d="M62 62H138V104H62z" fill="#444"/><path d="M62 104H138V138H62z" fill="#fff"/>'),
box3:nest('<circle cx="82" cy="78" r="12" fill="#222"/><circle cx="118" cy="78" r="12" fill="#222"/>'),
leaf1:`<path d="M100 104V152" stroke-width="4"/>${[-104,-54,0,54,104].map(a=>`<g transform="translate(100 104) rotate(${a})"><path d="M0 0C-7 -26 -22 -56 -10 -80Q0 -94 10 -80C22 -56 7 -26 0 0z" fill="#e6e6e6"/><path d="M0 0V-78" stroke-width="1.3"/></g>`).join('')}`,
leaf2:'<path d="M100 146V156" stroke-width="4"/><path d="M100 148C80 104 84 50 100 8C116 50 120 104 100 148z" fill="#e6e6e6"/><path d="M100 148V16" stroke-width="1.4"/>',
leaf3:'<path d="M100 138V156" stroke-width="4"/><path d="M100 140C84 140 78 126 86 118C62 122 54 102 72 92C48 88 50 64 74 66C58 50 72 34 86 42C84 18 116 18 114 42C128 34 142 50 126 66C150 64 152 88 128 92C146 102 138 122 114 118C122 126 116 140 100 140z" fill="#e6e6e6"/><path d="M100 138V34M100 112L82 104M100 112L118 104M100 84L78 78M100 84L122 78" stroke-width="1.3"/>',
foot1:'<path d="M92 26C66 50 62 104 78 132C94 134 96 90 92 26zM108 26C134 50 138 104 122 132C106 134 104 90 108 26z" fill="#555"/>',
foot2:'<path d="M100 84C82 84 70 112 80 124C90 132 110 132 120 124C130 112 118 84 100 84z" fill="#555"/><g fill="#555"><ellipse cx="66" cy="80" rx="10" ry="15" transform="rotate(-18 66 80)"/><ellipse cx="86" cy="52" rx="10" ry="16"/><ellipse cx="114" cy="52" rx="10" ry="16"/><ellipse cx="134" cy="80" rx="10" ry="15" transform="rotate(18 134 80)"/></g>',
foot3:'<path d="M54 100C54 84 146 84 146 100C150 130 130 142 100 142C70 142 50 130 54 100z" fill="#555"/><g fill="#555"><ellipse cx="54" cy="72" rx="9" ry="12"/><ellipse cx="77" cy="66" rx="9" ry="12"/><ellipse cx="100" cy="64" rx="9" ry="12"/><ellipse cx="123" cy="66" rx="9" ry="12"/><ellipse cx="146" cy="72" rx="9" ry="12"/></g><path d="M50 50L46 22M75 44L73 16M100 42V12M125 44L127 16M150 50L154 22" stroke-width="4"/>',
tab1:'<path d="M20 12H180V148H122M78 148H20V12" stroke-width="3"/><g fill="#ddd"><path d="M44 30H92V46H44zM108 30H156V46H108zM44 66H92V82H44zM108 66H156V82H108zM44 102H92V118H44zM108 102H156V118H108z"/></g><text x="100" y="153" font-size="14" text-anchor="middle" fill="#222" stroke="none" font-family="Arial">door</text>',
tab2:'<path d="M20 12H180V148H122M78 148H20V12" stroke-width="3"/><g fill="#ddd"><path d="M52 28H100V44H52zM100 28H148V44H100zM40 48H56V84H40zM40 84H56V120H40zM144 48H160V84H144zM144 84H160V120H144z"/></g><text x="100" y="153" font-size="14" text-anchor="middle" fill="#222" stroke="none" font-family="Arial">door</text>',
tab3:`<path d="M20 12H180V148H122M78 148H20V12" stroke-width="3"/><g fill="#ddd">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M-15 -52H15V-39H-15z" transform="translate(100 78) rotate(${a})"/>`).join('')}</g><text x="100" y="153" font-size="14" text-anchor="middle" fill="#222" stroke="none" font-family="Arial">door</text>`,
sky1:`${[0,45,270,315,225].map(a=>`<path d="M0 -36V-50" transform="translate(74 60) rotate(${a})" stroke-width="4"/>`).join('')}<circle cx="74" cy="60" r="27" fill="#fff"/><path d="M62 126C34 126 36 92 62 94C64 66 106 62 112 86C126 74 148 82 146 98C170 98 168 126 146 126z" fill="#d6d6d6"/>`,
sky2:'<path d="M62 92C34 92 36 58 62 60C64 32 106 28 112 52C126 40 148 48 146 64C170 64 168 92 146 92z" fill="#bbb"/><path d="M66 106l-8 20M92 106l-8 20M118 106l-8 20M144 106l-8 20M80 130l-6 16M106 130l-6 16M132 130l-6 16" stroke-width="3.4"/>',
sky3:`${[0,45,90,135,180,225,270,315].map(a=>`<path d="M0 -44V-62" transform="translate(100 80) rotate(${a})" stroke-width="5"/>`).join('')}<circle cx="100" cy="80" r="34" fill="#fff"/>`};
for(const k in PICS){const b=PICS[k];maps[k]=()=>P(b)}
maps.nature=()=>`<svg viewBox="0 0 900 740" aria-hidden="true"><rect width="900" height="740" fill="#fff"/>${['leaf1','foot3','box1','sky1'].map((k,i)=>P(PICS[k]).replace('<svg ',`<svg x="${40+i%2*420}" y="${20+(i>>1)*355}" width="400" height="345" `)).join('')}</svg>`;
Object.assign(maps,{coffee:coffeePic,heat:heatPic,mound:moundPic,filter:()=>filterPic().replace('preserveAspectRatio="none"','')});
}
