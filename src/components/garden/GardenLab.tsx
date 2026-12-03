import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Camera, Check, ChevronRight, Droplets, Eye, Leaf, NotebookPen, Pause, Play, RotateCcw, Shovel, Sprout, Sun, X } from 'lucide-react';
import { advanceDay, createGarden, Garden, observation, Pot, stage, STAGES, WATER_TOOLS, waterPot, WaterTool } from './gardenModel';

type Entry = { day: number; text: string; stages: number[]; moisture: number[] };
type FarmerAction = 'idle' | 'seed' | 'water' | 'move' | 'harvest';

function WaterVessel({ tool }: { tool: WaterTool }) {
  return <svg viewBox="0 0 80 65" aria-hidden="true" className="water-vessel">
    {tool.id==='mist'?<><path d="M29 21 H50 L55 58 H24Z" fill="#9ec7b0" stroke="#497d67" strokeWidth="3"/><path d="M34 21 V12 H51 L61 16 V22 H46 V17 H40 V21" fill="#527d68"/><path d="M55 26 L61 32" stroke="#527d68" strokeWidth="4"/></>:tool.id==='cup'?<><path d="M17 19 H52 L48 55 H22Z" fill="#e6b56b" stroke="#b78444" strokeWidth="3"/><path d="M52 25 Q77 21 68 44 Q64 52 51 46" fill="none" stroke="#b78444" strokeWidth="5"/></>:tool.id==='can'?<><rect x="17" y="26" width="35" height="29" rx="7" fill="#76adbf"/><path d="M49 33 L67 18 L74 23 L51 47" fill="#76adbf"/><path d="M22 28 Q2 7 11 40" fill="none" stroke="#4c839a" strokeWidth="6"/><ellipse cx="71" cy="20" rx="9" ry="5" transform="rotate(-35 71 20)" fill="#4c839a"/></>:<><path d="M12 55 Q4 24 30 37 Q58 52 51 21" fill="none" stroke="#72955b" strokeWidth="10"/><path d="M42 12 L61 18 L58 31 L40 25Z" fill="#d69b55"/><path d="M55 14 L69 10 L73 17 L60 22Z" fill="#59798a"/></>}
  </svg>;
}

function GardenMap() {
  return <svg className="garden-map" viewBox="0 0 1400 650" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 185 Q250 90 470 180 T950 160 T1400 180 V650 H0Z" fill="#d0dfb4"/>
    <path d="M0 270 Q350 150 620 240 T1400 230 V650 H0Z" fill="#a9c788"/>
    <path d="M780 220 Q720 300 1050 480 L1160 650 H1430 L1170 460 Q820 300 900 220Z" fill="#e5d4ad"/>
    <ellipse cx="1235" cy="370" rx="125" ry="63" fill="#8ebdb5" stroke="#bdd5b0" strokeWidth="17"/>
    <path d="M1170 355 Q1220 345 1260 355 M1220 385 H1290" stroke="#c8e1cf" strokeWidth="5" fill="none"/>
    <g transform="translate(62 168)"><rect width="190" height="137" rx="4" fill="#e4bf8f"/><path d="M-20 0 L95 -72 L213 0Z" fill="#8b6650"/><path d="M-20 0 L95 -72 L109 -63 L0 5Z" fill="#a97a59"/><rect x="70" y="61" width="54" height="76" rx="3" fill="#84704e"/><rect x="19" y="30" width="35" height="36" fill="#b8d7cf" stroke="#f1d6ab" strokeWidth="6"/><path d="M0 137 H195" stroke="#b49b71" strokeWidth="9"/></g>
    {[1080,1190,1320].map((x,i)=><g key={x} transform={`translate(${x} ${175+i%2*25})`}><path d="M0 0 V90" stroke="#8d7853" strokeWidth="13"/><circle cy="-3" r="53" fill={i%2?'#6c9757':'#7da35e'}/><circle cx="-25" cy="-17" r="30" fill="#83aa64"/>{[[-22,-10],[15,12],[22,-24]].map(([a,b],j)=><circle key={j} cx={a} cy={b} r="6" fill="#deb568"/>)}</g>)}
    <g transform="translate(12 397)"><path d="M0 0 L246 -24 L330 130 L53 160Z" fill="#9f7755"/>{[0,1,2,3].map(i=><g key={i} transform={`translate(${35+i*52} ${11-i*5})`}><path d="M0 0 L50 111" stroke="#bc9366" strokeWidth="18"/>{[0,1,2,3].map(j=><g key={j} transform={`translate(${j*12} ${j*28})`}><ellipse rx="17" ry="7" transform="rotate(-30)" fill="#648c45"/><ellipse cx="9" cy="-5" rx="14" ry="7" transform="rotate(30)" fill="#91b65d"/></g>)}</g>)}</g>
    <path d="M0 324 H1400" stroke="#efe1b7" strokeWidth="8"/>{Array.from({length:28},(_,i)=><path key={i} d={`M${i*53} 302 V350`} stroke="#efe1b7" strokeWidth="9" strokeLinecap="round"/>)}
    {[300,980,1330,80].map((x,i)=><g key={x} transform={`translate(${x} ${555+i%2*38})`}><path d="M0 0 L-7 -15 M0 0 V-20 M0 0 L9 -13" stroke="#70984d" strokeWidth="3"/><circle cy="-22" r="5" fill="#f3dc8b"/></g>)}
  </svg>;
}

function Farmer({ selected, action, gender, tool }: { selected: number; action: FarmerAction; gender: 'boy'|'girl'; tool: WaterTool }) {
  return <div className={`farmer farmer-${action}`} style={{left:selected===0?'14%':'80%'}}>
    <div className="farmer-speech">{action==='seed'?'Gieo hạt nào!':action==='water'?'Mình đang tưới cây':action==='move'?'Đổi chỗ cho cây nhé':action==='harvest'?'Thu hoạch thôi!':`Mình chăm chậu ${selected===0?'A':'B'}`}</div>
    <svg viewBox="0 0 120 180" role="img" aria-label={`Nhân vật nông dân ${action==='water'?'đang tưới nước':action==='seed'?'đang gieo hạt':`ở chậu ${selected===0?'A':'B'}`}`}>
      <ellipse cx="57" cy="174" rx="40" ry="5" fill="#314b2e" opacity=".15"/>
      <g className="farmer-legs"><path d="M42 123 L39 159 M67 123 L72 159" stroke="#354f64" strokeWidth="17" strokeLinecap="round"/><path d="M39 162 H25 M72 162 H85" stroke="#684534" strokeWidth="12" strokeLinecap="round"/></g>
      <path d="M34 78 Q55 67 76 78 L80 124 Q55 138 29 124Z" fill="#f4c877"/>
      <path d="M36 80 L39 100 H69 L71 80 M36 99 L33 127 Q55 134 76 126 L73 99" fill="#688c9a" stroke="#557687" strokeWidth="3"/>
      <rect x="46" y="105" width="16" height="14" rx="3" fill="#90b0b5"/><circle cx="39" cy="98" r="2.5" fill="#fae7b1"/><circle cx="70" cy="98" r="2.5" fill="#fae7b1"/>
      <path d="M32 84 Q19 96 23 114" stroke="#f4c877" strokeWidth="12" fill="none" strokeLinecap="round"/><circle cx="23" cy="116" r="7" fill="#dba47b"/>
      <g className="farmer-arm"><path d="M77 84 Q92 92 92 109" stroke="#f4c877" strokeWidth="12" fill="none" strokeLinecap="round"/><circle cx="92" cy="111" r="7" fill="#dba47b"/>
        {action==='water'&&<g transform="translate(85 102) rotate(-22)"><rect x="0" y="0" width="26" height="22" rx="4" fill="#5d99aa"/><path d="M24 6 L38 -1 L42 3 L26 15" fill="#5d99aa"/><path d="M1 4 Q-12 -6 -8 13" fill="none" stroke="#5d99aa" strokeWidth="4"/></g>}
        {action==='seed'&&<g><ellipse cx="95" cy="120" rx="4" ry="6" fill="#bd8548"/><ellipse className="falling-seed" cx="98" cy="132" rx="3" ry="5" fill="#bd8548"/></g>}
        {action==='harvest'&&<path d="M89 117 Q77 139 96 149 Q109 133 96 117" fill="#75a148" stroke="#486d30" strokeWidth="2"/>}
      </g>
      <rect x="47" y="63" width="17" height="17" rx="6" fill="#dba47b"/><ellipse cx="56" cy="46" rx="26" ry="29" fill="#e9b98d"/>
      {gender==='girl'&&<><path d="M30 36 Q18 58 29 83 L39 69 V35 M80 36 Q93 58 82 83 L73 69 V35" fill="#554333"/><circle cx="29" cy="76" r="4" fill="#b88e66"/><circle cx="82" cy="76" r="4" fill="#b88e66"/></>}
      <path d="M31 37 Q32 10 56 15 Q79 14 81 39 L73 29 Q51 37 35 29Z" fill="#554333"/>
      <ellipse cx="55" cy="23" rx="43" ry="9" fill="#d4ab5d"/><path d="M29 21 Q30 -5 55 -4 Q79 -3 82 21" fill="#e9c67c"/><path d="M30 15 Q55 22 80 15" fill="none" stroke="#8c7149" strokeWidth="5"/>
      <circle cx="46" cy="46" r="2.5" fill="#4c4134"/><circle cx="65" cy="46" r="2.5" fill="#4c4134"/><path d="M48 57 Q56 64 64 56" stroke="#8f5b45" strokeWidth="2.5" fill="none" strokeLinecap="round"/><circle cx="37" cy="54" r="4" fill="#d58d71" opacity=".5"/>
    </svg>
    {action==='water'&&<div className={`farmer-tool farmer-tool-${tool.id}`}><WaterVessel tool={tool}/></div>}
    <span className="farmer-name">Bạn nông dân · {gender==='boy'?'Nam':'Nữ'}</span>
  </div>;
}

function Plant({ pot, underground }: { pot: Pot; underground: boolean }) {
  const s = stage(pot), wilt = pot.moisture < 20 || pot.health < 35;
  const h = s === 0 ? 0 : 35 + pot.growth * 155;
  const soilColor = pot.moisture < 20 ? '#b38a59' : pot.moisture > 85 ? '#463c31' : '#674c34';
  const stem = pot.health === 0 ? '#a58b59' : '#477e36';
  return <svg className="plant-illustration" viewBox="0 0 370 395" role="img" aria-label={`Chậu ${pot.id}: ${pot.seeded ? STAGES[s] : 'chưa gieo hạt'}${underground ? ', đang xem rễ dưới đất' : ''}`}>
    <defs>
      <linearGradient id={`pot-${pot.id}`} x1="0" x2="1"><stop stopColor="#ba603e"/><stop offset=".45" stopColor="#df9568"/><stop offset="1" stopColor="#b85e3f"/></linearGradient>
      <linearGradient id={`soil-${pot.id}`} x2="0" y2="1"><stop stopColor="#644634"/><stop offset="1" stopColor="#987052"/></linearGradient>
    </defs>
    <ellipse cx="186" cy="375" rx="105" ry="12" fill="#294a2a" opacity=".12"/>
    {pot.seeded && <g className="living-plant" style={{ transformOrigin: '185px 252px', transform: wilt ? 'rotate(8deg)' : undefined }}>
      {s > 0 && <>
        <path d={`M185 258 Q${wilt ? 165 : 178} ${250-h*.5} 185 ${252-h}`} fill="none" stroke={stem} strokeWidth={5+s*.5} strokeLinecap="round"/>
        {Array.from({length: Math.min(8, s*2)}).map((_,i) => {
          const side=i%2 ? 1 : -1, y=244-(i+1)*h/(Math.min(8,s*2)+1), x=185+side*(27+(i%3)*5);
          return <g key={i} transform={`translate(185 ${y}) rotate(${wilt ? side*18 : 0})`}>
            <path d={`M0 0 Q${side*14} -10 ${side*25} -17`} stroke={stem} strokeWidth="3" fill="none"/>
            <ellipse cx={x-185} cy="-20" rx={s<2?17:25} ry={s<2?9:13} transform={`rotate(${-side*28} ${x-185} -20)`} fill={pot.health===0?'#9b8c51':i%3===0?'#81ae48':'#548e42'}/>
            <path d={`M${side*15} -12 L${side*48} -29`} stroke="#c8dc8c" strokeWidth="1" opacity=".6"/>
          </g>;
        })}
        {s>=4 && [0,1,2].map(i=><g key={i} transform={`translate(${i%2?218:152} ${252-h+27+i*29})`}>
          <path d={`M0 0 L${i%2?-32:32} 12`} stroke={stem} strokeWidth="2"/>
          {s===4 ? <><ellipse cx="-5" cy="-3" rx="8" ry="6" fill="#fff5f4"/><ellipse cx="5" cy="-3" rx="8" ry="6" fill="#e7c3dd"/><ellipse cy="5" rx="6" ry="7" fill="#fffaf3"/><circle r="3" fill="#e4b64e"/></> : !pot.harvested && <><path d="M0 -5 C-15 12 -11 36 -2 49 C9 30 10 9 0 -5" fill="#6a9e38" stroke="#456f29" strokeWidth="2"/><path d="M0 0 Q-5 22 -2 42" fill="none" stroke="#accb65" strokeWidth="2"/></>}
        </g>)}
      </>}
    </g>}
    <path d="M100 260 L118 356 Q185 380 252 356 L270 260Z" fill={`url(#pot-${pot.id})`}/>
    <path d="M119 278 L132 349" stroke="#efb48c" strokeWidth="5" opacity=".45"/>
    <ellipse cx="185" cy="260" rx="85" ry="21" fill="#a95739"/>
    <ellipse className="soil-surface" cx="185" cy="255" rx="76" ry="15" fill={soilColor}/>
    <ellipse cx="185" cy="258" rx="87" ry="22" fill="none" stroke="#dc946b" strokeWidth="9"/>
    {underground && <g>
      <path className="soil-surface" d="M110 269 L125 349 Q185 366 245 349 L260 269Z" fill={soilColor}/>
      {[0,1,2,3,4,5,6,7,8].map(i=><circle key={i} cx={125+(i*31)%118} cy={282+(i*19)%63} r="2" fill="#b38c67" opacity=".6"/>)}
      {pot.seeded && <>
        <ellipse cx="185" cy="278" rx={s>0?7:11+pot.germination*1.8} ry={7+Math.min(3,pot.germination)} transform="rotate(-25 185 278)" fill="#e1c19a"/>
        {s===0&&pot.germination>0&&<path d={`M185 280 Q177 291 185 ${289+pot.germination*7}`} stroke="#f5e3b6" strokeWidth="3" fill="none"/>}
        {s>0 && <g stroke="#ead4a7" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d={`M185 264 Q176 294 188 ${Math.min(350,290+s*12)}`}/>
          {Array.from({length:s+2}).map((_,i)=><path key={i} d={`M184 ${283+i*8} Q${i%2?210:160} ${290+i*7} ${i%2?216+i*3:157-i*2} ${302+i*7}`}/>)}
        </g>}
      </>}
    </g>}
    {!underground && pot.seeded && s===0 && <><path d="M181 251 l5 -4 l4 4" fill="none" stroke="#b99560" strokeWidth="2"/><path d="M176 250 q10 5 20 0" fill="none" stroke="#493426" strokeWidth="2"/></>}
    <rect x="158" y="314" width="54" height="30" rx="7" fill="#f8e9ce" transform="rotate(-3 185 329)"/>
    <text x="185" y="335" textAnchor="middle" fill="#805438" fontSize="18" fontWeight="700">{pot.id}</text>
    {pot.moisture>85 && <path d="M120 273 Q185 283 250 273" stroke="#83b8c0" strokeWidth="4" fill="none"/>}
  </svg>;
}

export function GardenLab() {
  const [garden,setGarden]=useState<Garden>(createGarden);
  const [selected,setSelected]=useState(0);
  const [underground,setUnderground]=useState(true);
  const [playing,setPlaying]=useState(false);
  const [panel,setPanel]=useState<'journal'|'guide'|null>(null);
  const [entries,setEntries]=useState<Entry[]>([]);
  const [message,setMessage]=useState('Bạn là người nông dân. Chọn chậu A rồi bấm Gieo hạt để bắt đầu.');
  const [gender,setGender]=useState<'boy'|'girl'>('boy');
  const [toolIndex,setToolIndex]=useState(2);
  const [repeat,setRepeat]=useState(true);
  const [action,setAction]=useState<FarmerAction>('idle');
  const [actionPot,setActionPot]=useState(0);
  const [before,setBefore]=useState<Garden|null>(null);
  const actionTimer=useRef<number>();
  const tool=WATER_TOOLS[toolIndex];
  const perform=(next:FarmerAction)=>{window.clearTimeout(actionTimer.current);setActionPot(selected);setAction(next);actionTimer.current=window.setTimeout(()=>setAction('idle'),2000);};
  useEffect(()=>()=>window.clearTimeout(actionTimer.current),[]);
  const pot=garden.pots[selected], started=garden.pots.some(p=>p.seeded);
  const updatePot=(fn:(p:Pot)=>Pot)=>setGarden(g=>({...g,pots:g.pots.map((p,i)=>i===selected?fn(p):p)}));
  const record=(g:Garden,text:string)=>setEntries(e=>[{day:g.day,text,stages:g.pots.map(stage),moisture:g.pots.map(p=>Math.round(p.moisture))},...e].slice(0,30));
  useEffect(()=>{
    if(!playing) return;
    const timer=window.setInterval(()=>setGarden(g=>advanceDay(g)),700);
    return ()=>window.clearInterval(timer);
  },[playing]);
  useEffect(()=>{if(garden.day>=90 || garden.pots.every(p=>!p.seeded||p.harvested||p.health===0))setPlaying(false);},[garden]);
  const seed=(index=selected)=>{
    window.clearTimeout(actionTimer.current);setSelected(index);setActionPot(index);setAction('seed');actionTimer.current=window.setTimeout(()=>setAction('idle'),2000);setBefore(garden);
    const next={...garden,pots:garden.pots.map((p,i)=>i===index?{...p,seeded:true}:p)};
    setGarden(next);setMessage(`Bạn đã gieo hạt vào chậu ${garden.pots[index].id}. Chọn dụng cụ rồi bấm Tưới để chăm hạt.`);record(next,`Gieo hạt đậu cô ve vào chậu ${garden.pots[index].id}.`);
  };
  const water=()=>{
    setPlaying(false);setBefore(garden);perform('water');updatePot(p=>waterPot(p,tool.amount,repeat));
    setMessage(`${tool.name} vừa tưới ${tool.amount} ml vào chậu ${pot.id}. Hôm nay đã tưới ${pot.wateredToday+tool.amount} ml. Hãy nhìn màu đất rồi quan sát sau vài ngày.`);
  };
  const waitDays=(days:number)=>{
    window.clearTimeout(actionTimer.current);setAction('idle');setPlaying(false);setBefore(garden);let next=garden;
    for(let i=0;i<days;i++) next=advanceDay(next);
    setGarden(next);setMessage(`Đã qua ${next.day-garden.day} ngày. Chậu ${pot.id}: ${observation(next.pots[selected])}`);
    record(next,`Quan sát sau ${next.day-garden.day} ngày. Chậu A: ${STAGES[stage(next.pots[0])]}; chậu B: ${STAGES[stage(next.pots[1])]}.`);
  };
  const reset=()=>{window.clearTimeout(actionTimer.current);setAction('idle');setPlaying(false);setBefore(null);setGarden(createGarden());setEntries([]);setSelected(0);setMessage('Một mùa mới đã sẵn sàng. Chọn chậu và gieo hạt nhé.');};
  return <div className="garden-app">
    <header className="garden-header">
      <a className="garden-brand" href="/"><span className="brand-icon"><Sprout size={25}/></span><span>Vườn khám phá<small>PHÒNG THÍ NGHIỆM THIÊN NHIÊN</small></span></a>
      <div className="header-actions"><span className="prototype">Bản thử trải nghiệm</span><button aria-label="Góc giáo viên" onClick={()=>{setPlaying(false);setPanel('guide');}}><BookOpen size={17}/><span>Góc giáo viên</span></button></div>
    </header>
    <main>
      <div className="garden-intro"><div><div className="eyebrow"><span/> BẠN LÀ NGƯỜI NÔNG DÂN</div><h1>Một mùa làm nông<span>từ hạt giống đến quả đầu tiên.</span></h1></div><fieldset className="character-picker"><legend>Chọn nhân vật của bạn</legend><button aria-pressed={gender==='boy'} onClick={()=>setGender('boy')}><span aria-hidden="true">👨‍🌾</span> Nam {gender==='boy'&&<Check size={16}/>}</button><button aria-pressed={gender==='girl'} onClick={()=>setGender('girl')}><span aria-hidden="true">👩‍🌾</span> Nữ {gender==='girl'&&<Check size={16}/>}</button></fieldset></div>
      <div className="mission-strip"><span><b>1</b> Chọn chậu & gieo hạt</span><ChevronRight size={17}/><span><b>2</b> Chọn bình & tưới nước</span><ChevronRight size={17}/><span><b>3</b> Chờ vài ngày & so sánh</span></div>
      <div className="garden-layout">
        <section className="garden-workspace" aria-label="Khu vườn hai chậu">
          <div className="scene-toolbar"><div className="day-stamp"><Sun size={19}/><strong>Ngày {garden.day}</strong><span>trong khu vườn</span></div><button className={underground?'toggle active':'toggle'} aria-pressed={underground} onClick={()=>setUnderground(v=>!v)}><Eye size={17}/>{underground?'Đang nhìn dưới đất':'Nhìn dưới đất'}</button></div>
          <div className="garden-scene">
            <GardenMap/>
            <div className="map-action-dock"><strong>Chậu {pot.id}</strong>{!pot.seeded?<button onClick={()=>seed()}><Sprout size={18}/> Gieo hạt tại đây</button>:<><select aria-label="Dụng cụ tưới trên bản đồ" value={toolIndex} disabled={action==='water'} onChange={e=>setToolIndex(Number(e.target.value))}>{WATER_TOOLS.map((item,i)=><option key={item.id} value={i}>{item.name} · {item.amount} ml/lượt</option>)}</select><button disabled={pot.harvested||pot.health===0||action==='water'} onClick={water}><Droplets size={18}/> Tưới {tool.amount} ml</button><span>Đã tưới: <b>{pot.wateredToday} ml</b><small>{repeat?`Khi chờ: lặp lại ${pot.water} ml/ngày`:'Tưới thủ công từng ngày'}</small></span></>}</div>
            <div className="sun-orb"/><div className="cloud cloud-one"/><div className="cloud cloud-two"/>
            <span className="map-sign shed-sign">Kho dụng cụ</span><span className="map-sign orchard-sign">Vườn cây ăn quả</span><span className="map-sign beds-sign">Luống rau</span>
            <div className="garden-pots">{garden.pots.map((p,i)=><button key={p.id} className={`pot-choice ${selected===i?'selected':''}`} aria-pressed={selected===i} aria-label={`Chọn chậu ${p.id}`} onClick={()=>{if(!p.seeded)seed(i);else setSelected(i);}}>
              <div className="pot-caption"><span>CHẬU {p.id}</span><strong>{p.seeded? p.harvested?'Đã thu hoạch':STAGES[stage(p)]:'Chạm để gieo hạt'}</strong>{selected===i&&<span className="selected-mark"><Check size={12}/> Đang chăm</span>}</div>
              <Plant pot={p} underground={underground}/>
              {p.light<4&&<div className="shade-canopy"><span>HIÊN RÂM</span></div>}
              {p.light>=4&&<div className="sun-patch"/>}
              {action==='water'&&actionPot===i&&<div className={`watering-stream stream-${tool.id}`} aria-label={`Đang tưới ${tool.amount} ml`}>{Array.from({length:tool.id==='mist'?12:tool.id==='hose'?22:tool.id==='can'?16:7},(_,j)=><i key={j} style={{left:`${30+j%5*8}%`,animationDelay:`${j*.045}s`}}/>)}</div>}
              <div className="pot-conditions"><span><Droplets size={14}/>{p.water>0?`${p.water} ml/ngày`:`Đã tưới ${p.wateredToday} ml`}</span><span><Sun size={14}/>{p.light} giờ sáng</span></div>
            </button>)}</div>
            <Farmer selected={action==='idle'?selected:actionPot} action={action} gender={gender} tool={tool}/>
            <div className="scene-ground"/><div className="ground-label"><Sprout size={16}/> Cùng giống hạt · Cùng đất · Nhiệt độ 25 °C</div>
          </div>
          <div className="timeline"><div className="timeline-track"/>{STAGES.map((label,i)=><div className={`timeline-stop ${pot.seeded&&stage(pot)>=i?'reached':''}`} key={label}><span>{i===0?<span className="seed-dot"/>:i===5?<Leaf size={17}/>:<Sprout size={17}/>}</span><small>{label}</small></div>)}</div>
          <div className="time-controls"><button className="play-button" disabled={!started||garden.day>=90} onClick={()=>waitDays(5)}><Eye size={18}/> Quan sát sau 5 ngày</button><button disabled={!started||garden.day>=90} onClick={()=>waitDays(1)}>Qua 1 ngày <ChevronRight size={16}/></button><button aria-label={playing?'Tạm dừng thời gian':'Theo dõi tự động'} disabled={!started||garden.day>=90} onClick={()=>{setBefore(garden);setPlaying(v=>!v);}}>{playing?<Pause size={18}/>:<Play size={18}/>}</button><span>Ngày {garden.day} / 90</span><button className="icon-button" aria-label="Bắt đầu mùa mới" title="Bắt đầu mùa mới" onClick={reset}><RotateCcw size={18}/></button></div>
          {before&&<div className="change-comparison"><div className="comparison-heading"><Camera size={18}/><strong>Chậu {pot.id} thay đổi thế nào?</strong><span>Ngày {before.day} → ngày {garden.day}</span></div><div className="comparison-images"><div><Plant pot={before.pots[selected]} underground={underground}/><span>Trước · {before.pots[selected].seeded?STAGES[stage(before.pots[selected])]:'Chưa gieo'}</span></div><ChevronRight size={25}/><div><Plant pot={pot} underground={underground}/><span>Bây giờ · {pot.seeded?STAGES[stage(pot)]:'Chưa gieo'}</span></div></div><p>Đất: {Math.round(before.pots[selected].moisture)}% → {Math.round(pot.moisture)}% độ ẩm mô phỏng · Lịch tưới: {pot.water} ml/ngày</p></div>}
        </section>
        <aside className="garden-sidebar">
          <section className="care-panel"><div className="panel-heading"><span className="small-icon"><Shovel size={19}/></span><div><small>ĐẾN LƯỢT BẠN</small><h2>Chăm chậu {pot.id}</h2></div><span className="pot-token">{pot.id}</span></div>
            {!pot.seeded?<div className="seed-invitation"><div className="seed-packet"><Sprout size={35}/><strong>ĐẬU CÔ VE</strong><small>Hạt giống cho mùa đầu tiên</small></div><p>Bấm vào chậu trên bản đồ hoặc nút bên dưới để gieo hạt.</p><button className="primary-button" onClick={()=>seed()}><Sprout size={18}/> Gieo hạt vào chậu {pot.id}</button></div>:<>
            <fieldset className="tool-picker"><legend>Chọn dụng cụ tưới</legend><div>{WATER_TOOLS.map((item,i)=><button key={item.id} disabled={action==='water'} aria-pressed={toolIndex===i} onClick={()=>setToolIndex(i)}><WaterVessel tool={item}/><strong>{item.name}</strong><span>{item.amount} ml / lượt</span></button>)}</div></fieldset>
            <button className="water-button primary-button" disabled={pot.harvested||pot.health===0||action==='water'} onClick={water}><Droplets size={19}/> Tưới một lượt · {tool.amount} ml</button>
            <div className="water-totals"><span>Đã tưới hôm nay<strong>{pot.wateredToday} ml</strong></span><span>Lượng mỗi lượt<strong>{tool.amount} ml</strong></span></div>
            <label className="repeat-watering"><input type="checkbox" checked={repeat} onChange={e=>{setRepeat(e.target.checked);setGarden(g=>({...g,pots:g.pots.map(p=>({...p,water:e.target.checked?p.wateredToday:0}))}));}}/><span>Lặp lại lượng đã tưới mỗi ngày khi chờ<small>Chậu {pot.id}: {pot.water} ml/ngày</small></span></label>
            <fieldset className="location-picker"><legend>Đặt chậu ở đâu?</legend><button aria-pressed={pot.light===6} onClick={()=>{setBefore(garden);perform('move');updatePot(p=>({...p,light:6}));setMessage(`Bạn đã đặt chậu ${pot.id} ở vườn nắng: 6 giờ sáng/ngày. Cây cần thời gian để phản ứng.`);}}><Sun size={18}/> Vườn nắng <small>6 giờ sáng</small></button><button aria-pressed={pot.light===2} onClick={()=>{setBefore(garden);perform('move');updatePot(p=>({...p,light:2}));setMessage(`Bạn đã đặt chậu ${pot.id} dưới hiên râm: 2 giờ sáng/ngày. Hãy chờ rồi so sánh.`);}}><Shovel size={18}/> Hiên râm <small>2 giờ sáng</small></button></fieldset>
            <div className="moisture-label"><span>Độ ẩm đất trong mô hình</span><strong>{pot.moisture<20?'Khô':pot.moisture>85?'Sũng nước':'Ẩm'}</strong></div><div className="moisture-bar"><i style={{width:`${pot.moisture}%`,background:pot.moisture>85?'#467a9c':pot.moisture<20?'#bd8950':undefined}}/></div>
            {stage(pot)===5&&!pot.harvested&&<button className="primary-button harvest" onClick={()=>{perform('harvest');setPlaying(false);setBefore(garden);updatePot(p=>({...p,harvested:true}));record(garden,`Thu hoạch quả non ở chậu ${pot.id}.`);setMessage(`Bạn đã thu hoạch chậu ${pot.id}! Mở nhật ký để so sánh hai chậu.`);}}><Leaf size={18}/> Thu hoạch quả đậu</button>}
            </>}
          </section>
          <section className="observation-panel" aria-live="polite"><div><Eye size={19}/><h2>Bạn quan sát thấy gì?</h2></div><p>{observation(pot)}</p><button disabled={!started} onClick={()=>{setPlaying(false);record(garden,`Chậu ${pot.id}: ${observation(pot)} Lịch tưới ${pot.water} ml/ngày, ánh sáng ${pot.light} giờ/ngày.`);setMessage('Đã lưu quan sát của bạn vào nhật ký.');}}><Camera size={16}/> Lưu mốc quan sát</button></section>
          <button className="journal-link" onClick={()=>{setPlaying(false);setPanel('journal');}}><span><NotebookPen size={21}/><span>Nhật ký khu vườn<small>{entries.length} mốc đã lưu</small></span></span><ChevronRight size={19}/></button>
        </aside>
      </div>
      <div className="garden-bottom"><span className="status-message" role="status"><span/> {message}</span><button onClick={()=>{setPlaying(false);setPanel('guide');}}>Mang khu vườn về nhà <ArrowUpRight size={15}/></button></div>
      <div className="exploration-tip"><span><Sprout size={21}/></span><p><strong>Thử đổi bình, giữ nguyên tổng lượng nước</strong>Hai lượt ca tưới có bằng một lượt bình hoa sen không? Hãy thử rồi so sánh hai chậu sau vài ngày.</p><span className="lesson-tag">Khám phá khoa học · Lớp 4–5</span></div>
    </main>
    {panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className="garden-modal" role="dialog" aria-modal="true" aria-label={panel==='journal'?'Nhật ký khu vườn':'Góc giáo viên và trồng thật'} onClick={e=>e.stopPropagation()}><button autoFocus className="modal-close" aria-label="Đóng" onClick={()=>setPanel(null)} onKeyDown={e=>{if(e.key==='Escape')setPanel(null);}}><X size={21}/></button>
      {panel==='journal'?<><div className="eyebrow">TỪ NHỮNG ĐIỀU BẠN ĐÃ THỬ</div><h2>Nhật ký khu vườn</h2><p>Các mốc đã lưu trong mùa hiện tại. Thử kể lại điều gì đã thay đổi.</p>{entries.length===0?<p>Chưa có mốc quan sát. Gieo hạt và lưu một mốc đầu tiên nhé.</p>:entries.map((entry,i)=><article className="journal-entry" key={i}><strong>Ngày {entry.day}</strong><p>{entry.text}</p><div>{entry.stages.map((s,j)=><span key={j}>Chậu {j===0?'A':'B'} · {STAGES[s]} · Độ ẩm {entry.moisture[j]}%</span>)}</div></article>)}</>:<><div className="eyebrow">HỌC TỪ MỘT KHU VƯỜN NHỎ</div><h2>Quan sát trên màn hình.<br/>Thử trồng ngoài đời.</h2><h3>Mục tiêu của bản thử</h3><p>Nhận biết các giai đoạn từ hạt đến quả; so sánh ảnh hưởng của nước và ánh sáng. Bằng chứng học tập: học sinh thay một điều kiện, lưu hai mốc và diễn đạt sự khác nhau.</p><h3>Nối với sách trong wiki</h3><ul><li>TNXH 3, Kết nối tri thức: bài 13–14 về bộ phận và chức năng bộ phận thực vật.</li><li>Khoa học 4, Kết nối tri thức: bài 15 về điều kiện sống, bài 17 về chăm sóc cây.</li><li>Công nghệ 4, Kết nối tri thức: bài 3–6 về vật liệu, gieo và chăm cây hoa, cây cảnh. Trồng đậu lấy quả là vận dụng mở rộng.</li></ul><p>Đây là bản thử tập trung lớp 4–5; chưa triển khai nội dung chuyên sâu cho THCS/THPT. Dữ liệu wiki chủ yếu là mục lục, cần đối chiếu trang sách trước khi hoàn thiện giáo án.</p><h3>Gieo một chậu thật</h3><p>Cần: hạt đậu cô ve còn sức nảy mầm, đất trồng, chậu có lỗ thoát nước và nước sạch. Có thể dùng hộp thực phẩm cũ thay chậu; người lớn giúp tạo lỗ. Tùy chọn: cốc đong, thước, điện thoại chụp nhật ký. Rửa tay sau khi làm đất.</p><p>Đặt chậu ở vị trí phù hợp theo hướng dẫn trên gói hạt. Theo dõi đất trước khi tưới. So sánh cây thật với mô phỏng và ghi lại điểm khác nhau.</p><h3>Giới hạn mô hình</h3><p>Giả định cùng giống, đất đủ dinh dưỡng, chậu thoát nước và nhiệt độ 25 °C; chỉ thay nước và ánh sáng. Học sinh chọn dụng cụ tưới 10, 30, 60 hoặc 120 ml mỗi lượt. Lượng nước được cộng dồn; khi bật lặp lại, tổng lượng đã tưới được dùng làm lịch tưới cho các ngày chờ. Các mức này là quy ước của dụng cụ mô phỏng; ngoài đời lưu lượng còn phụ thuộc kích thước bình, đầu vòi, áp lực và thời gian tưới. Lượng nước và ngày phát triển là quy ước cho chậu mô phỏng, không phải công thức tưới cây thật. Mô hình chưa mô phỏng sâu bệnh, biến thiên giữa các hạt hoặc chết do khô trước nảy mầm.</p><p>Hạt nảy mầm nhờ dự trữ trong hạt khi đủ ẩm, oxygen và nhiệt độ phù hợp; ánh sáng tác động đến phát triển sau nảy mầm. Đậu cô ve có khả năng tự thụ phấn. Không phải mọi hoa đều đậu quả ngoài đời.</p></>}
    </section></div>}
  </div>;
}
