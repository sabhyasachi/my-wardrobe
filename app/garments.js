/* Drawings used when a cloth has no photo yet. */
const [GARMENT_DEFS, drawing] = (() => {
const GARMENT_DEFS=`<svg width="0" height="0" style="position:absolute"><defs>
<filter id="cloth" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".022 .008" numOctaves="2" seed="7" result="n"/>
<feDiffuseLighting in="n" surfaceScale="4.5" diffuseConstant="1.22" lighting-color="#fff" result="l"><feDistantLight azimuth="215" elevation="56"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1" k3=".05" k4="-.03" result="a"/>
<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="w"/><feColorMatrix in="w" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .16 0 0 0 -.04" result="w2"/>
<feMerge result="m"><feMergeNode in="a"/><feMergeNode in="w2"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>
<filter id="hide" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b"/><feDiffuseLighting in="b" surfaceScale="9" diffuseConstant="1.25" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.02" k3=".04"/><feComposite in2="SourceAlpha" operator="in"/></filter>
<linearGradient id="side"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".22" stop-color="#fff" stop-opacity=".07"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>
<pattern id="check" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 4.5H18M4.5 0V18" stroke="#fff" stroke-opacity=".4" stroke-width="6"/><path d="M0 13H18M13 0V18" stroke="#1c2c4a" stroke-opacity=".5" stroke-width="1.6"/></pattern>
<pattern id="stripe" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M3 0V7" stroke="#4f7fae" stroke-width="1.5"/></pattern>
<pattern id="twill" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V3" stroke="#fff" stroke-opacity=".2" stroke-width="1.3"/></pattern>
<pattern id="rib" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M1 0V4" stroke="#000" stroke-opacity=".2" stroke-width="1.3"/></pattern>
</defs></svg>`;
const P={
shirt:'M75 27L57 35C46 40 41 47 38 58L13 149Q23 156 35 157L57 95Q58 150 55 195Q100 207 145 195Q142 150 143 95L165 157Q177 156 187 149L162 58C159 47 154 40 143 35L125 27Q100 42 75 27Z',
tee:'M73 29L50 38Q43 42 39 49L16 87Q28 99 43 104L57 86Q58 150 55 195Q100 202 145 195Q142 150 143 86L157 104Q172 99 184 87L161 49Q157 42 150 38L127 29Q100 56 73 29Z',
kurta:'M80 15L62 23C52 27 47 33 45 44L25 128Q34 134 45 134L62 82Q60 150 49 211Q74 216 99 214Q126 216 151 211Q140 150 138 82L155 134Q166 134 175 128L155 44C153 33 148 27 138 23L120 15Q100 26 80 15Z',
pants:'M61 12H139Q142 60 146 110L150 208Q132 213 113 208L103 84H97L87 208Q68 213 50 208L54 110Q58 60 61 12Z',
jacket:'M73 26L55 34C44 39 38 47 35 60L15 158Q25 166 39 165L56 100L55 178Q100 184 145 178L144 100L161 165Q175 166 185 158L165 60C162 47 156 39 145 34L127 26Q100 40 73 26Z',
shorts:'M55 40H145Q149 80 156 150Q134 158 108 152L102 104H98L92 152Q66 158 44 150Q51 80 55 40Z',
vest:'M76 26L60 34Q56 60 60 88L56 190Q78 200 100 196Q122 200 144 190L140 88Q144 60 140 34L124 26Q100 40 76 26Z'};
const arm='<path d="M57 35Q66 62 57 97M143 35Q134 62 143 97" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.3"/>';
const S=(d,w=1.2,o=.3,c='#000',x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" ${x}/>`;
function G(k,c,pat,o={}){
 if(k=='watch')return `<svg class="g" viewBox="0 0 200 220"><g filter="url(#hide)"><path d="M78 8H122L126 74H74Z M74 146H126L122 212H78Z" fill="${c}"/><circle cx="100" cy="110" r="46" fill="#c3c8ca"/></g><circle cx="100" cy="110" r="37" fill="#f8f8f4"/>${Array.from({length:12},(_,i)=>`<path d="M100 77V83" stroke="#333" stroke-width="2" transform="rotate(${i*30} 100 110)"/>`).join('')}<path d="M100 110L84 96M100 110L120 92" stroke="#222" stroke-width="3" stroke-linecap="round"/></svg>`;
 if(k=='belt')return `<svg class="g" viewBox="0 0 200 220"><g filter="url(#hide)"><path d="M100 40a70 70 0 1 0 1 0ZM100 62a48 48 0 1 1 -1 0Z" fill="${c}" fill-rule="evenodd"/><path d="M96 160H190V186H96Z" fill="${c}"/><path d="M72 154H106V192H72ZM80 162V184H98V162Z" fill="#c9ccce" fill-rule="evenodd"/></g>${[130,146,162].map(x=>`<circle cx="${x}" cy="173" r="2.500" fill="#0009"/>`).join('')}</svg>`;
 if(k=='other')return `<svg class="g" viewBox="0 0 200 220"><g filter="url(#hide)"><path d="M46 82H154L166 190H34Z" fill="${c}"/></g><path d="M72 96V66a28 28 0 0 1 56 0V96" fill="none" stroke="${c}" stroke-width="8"/></svg>`;
 let s='',base=p=>`<path d="${P[p]}" fill="${c}"/>${pat?`<path d="${P[p]}" fill="url(#${pat})"/>`:''}<path d="${P[p]}" fill="url(#side)"/>`;
 const btn=(a,b,n,col=o.b||'#f4f1e8')=>Array.from({length:n},(_,i)=>`<circle cx="100" cy="${a+(b-a)*i/(n-1)}" r="2.3" fill="${col}" stroke="#0006" stroke-width=".7"/>`).join('');
 if(k=='shirt')s=`<path d="M75 27Q100 15 125 27L100 47Z" fill="${c}"/><path d="M75 27Q100 15 125 27L100 47Z" fill="#000" opacity=".32"/>`+base('shirt')+arm+S('M94 47V201M106 47V201',1,.22)+btn(62,184,6)+S('M113 84H134V104L123.500 110L113 104Z',1.1,.3)+S('M17 137L40 144M183 137L160 144',1.2,.3)
  +`<path d="M75 25L100 46L86 63L68 33Z M125 25L100 46L114 63L132 33Z" fill="${c}" stroke="#000" stroke-opacity=".32"/>`;
 if(k=='polo')s=`<path d="M75 27Q100 15 125 27L100 47Z" fill="${c}"/><path d="M75 27Q100 15 125 27L100 47Z" fill="#000" opacity=".35"/>`+base('tee')+arm+S('M94 46V90H106V46',1.1,.35)+btn(60,82,2)+S('M56 189Q100 196 144 189M20 82L46 99M180 82L154 99',1.2,.35)+`<path d="M74 26L100 47L88 62L67 36Z M126 26L100 47L112 62L133 36Z" fill="${c}" stroke="#000" stroke-opacity=".35"/>`;
 if(k=='shorts')s=base('shorts')+S('M54 53Q100 57 146 53M100 55V104M72 54Q68 74 51 82M128 54Q132 74 149 82M46 143Q68 150 92 145M108 145Q132 150 154 143',1.3,.32);
 if(k=='vest')s=`<path d="M76 26Q100 12 124 26L100 40Z" fill="#0008"/>`+base('vest')+S('M100 38V196M66 142H88M112 142H134M112 84H132',1.3,.35)+S('M77 24Q90 36 100 38Q110 36 123 24',7,1,c)+btn(52,180,6,'#e6c375');
 if(k=='blazer')s=`<path d="M75 27Q100 15 125 27L103 110H97Z" fill="#f1f0ea"/>`+`<path d="M75 27L57 35C46 40 41 47 38 58L13 149Q23 156 35 157L57 95Q58 150 53 192Q78 200 99 190L100 118Z M125 27L143 35C154 40 159 47 162 58L187 149Q177 156 165 157L143 95Q142 150 147 192Q122 200 101 190L100 118Z" fill="${c}"/>`+`<path d="${P.shirt}" fill="url(#side)" opacity=".6"/>`+arm+S('M100 118L99 190M66 150H88M112 150H134M114 88H132',1.3,.4)+`<path d="M75 25L100 118L76 74L82 66L68 58Z M125 25L100 118L124 74L118 66L132 58Z" fill="${c}" stroke="#000" stroke-opacity=".45"/>`+btn(126,146,2,'#0009');
 if(k=='jeans'){k='pants';o={s:'#d79a52'};pat='twill';}
 if(k=='tee'||k=='knit'){const p=k=='knit'?'shirt':'tee';s=`<ellipse cx="100" cy="29" rx="27" ry="9" fill="${c}"/><ellipse cx="100" cy="29" rx="27" ry="9" fill="#000" opacity=".38"/>`+base(p)+arm
  +(p=='tee'?S('M73 29Q100 56 127 29',6,1,c)+S('M71 33Q100 63 129 33',1,.35)+S('M56 189Q100 196 144 189M20 82L46 99M180 82L154 99',1,.28)
  :S('M75 27Q100 44 125 27',8,1,c)+S('M71 31Q100 53 129 31',1,.4)+`<path d="M55 182Q100 194 145 182V196Q100 207 55 196Z M18 134L41 142L35 157Q23 156 13 149Z M182 134L159 142L165 157Q177 156 187 149Z" fill="url(#rib)"/>`+S('M56 182Q100 194 144 182',1,.3));}
 if(k=='kurta')s=`<path d="M80 15Q100 6 120 15L100 32Z" fill="#000" opacity=".5"/>`+base('kurta')+S('M62 23Q69 50 62 84M138 23Q131 50 138 84',1.3,.28)+S('M80 14Q92 26 100 30Q108 26 120 14',7,1,c)+S('M77 19Q92 31 97 33M123 19Q108 31 103 33',1,.4)+S('M93 32V98H107V32',1.2,.38)+S('M95 34V96M105 34V96',1,.75,'#e6c375','stroke-dasharray="2 2"')+btn(44,88,4,'#e6c375')+S('M54 172L50 211M146 172L150 211',1.3,.3)+S('M50 205Q100 212 150 205',1,.25);
 if(k=='pants'){const t=o.s||'#000',a=o.s?.85:.3,dd=o.s?'stroke-dasharray="3 1.6"':'';s=base('pants')+S('M60 25Q100 29 140 25',1.4,a,t,dd)+S('M100 27V84M100 27Q113 50 101 66',1.2,a,t,dd)+S('M75 27Q72 44 58 50M125 27Q128 44 142 50',1.3,a,t,dd)+S('M97 86L86 206M103 86L114 206',1.1,.22)+(o.s?S('M51 201Q68 206 87 201M113 201Q132 206 149 201',1.2,a,t,dd):S('M76 55L69 207M124 55L131 207',1.1,.2))+`<path d="M69 11h5v17h-5zM126 11h5v17h-5zM97.500 11h5v17h-5z" fill="${c}" stroke="#000" stroke-opacity=".3"/><circle cx="100" cy="20" r="2.600" fill="${o.s?'#c98f4a':'#0007'}"/>`;}
 if(k=='jacket'){const t='#d79a52',d='stroke-dasharray="3 1.6"';s=`<path d="M73 26Q100 13 127 26L100 48Z" fill="#26374d"/>`+base('jacket')+S('M55 34Q66 64 56 102M145 34Q134 64 144 102',1.3,.9,t,d)+S('M94 48V180M106 48V180',1.1,.9,t,d)+S('M60 70H94M106 70H140',1.2,.9,t,d)+S('M66 74H88V96L77 103L66 96ZM112 74H134V96L123 103L112 96Z',1.2,.9,t,d)+S('M72 104L80 166M128 104L120 166',1.1,.8,t,d)+S('M55 167Q100 173 145 167M18 146L43 153M182 146L157 153',1.3,.9,t,d)+btn(60,174,6,'#c98f4a')+`<path d="M73 24L100 47L84 64L64 32Z M127 24L100 47L116 64L136 32Z" fill="${c}" stroke="${t}" stroke-width="1.1"/>`;}
 if(k=='shoe'||k=='snk'){const L=k=='snk';const one=`<path d="M58 22C82 20 94 48 92 82C91 108 86 140 85 170C84 204 40 204 39 170C38 140 28 112 29 82C30 48 38 24 58 22Z" fill="${L?'#fbfaf6':'#2a1a12'}" stroke="#0003"/><path d="M59 27C79 26 88 52 86 82C85 108 80 140 79 169C78 197 46 197 45 169C44 140 34 112 35 82C36 52 42 28 59 27Z" fill="${c}"/><ellipse cx="62" cy="158" rx="13" ry="30" fill="#1c1410"/><ellipse cx="62" cy="163" rx="9" ry="23" fill="${L?'#c9c4b8':'#8a6242'}"/>`+(L?S('M46 78H77M46 90H77M47 102H77M48 114H76',4,1,'#fff')+S('M46 80H77M46 92H77M47 104H77M48 116H76',.9,.35)+S('M37 62Q60 46 85 62',1.4,.3):S('M36 74Q60 62 86 74',1.6,.45)+S('M47 90H77M48 101H76M49 112H75',2.4,.9,'#2a1a12')+S('M42 118Q38 100 46 82M80 118Q86 100 79 82',1.3,.4));
  return `<svg class="g" viewBox="0 0 200 220"><g filter="url(#hide)">${one}<g transform="translate(200 0) scale(-1 1)">${one}</g></g></svg>`;}
 return `<svg class="g" viewBox="0 0 200 220"><g filter="url(#cloth)">${s}</g></svg>`;
}
const drawing=(cat,color,custom)=>{const c=W.CATS[cat]||custom||{},k=W.COLORS[color];return G(c.art||'other',k?k.hex:'#aab3ae')};
return [GARMENT_DEFS, drawing];
})();
