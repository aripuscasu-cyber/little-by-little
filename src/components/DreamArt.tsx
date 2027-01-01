import { useId } from 'react'
import type { ArtName } from '../lib/types'

/* Small pastel scenes, so no board is ever empty before you add your own pictures. */

const House = ({ x, y, w, h, c = '#fff6ef', r = '#d98a72' }: { x: number; y: number; w: number; h: number; c?: string; r?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={c} /><rect x={x + w * .72} y={y} width={w * .28} height={h} fill="#c9a8b8" opacity=".28" />
    <path d={`M${x - 4} ${y + 1}L${x + w * .2} ${y - 15}H${x + w * .8}L${x + w + 4} ${y + 1}Z`} fill={r} /><path d={`M${x - 4} ${y + 1}h${w + 8}v3h-${w + 8}z`} fill="#b96b5b" opacity=".6" />
    {[.18, .56].map(k => <rect key={k} x={x + w * k} y={y + 11} width={w * .17} height={11} rx="1.5" fill="#7f9cc4" />)}
    {h > 42 && <path d={`M${x + w * .4} ${y + h}v-14a${w * .1} ${w * .1} 0 0 1 ${w * .2} 0v14z`} fill="#6f8fbd" />}
  </g>
)
const Mug = ({ x, y, s = 1, c, d }: { x: number; y: number; s?: number; c: string; d: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="32" cy="62" rx="36" ry="6" fill="#6d5570" opacity=".14" /><path d="M58 16q26 2 20 22q-5 15-24 13" fill="none" stroke={d} strokeWidth="8" /><path d="M0 4h62v38q0 20-20 20H20Q0 62 0 42Z" fill={c} /><path d="M0 4h62v12q-9 9-16 2t-15 5t-15-3T0 18Z" fill={d} /><path d="M46 4h16v38q0 20-20 20h-4q10-8 9-24Z" fill="#6d4a72" opacity=".13" /><ellipse cx="31" cy="4" rx="31" ry="7" fill={d} /><ellipse cx="31" cy="5" rx="25" ry="4.6" fill="#73566b" opacity=".55" /><path d="M8 24v18" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".5" /></g>
)

function Scene({ name, id }: { name: ArtName; id: string }) {
  const bg = `url(#${id})`
  switch (name) {
    case 'meer': return <>
      <rect width="400" height="300" fill={bg} /><circle cx="316" cy="56" r="21" fill="#fff6df" /><circle cx="316" cy="56" r="38" fill="#fff6df" opacity=".3" />
      <path d="M0 112h400v188H0z" fill="#6fa9d6" /><path d="M0 112h400v40H0z" fill="#9ccbe8" opacity=".7" />
      {[[228, 130, 60], [300, 146, 80], [250, 168, 46], [322, 186, 66], [286, 214, 50]].map(([x, y, w]) => <path key={y} d={`M${x} ${y}q${w / 4}-5 ${w / 2} 0t${w / 2} 0`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".6" />)}
      <path d="M0 104Q70 76 122 104T196 158T228 222T262 300H0Z" fill="#c9b18f" /><path d="M0 104Q70 76 122 104T188 150L150 190L0 170Z" fill="#a9bd8f" />
      <path d="M196 200q26 20 30 50t34 50" fill="none" stroke="#fff" strokeWidth="7" opacity=".75" strokeLinecap="round" />
      <House x={18} y={98} w={42} h={40} /><House x={66} y={88} w={46} h={48} c="#fdeae2" /><House x={116} y={112} w={38} h={42} r="#c9755f" />
      <House x={2} y={146} w={50} h={54} c="#f9e1e4" r="#c9755f" /><House x={56} y={140} w={46} h={56} /><House x={106} y={158} w={52} h={52} c="#fff2df" /><House x={160} y={170} w={36} h={42} c="#f7f4fb" r="#c9755f" />
      <House x={22} y={208} w={56} h={92} c="#fff6ef" /><House x={84} y={212} w={50} h={88} c="#fbe3da" r="#c9755f" /><House x={140} y={222} w={58} h={78} />
      {[[12, 288], [80, 292], [138, 290], [206, 286]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="14" fill="#86a77c" />{[[-6, -4], [4, -8], [7, 3], [-2, 5]].map(([a, b]) => <circle key={a} cx={x + a} cy={y + b} r="3.6" fill="#e87fa6" />)}</g>)}
      <g><path d="M316 196h44l-8 11h-28z" fill="#fff" /><path d="M337 194v-34l21 30z" fill="#fbe0e8" /><path d="M333 194v-28l-15 26z" fill="#fff" /></g>
    </>
    case 'prag': return <>
      <rect width="400" height="300" fill={bg} /><circle cx="92" cy="74" r="24" fill="#fff4dc" /><circle cx="92" cy="74" r="44" fill="#fff4dc" opacity=".3" />
      <path d="M0 176Q90 120 210 128T400 150V220H0Z" fill="#c3a0ae" />
      <g fill="#a67d94"><path d="M176 132V98h150v40z" /><path d="M222 100V62l7-34 7 34v38zM246 100V62l7-34 7 34v38zM282 100V54l8-38 8 38v46z" /><path d="M176 98l10-12h28l8 12zM300 98l8-10h20l8 10z" /></g><path d="M186 108v10M198 108v10M210 108v10M310 108v10M320 108v10" stroke="#f6d9c4" strokeWidth="4" />
      <House x={10} y={150} w={40} h={46} c="#fbe3cf" /><House x={54} y={142} w={44} h={54} c="#f6d0c6" r="#c9644f" /><House x={102} y={154} w={38} h={42} c="#fff2df" /><House x={144} y={148} w={42} h={48} c="#f3dcc0" r="#c9644f" /><House x={190} y={156} w={38} h={40} c="#fbe3e0" /><House x={232} y={150} w={42} h={46} c="#fff2df" r="#c9644f" /><House x={278} y={156} w={40} h={40} c="#f6d0c6" />
      <path d="M0 196h400v104H0z" fill="#a9b6cf" /><path d="M0 196h400v26H0z" fill="#f4c9b4" opacity=".55" />
      <g fill="#b58f7f"><path d="M0 206h400v20H0z" />{[20, 104, 188, 272, 356].map(x => <path key={x} d={`M${x - 16} 222h32l4 40h-40z`} />)}</g>{[62, 146, 230, 314].map(x => <path key={x} d={`M${x - 26} 262v-14a26 24 0 0 1 52 0v14z`} fill="#93a3c2" />)}<path d="M0 204h400v5H0z" fill="#d9b9a6" />
      {[40, 84, 128, 172, 216, 260].map(x => <g key={x} fill="#7f5f66"><path d={`M${x - 4} 205v-8h8v8z`} /><path d={`M${x - 3} 197q-2-10 3-12q5 2 3 12z`} /><circle cx={x} cy="183" r="2.6" /></g>)}
      <g><path d="M322 226v-72h46v72z" fill="#9c7468" /><path d="M316 156h58l-10-14h-38z" fill="#7d5a58" /><path d="M326 142l19-54 19 54z" fill="#5f4a58" /><path d="M318 150l6-24 6 24zM360 150l6-24 6 24z" fill="#5f4a58" /><path d="M345 90V76" stroke="#d9a441" strokeWidth="2.5" /><circle cx="345" cy="75" r="3" fill="#d9a441" /><path d="M336 226v-24a9 10 0 0 1 18 0v24z" fill="#f6d9c4" /><path d="M334 166h8v12h-8zM348 166h8v12h-8z" fill="#f8deb0" /></g>
      {[[40, 276, 46], [150, 284, 60], [250, 274, 40], [330, 288, 50]].map(([x, y, w]) => <path key={x} d={`M${x} ${y}q${w / 4}-4 ${w / 2} 0t${w / 2} 0`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".6" />)}
      <path d="M150 62q7-8 14 0q7-8 14 0M128 82q5-6 10 0q5-6 10 0" fill="none" stroke="#7f5f66" strokeWidth="2.4" strokeLinecap="round" />
    </>
    case 'uhr': return <>
      <rect width="400" height="300" fill={bg} /><path d="M70 0h260v300H70z" fill="#d8b9a2" /><path d="M70 0h14v300H70zM316 0h14v300h-14z" fill="#b58f7f" />{[30, 90, 150, 210, 270].map(y => <path key={y} d={`M84 ${y}h232`} stroke="#c4a08c" strokeWidth="2" />)}
      <circle cx="200" cy="150" r="112" fill="#8a5a52" /><circle cx="200" cy="150" r="104" fill="#e2b457" /><circle cx="200" cy="150" r="92" fill="#4f6a9c" /><path d="M118 192A92 92 0 0 0 282 192Q200 140 118 192Z" fill="#c9705a" /><path d="M136 216A92 92 0 0 0 264 216Q200 184 136 216Z" fill="#3b3248" /><circle cx="200" cy="150" r="30" fill="#7fa5cf" />
      {Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return <circle key={i} cx={200 + Math.cos(a) * 98} cy={150 + Math.sin(a) * 98} r={i % 6 ? 2.4 : 4.4} fill="#6d4038" /> })}
      <circle cx="214" cy="116" r="44" fill="none" stroke="#f3d48b" strokeWidth="9" /><path d="M200 150L262 92" stroke="#f9e5b2" strokeWidth="5" strokeLinecap="round" /><path d="M200 150L164 88" stroke="#f9e5b2" strokeWidth="4" strokeLinecap="round" /><circle cx="263" cy="91" r="10" fill="#f9d77c" /><circle cx="162" cy="85" r="8" fill="#e8e4ee" /><circle cx="200" cy="150" r="6" fill="#f9e5b2" />
    </>
    case 'paris': return <>
      <rect width="400" height="300" fill={bg} /><circle cx="300" cy="80" r="26" fill="#fff4dc" /><path d="M0 214q60-22 120-12t140-4t140 6v96H0z" fill="#b9c9a6" />
      {[[0, 176, 50], [52, 168, 54], [290, 170, 52], [344, 178, 56]].map(([x, y, w]) => <g key={x}><rect x={x} y={y} width={w} height="60" fill="#f6e4d3" /><path d={`M${x - 2} ${y}l6-18h${w - 8}l6 18z`} fill="#93a0b8" />{[.2, .6].map(k => <rect key={k} x={x + w * k} y={y + 12} width="9" height="16" rx="1.5" fill="#8fa3c0" />)}</g>)}
      <g fill="none" stroke="#8d6566" strokeLinejoin="round"><path d="M200 34V20" strokeWidth="4" /><path d="M196 36Q192 140 132 252M204 36Q208 140 268 252" strokeWidth="11" /><path d="M200 60Q198 150 168 252M200 60Q202 150 232 252" strokeWidth="4" /><path d="M176 148h48M160 196h80" strokeWidth="11" /><path d="M186 92l26 26M214 92l-26 26M178 158l44 30M222 158l-44 30M160 206l34 30M240 206l-34 30" strokeWidth="3" /></g><path d="M162 252a38 34 0 0 1 76 0" fill="none" stroke="#8d6566" strokeWidth="6" />
      <path d="M0 252h400v48H0z" fill="#dcc3b2" />{[40, 96, 310, 366].map((x, i) => <g key={x}><path d={`M${x} 262v-20`} stroke="#8a6a58" strokeWidth="5" /><circle cx={x} cy="230" r="19" fill={i % 2 ? '#f0a9b4' : '#f6c3c0'} /></g>)}
    </>
    case 'london': return <>
      <rect width="400" height="300" fill={bg} /><g fill="#fff" opacity=".7"><ellipse cx="90" cy="66" rx="50" ry="14" /><ellipse cx="130" cy="54" rx="36" ry="13" /></g>
      <path d="M0 196h400v60H0z" fill="#c9a891" /><path d="M0 196l10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12z" fill="#b08d7a" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={10 + i * 20} y="208" width="8" height="26" rx="4" fill="#8b6a63" opacity=".6" />)}
      <g><path d="M276 256V86h56v170z" fill="#d2b08f" /><path d="M270 86h68v-44h-68z" fill="#c09a79" /><path d="M272 42l32-36 32 36z" fill="#75606d" /><circle cx="304" cy="64" r="17" fill="#fffaf0" stroke="#8a6a4f" strokeWidth="3" /><path d="M304 64V53M304 64l8 5" stroke="#5f4a58" strokeWidth="2.6" strokeLinecap="round" /><path d="M288 96v150M304 96v150M320 96v150" stroke="#b08d70" strokeWidth="5" /></g>
      <path d="M0 250h400v50H0z" fill="#a9a0ab" /><path d="M0 250h400v6H0z" fill="#d9d0d4" />
      <g><rect x="48" y="160" width="172" height="108" rx="12" fill="#d5484f" /><path d="M48 212h172v8H48z" fill="#f6d9c4" />{[0, 1, 2, 3].map(k => <rect key={k} x={60 + k * 39} y="172" width="32" height="28" rx="4" fill="#dcebf2" />)}{[0, 1, 2].map(k => <rect key={k} x={60 + k * 39} y="226" width="32" height="24" rx="4" fill="#dcebf2" />)}<rect x="180" y="226" width="26" height="40" rx="3" fill="#a9343e" /><circle cx="86" cy="270" r="15" fill="#4a3a46" /><circle cx="86" cy="270" r="6" fill="#d9d0d4" /><circle cx="176" cy="270" r="15" fill="#4a3a46" /><circle cx="176" cy="270" r="6" fill="#d9d0d4" /></g>
    </>
    case 'barcelona': return <>
      <rect width="400" height="300" fill={bg} /><circle cx="70" cy="70" r="26" fill="#fff4dc" /><path d="M0 170q100-30 200-20t200 0v80H0z" fill="#b9c3a0" />
      <g fill="#cf9f7a">{[[150, 52], [182, 24], [218, 24], [250, 52]].map(([x, y]) => <g key={x}><path d={`M${x - 13} 222V${y + 50}Q${x - 11} ${y + 12} ${x} ${y}Q${x + 11} ${y + 12} ${x + 13} ${y + 50}V222z`} />{[0, 1, 2, 3, 4].map(k => <rect key={k} x={x - 4} y={y + 40 + k * 17} width="8" height="10" rx="4" fill="#8f6552" opacity=".6" />)}<circle cx={x} cy={y} r="5" fill="#e0574f" /></g>)}<path d="M134 222v-54l66-44 66 44v54z" /></g><path d="M184 222v-28a16 18 0 0 1 32 0v28z" fill="#8f6552" /><circle cx="200" cy="164" r="12" fill="#f8deb0" /><circle cx="200" cy="164" r="6" fill="#e58f6b" />
      <path d="M0 216h400v84H0z" fill="#7fb6c9" /><path d="M0 250q100-22 210-8t190-8v66H0z" fill="#f6deb8" />
      {[[70, 258], [316, 262]].map(([x, y], i) => <g key={x}><path d={`M${x} ${y + 30}V${y - 18}`} stroke="#8a6a58" strokeWidth="4" /><path d={`M${x - 36} ${y - 8}a36 30 0 0 1 72 0z`} fill={i ? '#f0a25e' : '#ec7f86'} /><path d={`M${x - 12} ${y - 8}q2-24 12-30q10 6 12 30z`} fill="#fff3e4" /></g>)}
      {[20, 380].map(x => <g key={x}><path d={`M${x} 250q4-50 0-84`} fill="none" stroke="#8a6a58" strokeWidth="7" />{[-60, -20, 20, 60, 180].map(a => <path key={a} d={`M${x} 166q18-16 40 2`} fill="none" stroke="#7c9c70" strokeWidth="8" strokeLinecap="round" transform={`rotate(${a - 20} ${x} 166)`} />)}</g>)}
    </>
    case 'zeugnis': return <>
      <rect width="400" height="300" fill={bg} /><path d="M0 214h400v86H0z" fill="#dfb795" /><path d="M0 214h400v7H0z" fill="#fff" opacity=".4" />
      <g transform="rotate(-4 190 140)"><rect x="106" y="36" width="172" height="216" rx="6" fill="#8d5a5a" opacity=".14" transform="translate(6 8)" /><rect x="106" y="36" width="172" height="216" rx="6" fill="#fffdf8" /><rect x="116" y="46" width="152" height="196" rx="3" fill="none" stroke="#e9b7a6" strokeWidth="2.5" /><rect x="146" y="62" width="92" height="11" rx="5" fill="#b23350" />{[92, 112, 132, 152, 172].map((y, i) => <g key={y}><rect x="130" y={y} width={[62, 48, 70, 54, 60][i]} height="6" rx="3" fill="#cdb3b0" /><circle cx="246" cy={y + 3} r="7" fill={['#f2b3b8', '#f7c9a8', '#dcb8dc', '#f2b3b8', '#f4d79a'][i]} /></g>)}<path d="M132 214q12-14 22 0t22-4t20 2" fill="none" stroke="#6f5a65" strokeWidth="2.6" strokeLinecap="round" /><path d="M232 226l-8 30 14-8 14 8-8-30z" fill="#e0574f" /><circle cx="238" cy="214" r="18" fill="#f2b64e" /><path d="M238 203l3.4 7 7.6 1-5.6 5.2 1.5 7.6-6.9-3.8-6.9 3.8 1.5-7.6-5.6-5.2 7.6-1z" fill="#fff" /></g>
      <g transform="rotate(24 330 200)"><rect x="318" y="96" width="15" height="120" rx="3" fill="#f0a25e" /><rect x="318" y="96" width="15" height="16" rx="3" fill="#ec7f86" /><path d="M318 216h15l-7.500 18z" fill="#f6deb8" /></g><Mug x={30} y={176} s={1} c="#fff" d="#f0a9b4" />
    </>
    case 'auto': return <>
      <rect width="400" height="300" fill={bg} /><circle cx="312" cy="72" r="28" fill="#fff4dc" /><circle cx="312" cy="72" r="48" fill="#fff4dc" opacity=".3" /><path d="M0 158q70-54 150-24t130-22t120 20v76H0z" fill="#d9a9a6" opacity=".7" /><path d="M0 188q100-36 200-10t200-12v60H0z" fill="#b9c39a" />
      <path d="M0 212h400v88H0z" fill="#a8929c" /><path d="M0 212h400v6H0z" fill="#fff" opacity=".4" />{[14, 126, 238, 350].map(x => <rect key={x} x={x} y="272" width="62" height="7" rx="3" fill="#fff" opacity=".8" />)}
      <ellipse cx="196" cy="254" rx="140" ry="9" fill="#4a3a46" opacity=".25" /><path d="M66 244q-10-44 22-54q14-4 30-6q26-50 84-50q62 0 88 48q40 4 46 30q4 20-2 32z" fill="#e8646b" /><path d="M132 184q20-36 62-36v36zM206 148q42 0 62 34l-62 2z" fill="#dcebf2" /><path d="M66 224h272q2 12-4 20H66q-4-10 0-20z" fill="#c94a58" /><rect x="176" y="196" width="18" height="4" rx="2" fill="#fff" opacity=".8" /><path d="M322 204q12 2 14 12h-16z" fill="#fff0c0" /><path d="M66 204h12v10H64z" fill="#f7b465" />
      {[122, 276].map(x => <g key={x}><circle cx={x} cy="244" r="25" fill="#4a3a46" /><circle cx={x} cy="244" r="12" fill="#eee2e2" /><circle cx={x} cy="244" r="4" fill="#a8929c" /></g>)}<path d="M176 134l14-20h28l14 20z" fill="#fff8ee" /><path d="M199 117v13h9" stroke="#b23350" strokeWidth="3.500" fill="none" />
    </>
    case 'gym': return <>
      <rect width="400" height="300" fill={bg} /><rect x="36" y="26" width="140" height="130" rx="8" fill="#fff" opacity=".6" /><rect x="44" y="34" width="124" height="114" rx="4" fill="#f8d7c4" /><circle cx="128" cy="76" r="18" fill="#fff4dc" /><path d="M44 148v-30q34-26 64-8t60-10v48z" fill="#e0a5a0" />
      <path d="M0 204h400v96H0z" fill="#d9b0a0" /><path d="M0 204h400v7H0z" fill="#fff" opacity=".35" />
      <path d="M40 272h210q12-9 0-18H52q-26 2-12 18z" fill="#9a6cc6" /><path d="M40 272q-18-6-10-20t26-4q10 8 2 18t-18 6z" fill="#7f52ad" /><circle cx="44" cy="260" r="5" fill="#d9c5e8" />
      <g transform="rotate(-6 250 196)"><rect x="196" y="188" width="116" height="12" rx="5" fill="#8b7680" />{[[172, 158, 24, 72], [150, 170, 20, 48], [312, 158, 24, 72], [338, 170, 20, 48]].map(([x, y, w, h], i) => <rect key={x} x={x} y={y} width={w} height={h} rx="8" fill={i % 2 ? '#c94a58' : '#ee8158'} />)}</g>
      <g><path d="M300 96q0-10 10-10h22q10 0 10 10v104q0 10-10 10h-22q-10 0-10-10z" fill="#dcebf2" /><path d="M300 136h42v64q0 10-10 10h-22q-10 0-10-10z" fill="#8ec1d6" /><rect x="306" y="70" width="30" height="18" rx="5" fill="#b23350" /></g><path d="M214 156q28-34 62-22l-8 50q-32 12-60-6z" fill="#fff8ee" /><path d="M222 158q24-22 50-16" stroke="#f0a9b4" strokeWidth="5" fill="none" />
    </>
    case 'projekt': return <>
      <rect width="400" height="300" fill={bg} /><path d="M0 222h400v78H0z" fill="#dfb795" /><path d="M0 222h400v7H0z" fill="#fff" opacity=".4" />
      {[[34, 30, '#fbe1a8', -5], [104, 22, '#f6bdb8', 4], [296, 26, '#e3c6ea', -3], [338, 88, '#fbd3b4', 6], [30, 100, '#dbe3b8', 3]].map(([x, y, c, a]) => <g key={`${x}${y}`} transform={`rotate(${a} ${Number(x) + 26} ${Number(y) + 26})`}><rect x={x} y={y} width="54" height="54" rx="3" fill={String(c)} /><path d={`M${Number(x) + 10} ${Number(y) + 18}h34M${Number(x) + 10} ${Number(y) + 28}h26M${Number(x) + 10} ${Number(y) + 38}h30`} stroke="#8d5a5a" strokeWidth="3" strokeLinecap="round" opacity=".45" /></g>)}
      <rect x="112" y="92" width="180" height="122" rx="9" fill="#6f5a65" /><rect x="120" y="100" width="164" height="106" rx="4" fill="#fffaf2" /><rect x="132" y="112" width="64" height="46" rx="5" fill="#f2b3b8" /><path d="M132 158v-10l20-16 16 12 12-8 16 12v10z" fill="#ec7f86" /><path d="M206 118h62M206 130h48M206 142h56" stroke="#cdb3b0" strokeWidth="5" strokeLinecap="round" />{[0, 1, 2].map(k => <rect key={k} x={132 + k * 46} y="170" width="38" height="24" rx="5" fill={['#f7c9a8', '#dcb8dc', '#f4d79a'][k]} />)}<path d="M88 214h228l14 16q2 6-8 6H82q-10 0-8-6z" fill="#8b7680" /><path d="M180 218h44v6h-44z" fill="#6f5a65" />
      <g><circle cx="202" cy="52" r="30" fill="#ffe7a8" opacity=".55" /><path d="M202 30a19 19 0 0 1 10 35v8h-20v-8a19 19 0 0 1 10-35z" fill="#f7c95e" /><path d="M194 77h16M197 82h10" stroke="#8b7680" strokeWidth="3.500" strokeLinecap="round" /></g><Mug x={330} y={186} s={.9} c="#fff" d="#ee8158" />
    </>
    case 'glas': return <>
      <rect width="400" height="300" fill={bg} /><path d="M0 226h400v74H0z" fill="#dfb795" /><path d="M0 226h400v7H0z" fill="#fff" opacity=".4" /><ellipse cx="200" cy="262" rx="92" ry="10" fill="#8d5a5a" opacity=".18" />
      <path d="M130 92q0-14 14-16h112q14 2 14 16v148q0 20-20 20H150q-20 0-20-20z" fill="#fff" opacity=".55" />
      {[[152, 240], [180, 244], [210, 242], [238, 240], [250, 218], [222, 220], [194, 222], [165, 218], [150, 196], [180, 200], [208, 198], [238, 196], [196, 178], [166, 176], [226, 176], [248, 172]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="15" fill={i % 3 ? '#f2b64e' : '#e0954a'} /><circle cx={x} cy={y} r="10.5" fill="none" stroke="#fff3c9" strokeWidth="2" /><path d={`M${x + 4} ${y - 4}a5.500 5.500 0 1 0 0 8M${x - 6} ${y - 1.500}h7M${x - 6} ${y + 1.500}h7`} fill="none" stroke="#fff3c9" strokeWidth="1.500" /></g>)}
      <path d="M142 100v130" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".8" /><rect x="136" y="60" width="128" height="20" rx="8" fill="#c9705a" /><path d="M176 62h48v6h-48z" fill="#6f3a3a" />
      <g transform="rotate(14 232 34)"><circle cx="232" cy="34" r="16" fill="#f2b64e" /><circle cx="232" cy="34" r="11" fill="none" stroke="#fff3c9" strokeWidth="2" /></g>
      <path d="M316 232q-6-28 4-36h34q10 8 4 36z" fill="#f2b3b8" /><path d="M337 196q-10-34-28-40M337 196q0-40 6-54M337 196q10-26 28-32" stroke="#86a06a" strokeWidth="5" fill="none" strokeLinecap="round" />{[[306, 154, -38], [345, 138, 4], [368, 162, 46]].map(([x, y, a]) => <ellipse key={x} cx={x} cy={y} rx="9" ry="19" fill="#a5bd84" transform={`rotate(${a} ${x} ${y})`} />)}
    </>
    case 'studium': return <>
      <rect width="400" height="300" fill={bg} /><circle cx="330" cy="58" r="24" fill="#fff4dc" /><path d="M0 232h400v68H0z" fill="#bcc79c" /><path d="M160 300l22-68h36l22 68z" fill="#f6e4d3" />
      <rect x="70" y="128" width="260" height="106" fill="#f6e4d3" /><path d="M58 130L200 66l142 64z" fill="#c9705a" /><path d="M92 122L200 76l108 46z" fill="#fbeee0" /><circle cx="200" cy="106" r="11" fill="#f2b64e" />{[92, 128, 164, 222, 258, 294].map(x => <g key={x}><rect x={x} y="138" width="16" height="88" fill="#fffaf2" /><rect x={x - 3} y="132" width="22" height="7" fill="#e6c9b4" /><rect x={x - 3} y="224" width="22" height="8" fill="#e6c9b4" /></g>)}<path d="M184 234v-46a16 16 0 0 1 32 0v46z" fill="#8d5a5a" /><path d="M56 232h288v8H56z" fill="#e6c9b4" />
      {[30, 372].map(x => <g key={x}><path d={`M${x} 250v-40`} stroke="#8a6a58" strokeWidth="6" /><circle cx={x} cy="190" r="28" fill="#a5bd84" /><circle cx={x - 9} cy="182" r="5" fill="#f2b3b8" /><circle cx={x + 10} cy="196" r="5" fill="#f2b3b8" /></g>)}
      <g transform="rotate(-10 100 62)"><path d="M70 62v20q30 18 60 0V62z" fill="#5c3f50" /><path d="M42 54l58-24 58 24-58 24z" fill="#7a3f86" /><path d="M100 54l44 10v24" fill="none" stroke="#f2b64e" strokeWidth="3.500" /><path d="M139 86h10l3 16h-16z" fill="#f2b64e" /></g>
    </>
    case 'home': return <>
      <rect width="400" height="300" fill={bg} /><rect y="236" width="400" height="64" fill="#e3c6b5" />
      <rect x="34" y="22" width="120" height="130" rx="4" fill="#fff" /><rect x="42" y="30" width="104" height="114" fill="#bfdcf3" /><path d="M42 118q26-24 52-8t52-10v44H42z" fill="#b6d3b6" /><path d="M94 30v114M42 86h104" stroke="#fff" strokeWidth="5" /><path d="M18 12h28q6 80-8 158H14z" fill="#fff" opacity=".8" /><path d="M142 12h28l6 158h-26q-14-78-8-158z" fill="#fff" opacity=".8" />
      <rect x="220" y="34" width="62" height="76" rx="3" fill="#fff" /><rect x="228" y="42" width="46" height="60" fill="#f6ccd9" /><circle cx="251" cy="68" r="14" fill="#fbe9cf" /><rect x="296" y="54" width="48" height="56" rx="3" fill="#fff" /><path d="M302 104V72q18-16 36 4v28z" fill="#a99be6" />
      <ellipse cx="190" cy="270" rx="186" ry="18" fill="#f9eef3" />
      <path d="M50 168q0-26 26-26h210q26 0 26 26v50H50z" fill="#9fb9dc" /><path d="M58 198h246v46H58z" fill="#b4cae8" /><path d="M181 198v28" stroke="#8ba7cf" strokeWidth="2.5" /><path d="M30 184q0-16 17-16t17 16v64H30zM298 184q0-16 17-16t17 16v64h-34z" fill="#8fabd2" /><path d="M46 248v12M316 248v12" stroke="#a87c63" strokeWidth="7" />
      <rect x="74" y="160" width="46" height="44" rx="9" fill="#f5b7cb" transform="rotate(-10 97 182)" /><rect x="112" y="166" width="42" height="38" rx="9" fill="#fff3e4" transform="rotate(8 133 185)" /><rect x="242" y="162" width="46" height="42" rx="9" fill="#cdbdf0" transform="rotate(9 265 183)" /><path d="M188 198q34-6 48 8l6 38q-30 8-56 0z" fill="#fff" opacity=".85" />
      <path d="M344 236h46" stroke="#b98a70" strokeWidth="9" strokeLinecap="round" /><path d="M352 240v32M382 240v32" stroke="#b98a70" strokeWidth="5" /><path d="M356 232q-4-26 4-32h14q8 6 4 32z" fill="#fff" /><path d="M367 200q-6-26-16-38M367 200q0-26 3-50M367 200q8-22 18-32" fill="none" stroke="#7ca383" strokeWidth="3" />{[[350, 160, '#ec86a9'], [370, 146, '#f6b2c8'], [387, 164, '#f4b293'], [358, 176, '#fbdce6'], [379, 180, '#ec86a9']].map(([x, y, c]) => <circle key={String(x)} cx={x} cy={y} r="11" fill={String(c)} />)}
    </>
    case 'books': return <>
      <rect width="400" height="300" fill={bg} /><rect x="226" y="0" width="140" height="168" fill="#fff" opacity=".7" /><rect x="236" y="0" width="120" height="158" fill="#c6dff4" /><path d="M296 0v158M236 76h120" stroke="#fff" strokeWidth="6" /><ellipse cx="270" cy="134" rx="42" ry="20" fill="#fff" opacity=".7" />
      <rect y="242" width="400" height="58" fill="#e0bda6" /><rect y="242" width="400" height="6" fill="#fff" opacity=".4" />
      {[[70, 212, 210, 32, '#8fb0dd'], [88, 182, 186, 30, '#f2b2c6'], [62, 154, 200, 28, '#fbe3cf'], [94, 126, 168, 28, '#c3b1ea'], [80, 101, 176, 25, '#9fd0c9']].map(([x, y, w, h, c]) => <g key={Number(y)}><rect x={x} y={y} width={w} height={h} rx="5" fill={String(c)} /><rect x={Number(x) + Number(w) - 16} y={Number(y) + 4} width="18" height={Number(h) - 8} fill="#fffaf4" /><path d={`M${Number(x) + 26} ${Number(y) + 1}v${Number(h) - 2}M${Number(x) + 34} ${Number(y) + 1}v${Number(h) - 2}`} stroke="#fff" strokeWidth="2.5" opacity=".7" /><rect x={Number(x) + 60} y={Number(y) + Number(h) / 2 - 2} width="56" height="4" rx="2" fill="#6d4a72" opacity=".35" /></g>)}
      <Mug x={124} y={38} c="#fff" d="#f3a9c0" /><path d="M148 28q-8-10 0-18M164 28q-8-10 0-18" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
      <path d="M312 242q-6-30 4-38h34q10 8 4 38z" fill="#f6c9b2" /><path d="M333 204q-12-36-30-42M333 204q2-40 8-56M333 204q12-26 30-32" stroke="#86a98a" strokeWidth="5" fill="none" strokeLinecap="round" />{[[300, 160, -38], [342, 144, 4], [366, 170, 46], [314, 178, -60], [352, 186, 62]].map(([x, y, a]) => <ellipse key={x} cx={x} cy={y} rx="9" ry="19" fill="#9dbf9d" transform={`rotate(${a} ${x} ${y})`} />)}
    </>
    case 'pottery': return <>
      <rect width="400" height="300" fill={bg} /><rect y="86" width="400" height="11" fill="#cfa488" /><rect y="97" width="400" height="7" fill="#8d5a6e" opacity=".2" />
      <path d="M36 86q-12-22 2-44h28q14 22 2 44z" fill="#f4c0cf" /><path d="M104 86q-20-30 8-52v-14h16v14q28 22 8 52z" fill="#a9c0e6" /><path d="M170 86q-16-6-20-28h62q-4 22-20 28z" fill="#fff3e6" /><path d="M244 86q-14-30 4-60h24q18 30 4 60z" fill="#c8b6ea" /><path d="M318 86q-18-8-20-36h70q-2 28-20 36z" fill="#9fd0c9" />
      <path d="M0 176h400v124H0z" fill="#e6c8b4" /><path d="M0 176h400v10H0z" fill="#fff" opacity=".35" />
      <Mug x={24} y={126} s={1.02} c="#fbe3ea" d="#ec86a9" /><Mug x={134} y={116} s={1.1} c="#fdf6ee" d="#8fb0dd" /><Mug x={262} y={126} s={1.06} c="#e6def8" d="#a08be0" />
      <Mug x={78} y={204} s={1.22} c="#fff" d="#f4b293" /><Mug x={208} y={202} s={1.25} c="#d6ebe8" d="#62b3ab" /><path d="M322 262q24-22 50-8q14 12-2 24q-34 10-50 0q-6-8 2-16z" fill="#c98f76" /><path d="M334 258q12-8 24-5" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".4" />
    </>
    default: return <>
      <rect width="400" height="300" fill={bg} /><circle cx="276" cy="92" r="38" fill="#fff4dc" /><circle cx="276" cy="92" r="62" fill="#fff4dc" opacity=".35" />
      {[[90, 120, 1], [300, 170, 1.3], [110, 236, 1.9], [330, 272, 1.7]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".82"><circle r="26" /><circle cx="28" cy="8" r="20" /><circle cx="-28" cy="9" r="19" /><rect x="-46" y="8" width="94" height="20" rx="10" /></g>)}
      <path d="M128 52l6 15 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1z" fill="#f4a3be" />
    </>
  }
}
const BACK: Record<ArtName, [string, string]> = { prag: ['#f6b9a4', '#fde6c8'], uhr: ['#f3c8b2', '#e6b8a8'], paris: ['#f5c3c4', '#fdebd5'], london: ['#e9cdd6', '#fbe6d4'], barcelona: ['#fbcfa4', '#fdeccf'], meer: ['#bfe0f0', '#fbe3d4'], zeugnis: ['#fdeadf', '#f6d2c6'], auto: ['#fbcfb4', '#fdeccf'], gym: ['#fbe8de', '#f3cfc4'], projekt: ['#fbeadf', '#f2d5d8'], glas: ['#fdeedd', '#f6d8c4'], studium: ['#f6cfc4', '#fdeed8'], home: ['#fbeeea', '#f6ddd6'], books: ['#fbe6dc', '#f3d6d8'], pottery: ['#f8ebe2', '#f0dcd4'], sky: ['#f9c9b4', '#fbe4ec'] }

/** A picture that gains its colour from the bottom up as the dream comes closer. */
export function DreamArt({ name, image, percent = 100, className = '' }: { name: ArtName; image?: string; percent?: number; className?: string }) {
  const id = useId()
  const picture = (key: string) => image
    ? <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
    : <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden><defs><linearGradient id={id + key} x2="0" y2="1"><stop stopColor={BACK[name][0]} /><stop offset="1" stopColor={BACK[name][1]} /></linearGradient></defs><Scene name={name} id={id + key} /></svg>
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/60 ${className}`}>
      {percent < 100 && <div className="absolute inset-0 opacity-70 grayscale-[.72] sepia-[.28]">{picture('a')}</div>}
      <div className="absolute inset-0 transition-[clip-path] duration-1000 ease-out" style={{ clipPath: `inset(${100 - percent}% 0 0 0)` }}>{picture('b')}</div>
      {percent > 0 && percent < 100 && <div className="absolute inset-x-0 h-0.5 bg-white/80 transition-[bottom] duration-1000 ease-out" style={{ bottom: `${percent}%` }} />}
    </div>
  )
}
