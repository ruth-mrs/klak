import { $t, lengua } from './idioma.js';

export const SYSTEMS = [
  { id: 'nes',  name: 'NES',              tag: 'NES',  hue: '#d6403a', shell: '#7d7c7a', box: 'carton',  boxSize: [127, 178, 22] },
  { id: 'snes', name: 'Super Nintendo',   tag: 'SNES', hue: '#6a5bd0', shell: '#bab9b8', box: 'carton',  boxSize: [178, 127, 26] },
  { id: 'n64',  name: 'Nintendo 64',      tag: 'N64', hue: '#1f9d5b', shell: '#8b8c8e', box: 'carton',  boxSize: [178, 127, 26] },
  { id: 'gc',   name: 'GameCube',         tag: 'GC',    hue: '#5a4fa8', shell: '#d9dade', box: 'estuche', boxSize: [135, 190, 14], plastic: '#1b1b20', disc: true },
  { id: 'wii',  name: 'Wii',              tag: 'Wii',   hue: '#3aa7cf', shell: '#d9dade', box: 'estuche', boxSize: [135, 190, 14], plastic: '#eef0f3', disc: true },
  { id: 'wiiu', name: 'Wii U',             tag: 'Wii U', hue: '#009ac7', shell: '#d9dade', box: 'estuche', boxSize: [135, 190, 14], plastic: '#1c9fd0', disc: true },
  { id: 'switch', name: 'Nintendo Switch', tag: 'Switch', hue: '#e60012', shell: '#1d1d20', box: 'estuche', boxSize: [105, 170, 11], plastic: '#e9edf0' },
  { id: 'switch2', name: 'Nintendo Switch 2', tag: 'Switch 2', hue: '#c2202c', shell: '#c9252f', box: 'estuche', boxSize: [105, 170, 11], plastic: '#d9303a' },
  { id: 'gb',   name: 'Game Boy',         tag: 'GB',    hue: '#8a9a1f', shell: '#a59fa4', box: 'carton',  boxSize: [125, 125, 21] },
  { id: 'gbc',  name: 'Game Boy Color',   tag: 'GBC',    hue: '#7a3fc0', shell: '#c3cbc9', box: 'carton',  boxSize: [125, 125, 21], finish: 'translucido' },
  { id: 'gba',  name: 'Game Boy Advance', tag: 'GBA',    hue: '#4a55c8', shell: '#3d3d3e', box: 'carton',  boxSize: [125, 125, 21] },
  { id: 'vb',   name: 'Virtual Boy',      tag: 'VB',    hue: '#c8142a', shell: '#a9aaad', box: 'carton',  boxSize: [148, 132, 28] },
  { id: 'nds',  name: 'Nintendo DS',      tag: 'DS',    hue: '#5b6472', shell: '#3a3b40', box: 'estuche', boxSize: [135, 125, 15], plastic: '#1f2023' },
  { id: '3ds',  name: 'Nintendo 3DS',     tag: '3DS',    hue: '#d02f3d', shell: '#d9d9d8', box: 'estuche', boxSize: [135, 125, 14], plastic: '#eceef1' },
  { id: 'sms',  name: 'Master System',    tag: 'SMS',   hue: '#c8432a', shell: '#1b1b1d', box: 'estuche', boxSize: [128, 181, 25], plastic: '#17171a' },
  { id: 'gg',   name: 'Game Gear',        tag: 'GG',    hue: '#2f6fc4', shell: '#1f1f22', box: 'carton',  boxSize: [130, 180, 24] },
  { id: 'md',   name: 'Mega Drive',       tag: 'MD', hue: '#2657b8', shell: '#1b1b1d', box: 'estuche', boxSize: [130, 180, 25], plastic: '#17171a' },
  { id: 'mcd',  name: 'Mega-CD',          tag: 'MCD',   hue: '#1d4a86', shell: '#d9dade', box: 'estuche', boxSize: [128, 181, 25], plastic: '#17171a', disc: true, cajas: [['jewel', [142, 125, 11]], ['jewel', [128, 216, 20]]] },
  { id: 'saturn', name: 'Saturn',         tag: 'Saturn', hue: '#3f4756', shell: '#d9dade', box: 'estuche', boxSize: [128, 200, 18], plastic: '#17171a', disc: true },
  { id: 'dc',   name: 'Dreamcast',        tag: 'DC',    hue: '#2f7fd1', shell: '#d9dade', box: 'jewel',   boxSize: [142, 125, 14], disc: true },
  { id: 'psx',  name: 'PlayStation',      tag: 'PS1',     hue: '#40506e', shell: '#d9dade', box: 'jewel',   boxSize: [142, 125, 11], disc: true },
  { id: 'ps2',  name: 'PlayStation 2',    tag: 'PS2',   hue: '#2b46c8', shell: '#d9dade', box: 'estuche', boxSize: [135, 190, 14], plastic: '#16171b', disc: true },
  { id: 'ps3',  name: 'PlayStation 3',    tag: 'PS3',   hue: '#4b5566', shell: '#d9dade', box: 'estuche', boxSize: [135, 171, 14], plastic: '#dfe6ea', disc: true },
  { id: 'ps4',  name: 'PlayStation 4',    tag: 'PS4',   hue: '#1f5fd0', shell: '#d9dade', box: 'estuche', boxSize: [135, 171, 14], plastic: '#1f4fb0', disc: true },
  { id: 'psp',  name: 'PSP',              tag: 'PSP',    hue: '#33383f', shell: '#e9eaec', box: 'estuche', boxSize: [104, 177, 14], plastic: '#dfe6ea', disc: true },
  { id: 'psvita', name: 'PS Vita',        tag: 'Vita',  hue: '#2b50c8', shell: '#17181a', box: 'estuche', boxSize: [105, 135, 13], plastic: '#2f62d8' },
  { id: 'xbox', name: 'Xbox',             tag: 'Xbox',  hue: '#4f9a2a', shell: '#d9dade', box: 'estuche', boxSize: [135, 190, 14], plastic: '#3f9a34', disc: true },
  { id: 'x360', name: 'Xbox 360',         tag: 'X360',  hue: '#7cb52e', shell: '#d9dade', box: 'estuche', boxSize: [135, 190, 14], plastic: '#7cc043', disc: true },
  { id: 'pce',  name: 'PC Engine',        tag: 'PCE',   hue: '#e8622a', shell: '#eceae4', box: 'jewel',   boxSize: [142, 125, 11] },
  { id: 'neogeo', name: 'Neo Geo',        tag: 'AES',   hue: '#b88a2c', shell: '#1a1a1c', box: 'estuche', boxSize: [182, 272, 45], plastic: '#17171a' },
  { id: 'ngpc', name: 'Neo Geo Pocket',   tag: 'NGP',   hue: '#3465c8', shell: '#3a3c42', box: 'carton',  boxSize: [118, 128, 22] },
  { id: 'ws',   name: 'WonderSwan',       tag: 'WS',    hue: '#2a8fa8', shell: '#222328', box: 'carton',  boxSize: [92, 133, 20] },
  { id: 'a2600', name: 'Atari 2600',      tag: '2600',  hue: '#b5542a', shell: '#1c1b1b', box: 'carton',  boxSize: [130, 177, 27] },
  { id: 'lynx', name: 'Atari Lynx',       tag: 'Lynx',  hue: '#e0701c', shell: '#26262a', box: 'carton',  boxSize: [115, 145, 24] },
  { id: 'vsmile', name: 'V.Smile',         tag: 'V.Smile', hue: '#f2811d', shell: '#9184c8', box: 'ondas',   boxSize: [160, 222, 26] },
  { id: 'otro', name: $t('Otras consolas'), tag: $t('Otras'), hue: '#d9552f', shell: '#a9a69f', box: 'carton', boxSize: [130, 170, 22] },
];
const FACTS = { nes: ['Nintendo', 1983], snes: ['Nintendo', 1990], n64: ['Nintendo', 1996], gc: ['Nintendo', 2001], wii: ['Nintendo', 2006], switch: ['Nintendo', 2017], switch2: ['Nintendo', 2025], gb: ['Nintendo', 1989], gbc: ['Nintendo', 1998], gba: ['Nintendo', 2001], nds: ['Nintendo', 2004], '3ds': ['Nintendo', 2011], md: ['Sega', 1988], saturn: ['Sega', 1994], dc: ['Sega', 1998], psx: ['Sony', 1994], ps2: ['Sony', 2000], psp: ['Sony', 2004], wiiu: ['Nintendo', 2012], ps3: ['Sony', 2006], ps4: ['Sony', 2013], psvita: ['Sony', 2011], sms: ['Sega', 1985], gg: ['Sega', 1990], mcd: ['Sega', 1991], pce: ['NEC', 1987], neogeo: ['SNK', 1990], ngpc: ['SNK', 1999], ws: ['Bandai', 1999], a2600: ['Atari', 1977], lynx: ['Atari', 1989], vb: ['Nintendo', 1995], vsmile: ['VTech', 2004], xbox: ['Microsoft', 2001], x360: ['Microsoft', 2005] };
for (const s of SYSTEMS) [s.maker, s.born] = FACTS[s.id] || [];
export const SYS = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));
if (lengua === 'ja') for (const [k, n] of Object.entries({ nes: 'ファミコン', snes: 'スーパーファミコン', gc: 'ゲームキューブ', gb: 'ゲームボーイ', gbc: 'ゲームボーイカラー', gba: 'ゲームボーイアドバンス', vb: 'バーチャルボーイ', nds: 'ニンテンドーDS', '3ds': 'ニンテンドー3DS', sms: 'マスターシステム', gg: 'ゲームギア', md: 'メガドライブ', mcd: 'メガCD', saturn: 'セガサターン', dc: 'ドリームキャスト', pce: 'PCエンジン', neogeo: 'ネオジオ', ngpc: 'ネオジオポケット', ws: 'ワンダースワン' })) if (SYS[k]) SYS[k].name = n;
export const plasticoDe = (g, S) => { const t = [g.box, g.file].find(x => /\(/.test(x || '')) || ''; return g.sys === 'nds' && (!/\((?:[^)]*, ?)?(USA|Canada|Japan|Asia|Korea)/i.test(t) || /Europe|Spain|World/i.test(t)) ? '#dde3e8' : S.plastic; };
export function cajaDe(sys, img) { const S = SYS[sys]; if (!S.cajas || !img) return S; const a = Math.log(img.width / img.height), d = ([, [w, h]]) => Math.abs(Math.log(w / h) - a), [box, boxSize] = [[S.box, S.boxSize], ...S.cajas].sort((p, q) => d(p) - d(q))[0]; return { ...S, box, boxSize }; }

const RA = (core, label) => ({ id: 'ra:' + core, name: 'RetroArch · ' + label });
export const EMULATORS = {
  nes: [RA('mesen', 'Mesen'), RA('fceumm', 'FCEUmm'), RA('nestopia', 'Nestopia UE')],
  snes: [RA('snes9x', 'Snes9x'), RA('bsnes', 'bsnes')],
  n64: [{ id: 'm64fz', name: 'M64Plus FZ' }, RA('mupen64plus_next_gles3', 'Mupen64Plus-Next')],
  gb: [RA('gambatte', 'Gambatte'), RA('sameboy', 'SameBoy')],
  gbc: [RA('gambatte', 'Gambatte'), RA('sameboy', 'SameBoy')],
  gba: [RA('mgba', 'mGBA'), RA('vbam', 'VBA-M')],
  nds: [{ id: 'melonds', name: 'melonDS' }, { id: 'drastic', name: 'DraStic' }, RA('melondsds', 'melonDS DS')],
  '3ds': [{ id: 'azahar', name: 'Azahar' }],
  md: [RA('genesis_plus_gx', 'Genesis Plus GX'), RA('picodrive', 'PicoDrive')],
  psx: [{ id: 'duckstation', name: 'DuckStation' }, RA('mednafen_psx_hw', 'Beetle PSX HW'), RA('swanstation', 'SwanStation')],
  gc: [{ id: 'dolphin', name: 'Dolphin' }],
  psp: [{ id: 'ppsspp', name: 'PPSSPP' }],
  dc: [{ id: 'flycast', name: 'Flycast' }, RA('flycast', 'Flycast'), { id: 'redream', name: 'Redream' }],
  saturn: [RA('mednafen_saturn', 'Beetle Saturn'), { id: 'yabasanshiro', name: 'Yaba Sanshiro 2' }, RA('yabasanshiro', 'YabaSanshiro')],
  ps2: [{ id: 'nethersx2', name: 'NetherSX2' }, { id: 'armsx2', name: 'ARMSX2' }, RA('pcsx2', 'LRPS2')],
  wii: [{ id: 'dolphin', name: 'Dolphin' }],
  wiiu: [{ id: 'cemu', name: 'Cemu' }, RA('cemu', 'Cemu')],
  ps3: [{ id: 'aps3e', name: 'aPS3e' }, { id: 'armsx3', name: 'ARMSX3' }, { id: 'abrir', name: $t('Preguntar al abrir') }],
  ps4: [{ id: 'bachatas4', name: 'BachataS4' }, { id: 'abrir', name: $t('Preguntar al abrir') }],
  psvita: [{ id: 'vita3k', name: 'Vita3K' }, { id: 'emucorev', name: 'EmuCoreV' }],
  switch: [{ id: 'eden', name: 'Eden' }, { id: 'abrir', name: $t('Preguntar al abrir') }],
  switch2: [{ id: 'abrir', name: $t('Preguntar al abrir') }],
  sms: [RA('genesis_plus_gx', 'Genesis Plus GX'), RA('gearsystem', 'Gearsystem'), RA('picodrive', 'PicoDrive')],
  gg: [RA('genesis_plus_gx', 'Genesis Plus GX'), RA('gearsystem', 'Gearsystem')],
  mcd: [RA('genesis_plus_gx', 'Genesis Plus GX'), RA('picodrive', 'PicoDrive')],
  pce: [RA('mednafen_pce', 'Beetle PCE'), RA('mednafen_pce_fast', 'Beetle PCE Fast'), RA('geargrafx', 'Geargrafx')],
  neogeo: [RA('fbneo', 'FinalBurn Neo'), RA('geolith', 'Geolith')],
  ngpc: [RA('mednafen_ngp', 'Beetle NeoPop'), RA('race', 'RACE')],
  ws: [RA('mednafen_wswan', 'Beetle Cygne')],
  a2600: [RA('stella', 'Stella'), RA('stella2014', 'Stella 2014')],
  lynx: [RA('handy', 'Handy'), RA('mednafen_lynx', 'Beetle Lynx')],
  vb: [RA('mednafen_vb', 'Beetle VB')],
  vsmile: [{ id: 'dsmile', name: 'D.Smile' }, { id: 'mame4droid', name: 'MAME4droid' }, { id: 'abrir', name: $t('Preguntar al abrir') }],
  xbox: [{ id: 'x1box', name: 'X1 BOX' }, { id: 'hakux', name: 'hakuX' }, { id: 'abrir', name: $t('Preguntar al abrir') }],
  x360: [{ id: 'ax360e', name: 'aX360e' }, { id: 'xendroid', name: 'XenDroid' }, { id: 'abrir', name: $t('Preguntar al abrir') }],
  otro: [{ id: 'auto', name: $t('Según su carpeta') }, { id: 'abrir', name: $t('Preguntar al abrir') }],
};



const SPECIAL = [
  ['vsmile', /v smile motion|princess and the frog|tiana/, { shell: '#f0601c' }], ['vsmile', /aladdin/, { shell: '#3b2f9e' }], ['vsmile', /\bbob\b|handy manny|meister manny/, { shell: '#8f9294' }], ['vsmile', /kung fu panda/, { shell: '#7a68b4' }],
  ['nes', /^(the )?legend of zelda|zelda ii/, { shell: '#c59a3c', finish: 'metalico' }],
  ['snes', /usa.*maximum carnage|maximum carnage.*usa|doom.*usa/, { shell: '#b3202a' }], ['snes', /killer instinct.*usa/, { shell: '#1d1d20' }],
  ['n64', /majora/, { shell: '#ad7f2a', finish: 'metalico' }], ['n64', /donkey kong 64.*usa/, { shell: '#e3b92c' }], ['n64', /turok 2.*usa/, { shell: '#232427' }],
  ['gb', /pokemon.*\b(red|roja?|rouge|rote|rossa)\b/, { shell: '#c3242c' }], ['gb', /pokemon.*\b(blue|azul|bleue?|blaue|blu)\b/, { shell: '#2b4fae' }], ['gb', /pokemon.*\b(yellow|amarill[ao]|jaune|gelbe|gialla|pikachu)\b/, { shell: '#e8bf2a' }], ['gb', /donkey kong land/, { shell: '#e6bd2e' }],
  ['gbc', /pokemon.*\b(gold|oro|or|goldene)\b/, { shell: '#c9a030', finish: 'purpurina', mould: 'gb' }], ['gbc', /pokemon.*\b(silver|plata|argent|silberne|argento)\b/, { shell: '#b4b8c0', finish: 'purpurina', mould: 'gb' }], ['gbc', /pokemon.*\b(crystal|cristal|cristallo|kristall)\b/, { shell: '#8fcbe0' }],
  ['gba', /pokemon.*\b(ruby|rubi|rubis|rubin|rubino)\b/, { shell: '#c8202f', finish: 'translucido', lf: 'foil' }], ['gba', /pokemon.*\b(sapphire|zafiro|saphir|zaffiro)\b/, { shell: '#1f4fc4', finish: 'translucido', lf: 'foil' }], ['gba', /pokemon.*\b(emerald|esmeralda|emeraude|smaragd|smeraldo)\b/, { shell: '#12a05c', finish: 'translucido', lf: 'foil' }],
  ['gba', /pokemon.*\b(fire ?red|rojo fuego|rouge feu|feuerrote|rosso fuoco)\b/, { shell: '#c9432f', lf: 'foil' }], ['gba', /pokemon.*\b(leaf ?green|verde hoja|vert feuille|blattgr(ue|u)ne|verde foglia)\b/, { shell: '#4f9a3d', lf: 'foil' }],
  ['nds', /pokemon.*\b(black|white|negra|blanca|noire|blanche|schwarze|weisse|nera|bianca|heartgold|soulsilver)\b/, { shell: '#34353b', finish: 'translucido' }],
];
export function special(g) { const n = `${g.file || g.id || ''} ${g.box || ''} ${g.title}`.replace(/^\w+\//, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); return SPECIAL.find(([s, r]) => s === g.sys && r.test(n))?.[2] || {}; }

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ON_DISC = new Set('neogeocd pcenginecd pcfx 3do'.split(' '));
const FOLDERS = Object.fromEntries(`
sega32x 32x sega32xjp | Mega Drive 32X | Sega_-_32X | ra:picodrive
sg1000 | SG-1000 | Sega_-_SG-1000 | ra:genesis_plus_gx
naomi | Naomi | Sega_-_Naomi | ra:flycast
pokemini pokemonmini | Pokémon mini | Nintendo_-_Pokemon_Mini | ra:pokemini
satellaview | Satellaview | Nintendo_-_Satellaview | ra:snes9x
neogeocd neogeocdjp | Neo Geo CD | SNK_-_Neo_Geo_CD | ra:neocd
pcenginecd tgcd turbografxcd | PC Engine CD | NEC_-_PC_Engine_CD_-_TurboGrafx-CD | ra:mednafen_pce
supergrafx | SuperGrafx | NEC_-_PC_Engine_SuperGrafx | ra:mednafen_pce
pcfx | PC-FX | NEC_-_PC-FX | ra:mednafen_pcfx
atarijaguar jaguar | Atari Jaguar | Atari_-_Jaguar | ra:virtualjaguar
atari5200 | Atari 5200 | Atari_-_5200 | ra:a5200
atari7800 | Atari 7800 | Atari_-_7800 | ra:prosystem
3do | 3DO | The_3DO_Company_-_3DO | ra:opera
vectrex | Vectrex | GCE_-_Vectrex | ra:vecx
colecovision | ColecoVision | Coleco_-_ColecoVision | ra:bluemsx
intellivision | Intellivision | Mattel_-_Intellivision | ra:freeintv
supervision | Supervision | Watara_-_Supervision | ra:potator
msx msx1 msx2 | MSX | Microsoft_-_MSX | ra:bluemsx
c64 | Commodore 64 | Commodore_-_64 | ra:vice_x64sc
amiga | Amiga | Commodore_-_Amiga | ra:puae
zxspectrum spectrum | ZX Spectrum | Sinclair_-_ZX_Spectrum | ra:fuse
amstradcpc cpc | Amstrad CPC | Amstrad_-_CPC | ra:cap32
x68000 | X68000 | Sharp_-_X68000 | ra:px68k
dos pc | MS-DOS | DOS | ra:dosbox_pure
scummvm | ScummVM | ScummVM | ra:scummvm
arcade mame | Arcade | MAME | ra:mamearcade
fbneo fba | Arcade | FBNeo_-_Arcade_Games | ra:fbneo
homebrew | Homebrew | |`.trim().split('\n').flatMap(l => { const [k, name, repo, emu] = l.split('|').map(x => x.trim()); const key = k.split(' ')[0]; return k.split(' ').map(x => [x, { key, name, repo, emu, disc: ON_DISC.has(key) }]); }));
export const folderOf = g => (g.sys === 'otro' && FOLDERS[(g.folder || '').toLowerCase().replace(/[^a-z0-9]/g, '')]) || null;
export const sysName = g => g.sys !== 'otro' ? SYS[g.sys].name : folderOf(g)?.name || g.folder || SYS.otro.name;
const DF = ['Titan One', 'Bungee', 'Bowlby One', 'Black Ops One', 'Audiowide', 'Bangers', 'Cinzel Decorative'], DP = ['#ffd23f #ff7a2f #7a3b12 #2b1408 #ffffff', '#3a0d2e #c22b3b #ff8a4c #14060f #ffd9a0', '#0c1445 #2f4fd8 #ff5a7a #050818 #ffe36e', '#38b6ff #d9f4ff #1a5fd0 #0b2352 #ffe14a', '#0f6b4f #a5e05a #0b3b34 #04201d #ffe99a', '#00a5c8 #7ff0e0 #ff5f8f #06405e #fff7b0', '#ff5a1f #ffc247 #33363f #15161b #7df9ff', '#4653e0 #8fa2ff #2b2f9c #14174d #ffe066', '#f4a259 #ffe2b3 #bc4b51 #3b1c2b #fffaf0', '#ff8fa3 #ffe5d9 #7b6cf6 #2c2a5a #ffffff', '#2ec4b6 #cbf3f0 #1b6f8a #0b2c3d #ffffff', '#1b1b1f #a4161a #5c677d #0a0a0c #f1e4dc'];
export const DEMO = [{"sys":"nes","t":"Castillo Umbrío","scene":"castillo","pal":1,"font":6,"year":1988,"genre":"Aventura","players":"1","mins":60},{"sys":"nes","t":"Turbo Litoral","scene":"carrera","pal":0,"font":5,"year":1989,"genre":"Carreras","players":"1-2","mins":157},{"sys":"nes","t":"Bichos Bravos","scene":"bicho","pal":4,"font":0,"year":1990,"genre":"Acción","players":"1-4","mins":254},{"sys":"snes","t":"Bosque Susurro","scene":"bosque","pal":4,"font":6,"year":1994,"genre":"Rol","players":"1-2","mins":448},{"sys":"snes","t":"Filo Carmesí","scene":"filo","pal":11,"font":3,"year":1993,"genre":"Acción","players":"1","mins":642},{"sys":"snes","t":"Cumbre Helada","scene":"cumbres","pal":3,"font":2,"year":1995,"genre":"Plataformas","players":"1-4","mins":545},{"sys":"n64","t":"Mecano K-7","scene":"robot","pal":6,"font":1,"year":1998,"genre":"Carreras","players":"1","mins":933},{"sys":"n64","t":"Arrecife Azul","scene":"arrecife","pal":5,"font":0,"year":2000,"genre":"Aventura","players":"1-4","mins":836},{"sys":"n64","t":"Dunas de Ámbar","scene":"dunas","pal":8,"font":6,"year":1999,"genre":"Acción","players":"1-2","mins":1030},{"sys":"gb","t":"Colmena","scene":"bicho","pal":0,"font":1,"year":1993,"genre":"Puzle","players":"1-4","mins":891},{"sys":"gb","t":"Torre de Sal","scene":"castillo","pal":3,"font":6,"year":1993,"genre":"Carreras","players":"1-4","mins":309},{"sys":"gbc","t":"Bichos Bravos","scene":"bicho","pal":4,"font":0,"year":2001,"genre":"Acción","players":"1-4","mins":254},{"sys":"gbc","t":"Valle Alto","scene":"cumbres","pal":10,"font":0,"year":1999,"genre":"Puzle","players":"1","mins":115},{"sys":"gba","t":"Neón 88","scene":"ciudad","pal":2,"font":4,"year":2003,"genre":"Rol","players":"1","mins":1224},{"sys":"gba","t":"Vértigo","scene":"filo","pal":2,"font":4,"year":2003,"genre":"Aventura","players":"1","mins":988},{"sys":"gba","t":"Rally Polar","scene":"carrera","pal":3,"font":5,"year":2003,"genre":"Acción","players":"1","mins":406},{"sys":"nds","t":"Cubo a Cubo","scene":"bloques","pal":9,"font":0,"year":2008,"genre":"Puzle","players":"1-2","mins":739},{"sys":"nds","t":"Perla Marina","scene":"arrecife","pal":10,"font":2,"year":2009,"genre":"Rol","players":"1-4","mins":600},{"sys":"3ds","t":"La Última Farola","scene":"bosque","pal":2,"font":6,"year":2013,"genre":"Disparos","players":"1-2","mins":503},{"sys":"3ds","t":"Ciudad Cobalto","scene":"ciudad","pal":7,"font":1,"year":2013,"genre":"Aventura","players":"1-2","mins":212},{"sys":"md","t":"Rally Polar","scene":"carrera","pal":3,"font":5,"year":1992,"genre":"Acción","players":"1","mins":406},{"sys":"md","t":"Chatarra Club","scene":"robot","pal":0,"font":5,"year":1992,"genre":"Plataformas","players":"1","mins":697},{"sys":"md","t":"Furia del Norte","scene":"tormenta","pal":7,"font":2,"year":1993,"genre":"Plataformas","players":"1-2","mins":1321},{"sys":"psx","t":"Ciudad Cobalto","scene":"ciudad","pal":7,"font":1,"year":1998,"genre":"Aventura","players":"1-2","mins":212},{"sys":"psx","t":"Órbita Cero","scene":"espacio","pal":2,"font":4,"year":1997,"genre":"Disparos","players":"1","mins":351},{"sys":"psx","t":"Mecano K-7","scene":"robot","pal":6,"font":1,"year":1997,"genre":"Carreras","players":"1","mins":933},{"sys":"gc","t":"Nova Errante","scene":"espacio","pal":7,"font":3,"year":2004,"genre":"Disparos","players":"1-4","mins":1127},{"sys":"gc","t":"Liga Relámpago","scene":"estadio","pal":0,"font":5,"year":2004,"genre":"Acción","players":"1-4","mins":1418},{"sys":"psp","t":"Sol de Arena","scene":"dunas","pal":0,"font":3,"year":2008,"genre":"Acción","players":"1-2","mins":794},{"sys":"psp","t":"Turbo Litoral","scene":"carrera","pal":0,"font":5,"year":2008,"genre":"Carreras","players":"1-2","mins":157},{"sys":"switch","t":"Truenos","scene":"tormenta","pal":11,"font":5,"year":2020,"genre":"Carreras","players":"1-2","mins":1085},{"sys":"switch","t":"Arrecife Azul","scene":"arrecife","pal":5,"font":0,"year":2021,"genre":"Aventura","players":"1-4","mins":836},{"sys":"dc","t":"Neón 88","scene":"ciudad","pal":2,"font":4,"year":1999,"genre":"Rol","players":"1","mins":1224},{"sys":"dc","t":"Perla Marina","scene":"arrecife","pal":10,"font":2,"year":2001,"genre":"Rol","players":"1-4","mins":600},{"sys":"saturn","t":"Filo Carmesí","scene":"filo","pal":11,"font":3,"year":1996,"genre":"Acción","players":"1","mins":642},{"sys":"saturn","t":"Sol de Arena","scene":"dunas","pal":0,"font":3,"year":1997,"genre":"Acción","players":"1-2","mins":794},{"sys":"ps2","t":"La Última Farola","scene":"bosque","pal":2,"font":6,"year":2004,"genre":"Disparos","players":"1-2","mins":503},{"sys":"ps2","t":"Dunas de Ámbar","scene":"dunas","pal":8,"font":6,"year":2004,"genre":"Acción","players":"1-2","mins":1030},{"sys":"wii","t":"Liga Relámpago","scene":"estadio","pal":0,"font":5,"year":2010,"genre":"Acción","players":"1-4","mins":1418},{"sys":"wii","t":"Valle Alto","scene":"cumbres","pal":10,"font":0,"year":2008,"genre":"Puzle","players":"1","mins":115}].map(g => ({ ...g, id: g.sys + '/' + slug(g.t), title: $t(g.t), pal: DP[g.pal].split(' '), font: DF[g.font], demo: true, box: '' }));

export function dress(g) {
  if (g.scene) return g;
  const SCENES = ['cumbres', 'ciudad', 'espacio', 'castillo', 'arrecife', 'dunas', 'robot', 'carrera', 'bosque', 'tormenta', 'bloques', 'bicho', 'filo', 'estadio'], FONTS = ['Titan One', 'Bungee', 'Bowlby One', 'Black Ops One', 'Audiowide', 'Bangers', 'Cinzel Decorative'];
  const PALS = ['#ffd23f #ff7a2f #7a3b12 #2b1408 #ffffff', '#3a0d2e #c22b3b #ff8a4c #14060f #ffd9a0', '#0c1445 #2f4fd8 #ff5a7a #050818 #ffe36e', '#38b6ff #d9f4ff #1a5fd0 #0b2352 #ffe14a', '#0f6b4f #a5e05a #0b3b34 #04201d #ffe99a', '#00a5c8 #7ff0e0 #ff5f8f #06405e #fff7b0', '#ff5a1f #ffc247 #33363f #15161b #7df9ff', '#4653e0 #8fa2ff #2b2f9c #14174d #ffe066', '#f4a259 #ffe2b3 #bc4b51 #3b1c2b #fffaf0', '#ff8fa3 #ffe5d9 #7b6cf6 #2c2a5a #ffffff', '#2ec4b6 #cbf3f0 #1b6f8a #0b2c3d #ffffff', '#1b1b1f #a4161a #5c677d #0a0a0c #f1e4dc'];
  let h = 7; for (const c of g.title) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { genre: '', players: '', year: '', mins: 0, ...special(g), ...g, scene: SCENES[h % SCENES.length], pal: PALS[(h >>> 3) % PALS.length].split(' '), font: FONTS[(h >>> 5) % FONTS.length] };
}
