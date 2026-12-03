import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, Camera, Check, ChevronRight, Droplets, Eye, Leaf, NotebookPen, Pause, Play, RotateCcw, Shovel, Sprout, Sun, X } from 'lucide-react';
import { advanceDay, createGarden, Garden, observation, Pot, stage, STAGES } from './gardenModel';

type Entry = { day: number; text: string; stages: number[]; moisture: number[] };

function Plant({ pot, underground }: { pot: Pot; underground: boolean }) {
  const s = stage(pot), wilt = pot.moisture < 20 || pot.health < 35;
  const h = s === 0 ? 0 : 35 + pot.growth * 155;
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
    <ellipse cx="185" cy="255" rx="76" ry="15" fill={pot.moisture>85?'#463c31':'#674c34'}/>
    <ellipse cx="185" cy="258" rx="87" ry="22" fill="none" stroke="#dc946b" strokeWidth="9"/>
    {underground && <g>
      <path d="M110 269 L125 349 Q185 366 245 349 L260 269Z" fill={`url(#soil-${pot.id})`}/>
      {[0,1,2,3,4,5,6,7,8].map(i=><circle key={i} cx={125+(i*31)%118} cy={282+(i*19)%63} r="2" fill="#b38c67" opacity=".6"/>)}
      {pot.seeded && <>
        <ellipse cx="185" cy="278" rx={s>0?7:11} ry="7" transform="rotate(-25 185 278)" fill="#e1c19a"/>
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
  const [underground,setUnderground]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [panel,setPanel]=useState<'journal'|'guide'|null>(null);
  const [entries,setEntries]=useState<Entry[]>([]);
  const [message,setMessage]=useState('Chọn một chậu hoặc gieo cả hai để bắt đầu mùa trồng của bạn.');
  const pot=garden.pots[selected], started=garden.pots.some(p=>p.seeded);
  const updatePot=(fn:(p:Pot)=>Pot)=>setGarden(g=>({...g,pots:g.pots.map((p,i)=>i===selected?fn(p):p)}));
  const record=(g:Garden,text:string)=>setEntries(e=>[{day:g.day,text,stages:g.pots.map(stage),moisture:g.pots.map(p=>Math.round(p.moisture))},...e].slice(0,30));
  useEffect(()=>{
    if(!playing) return;
    const timer=window.setInterval(()=>setGarden(g=>advanceDay(g)),700);
    return ()=>window.clearInterval(timer);
  },[playing]);
  useEffect(()=>{if(garden.day>=90 || garden.pots.every(p=>!p.seeded||p.harvested||p.health===0))setPlaying(false);},[garden]);
  const seed=()=>{
    const next={...garden,pots:garden.pots.map(p=>({...p,seeded:true}))};
    setGarden(next);setMessage('Đã gieo hạt vào hai chậu. Chọn chậu B và đổi lịch tưới để thử một điều kiện khác.');record(next,'Gieo hạt đậu cô ve vào hai chậu.');
  };
  const reset=()=>{setPlaying(false);setGarden(createGarden());setEntries([]);setSelected(0);setMessage('Một mùa mới đã sẵn sàng. Bạn muốn thử điều gì khác?');};
  return <div className="garden-app">
    <header className="garden-header">
      <a className="garden-brand" href="/"><span className="brand-icon"><Sprout size={25}/></span><span>Vườn khám phá<small>PHÒNG THÍ NGHIỆM THIÊN NHIÊN</small></span></a>
      <div className="header-actions"><span className="prototype">Bản thử trải nghiệm</span><button aria-label="Góc giáo viên" onClick={()=>{setPlaying(false);setPanel('guide');}}><BookOpen size={17}/><span>Góc giáo viên</span></button></div>
    </header>
    <main>
      <div className="garden-intro"><div><div className="eyebrow"><span/> GIEO MỘT HẠT · KHÁM PHÁ MỘT THẾ GIỚI</div><h1>Một mùa làm nông<span>từ hạt giống đến quả đầu tiên.</span></h1><p>Chăm khu vườn của bạn. Thử một cách khác. Xem cây kể câu chuyện của mình.</p></div><div className="season-note"><Leaf size={24}/><span>Mùa trồng đầu tiên<strong>Đậu cô ve dạng bụi</strong></span></div></div>
      <div className="garden-layout">
        <section className="garden-workspace" aria-label="Khu vườn hai chậu">
          <div className="scene-toolbar"><div className="day-stamp"><Sun size={19}/><strong>Ngày {garden.day}</strong><span>trong khu vườn</span></div><button className={underground?'toggle active':'toggle'} aria-pressed={underground} onClick={()=>setUnderground(v=>!v)}><Eye size={17}/>{underground?'Đang nhìn dưới đất':'Nhìn dưới đất'}</button></div>
          <div className="garden-scene">
            <div className="sun-orb"/><div className="cloud cloud-one"/><div className="cloud cloud-two"/>
            <div className="landscape far"/><div className="landscape near"/><div className="garden-fence"/>
            <div className="garden-pots">{garden.pots.map((p,i)=><button key={p.id} className={`pot-choice ${selected===i?'selected':''}`} aria-pressed={selected===i} aria-label={`Chọn chậu ${p.id}`} onClick={()=>setSelected(i)}>
              <div className="pot-caption"><span>CHẬU {p.id}</span><strong>{p.seeded? p.harvested?'Đã thu hoạch':STAGES[stage(p)]:'Chờ gieo hạt'}</strong>{selected===i&&<span className="selected-mark"><Check size={12}/> Đang chăm</span>}</div>
              <Plant pot={p} underground={underground}/>
              <div className="pot-conditions"><span><Droplets size={14}/>{p.water} ml/ngày</span><span><Sun size={14}/>{p.light} giờ sáng</span></div>
            </button>)}</div>
            <div className="scene-ground"/><div className="ground-label"><Sprout size={16}/> Cùng giống hạt · Cùng đất · Nhiệt độ 25 °C</div>
          </div>
          <div className="timeline"><div className="timeline-track"/>{STAGES.map((label,i)=><div className={`timeline-stop ${pot.seeded&&stage(pot)>=i?'reached':''}`} key={label}><span>{i===0?<span className="seed-dot"/>:i===5?<Leaf size={17}/>:<Sprout size={17}/>}</span><small>{label}</small></div>)}</div>
          <div className="time-controls"><button className="play-button" disabled={!started||garden.day>=90} onClick={()=>setPlaying(v=>!v)}>{playing?<Pause size={18}/>:<Play size={18}/>} {playing?'Tạm dừng':'Cho thời gian chạy'}</button><button disabled={!started||garden.day>=90} onClick={()=>{setPlaying(false);setGarden(g=>advanceDay(g));}}>Qua 1 ngày <ChevronRight size={16}/></button><span>Thời gian mô phỏng</span><button className="icon-button" aria-label="Bắt đầu mùa mới" title="Bắt đầu mùa mới" onClick={reset}><RotateCcw size={18}/></button></div>
        </section>
        <aside className="garden-sidebar">
          <section className="care-panel"><div className="panel-heading"><span className="small-icon"><Shovel size={19}/></span><div><small>ĐẾN LƯỢT BẠN</small><h2>Chăm chậu {pot.id}</h2></div><span className="pot-token">{pot.id}</span></div>
            {!started?<div className="seed-invitation"><div className="seed-packet"><Sprout size={35}/><strong>ĐẬU CÔ VE</strong><small>Hạt giống cho mùa đầu tiên</small></div><p>Hai chậu giống nhau. Bạn sẽ chăm chúng giống hay khác nhau?</p><button className="primary-button" onClick={seed}><Sprout size={18}/> Gieo hạt vào hai chậu</button></div>:<>
            <label className="control-label" htmlFor="daily-water"><span><Droplets size={17}/> Lịch tưới mỗi ngày</span><strong>{pot.water} ml</strong></label>
            <input id="daily-water" type="range" min="0" max="120" step="30" value={pot.water} onChange={e=>updatePot(p=>({...p,water:Number(e.target.value)}))}/><div className="range-captions"><span>Không tưới</span><span>Tưới nhiều</span></div>
            <label className="control-label" htmlFor="daily-light"><span><Sun size={17}/> Ánh sáng mỗi ngày</span><strong>{pot.light} giờ</strong></label>
            <input id="daily-light" type="range" min="2" max="9" step="1" value={pot.light} onChange={e=>updatePot(p=>({...p,light:Number(e.target.value)}))}/><div className="range-captions"><span>Ít sáng</span><span>Nhiều sáng</span></div>
            <div className="moisture-label"><span>Độ ẩm đất trong mô hình</span><strong>{pot.moisture<20?'Khô':pot.moisture>85?'Sũng nước':'Ẩm'}</strong></div><div className="moisture-bar"><i style={{width:`${pot.moisture}%`,background:pot.moisture>85?'#467a9c':pot.moisture<20?'#bd8950':undefined}}/></div>
            <button className="water-button" disabled={pot.harvested||pot.health===0} onClick={()=>{updatePot(p=>({...p,moisture:Math.min(100,p.moisture+12)}));setMessage(`Vừa tưới thêm 30 ml cho chậu ${pot.id}. Hãy quan sát đất và xem lại sau một ngày.`);}}><Droplets size={18}/> Tưới thêm 30 ml</button>
            {stage(pot)===5&&!pot.harvested&&<button className="primary-button harvest" onClick={()=>{setPlaying(false);updatePot(p=>({...p,harvested:true}));record(garden,`Thu hoạch quả non ở chậu ${pot.id}.`);setMessage(`Bạn đã thu hoạch chậu ${pot.id}! Mở nhật ký để so sánh hai chậu.`);}}><Leaf size={18}/> Thu hoạch quả đậu</button>}
            </>}
          </section>
          <section className="observation-panel" aria-live="polite"><div><Eye size={19}/><h2>Bạn quan sát thấy gì?</h2></div><p>{observation(pot)}</p><button disabled={!started} onClick={()=>{setPlaying(false);record(garden,`Chậu ${pot.id}: ${observation(pot)} Lịch tưới ${pot.water} ml/ngày, ánh sáng ${pot.light} giờ/ngày.`);setMessage('Đã lưu quan sát của bạn vào nhật ký.');}}><Camera size={16}/> Lưu mốc quan sát</button></section>
          <button className="journal-link" onClick={()=>{setPlaying(false);setPanel('journal');}}><span><NotebookPen size={21}/><span>Nhật ký khu vườn<small>{entries.length} mốc đã lưu</small></span></span><ChevronRight size={19}/></button>
        </aside>
      </div>
      <div className="garden-bottom"><span className="status-message" role="status"><span/> {message}</span><button onClick={()=>{setPlaying(false);setPanel('guide');}}>Mang khu vườn về nhà <ArrowUpRight size={15}/></button></div>
      <div className="exploration-tip"><span><Sprout size={21}/></span><p><strong>Một gợi ý nhỏ</strong>Thử chỉ thay đổi một điều kiện giữa hai chậu. Bạn dự đoán điều gì sẽ khác sau vài ngày?</p><span className="lesson-tag">Khám phá khoa học · Lớp 4–5</span></div>
    </main>
    {panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className="garden-modal" role="dialog" aria-modal="true" aria-label={panel==='journal'?'Nhật ký khu vườn':'Góc giáo viên và trồng thật'} onClick={e=>e.stopPropagation()}><button autoFocus className="modal-close" aria-label="Đóng" onClick={()=>setPanel(null)} onKeyDown={e=>{if(e.key==='Escape')setPanel(null);}}><X size={21}/></button>
      {panel==='journal'?<><div className="eyebrow">TỪ NHỮNG ĐIỀU BẠN ĐÃ THỬ</div><h2>Nhật ký khu vườn</h2><p>Các mốc đã lưu trong mùa hiện tại. Thử kể lại điều gì đã thay đổi.</p>{entries.length===0?<p>Chưa có mốc quan sát. Gieo hạt và lưu một mốc đầu tiên nhé.</p>:entries.map((entry,i)=><article className="journal-entry" key={i}><strong>Ngày {entry.day}</strong><p>{entry.text}</p><div>{entry.stages.map((s,j)=><span key={j}>Chậu {j===0?'A':'B'} · {STAGES[s]} · Độ ẩm {entry.moisture[j]}%</span>)}</div></article>)}</>:<><div className="eyebrow">HỌC TỪ MỘT KHU VƯỜN NHỎ</div><h2>Quan sát trên màn hình.<br/>Thử trồng ngoài đời.</h2><h3>Mục tiêu của bản thử</h3><p>Nhận biết các giai đoạn từ hạt đến quả; so sánh ảnh hưởng của nước và ánh sáng. Bằng chứng học tập: học sinh thay một điều kiện, lưu hai mốc và diễn đạt sự khác nhau.</p><h3>Nối với sách trong wiki</h3><ul><li>TNXH 3, Kết nối tri thức: bài 13–14 về bộ phận và chức năng bộ phận thực vật.</li><li>Khoa học 4, Kết nối tri thức: bài 15 về điều kiện sống, bài 17 về chăm sóc cây.</li><li>Công nghệ 4, Kết nối tri thức: bài 3–6 về vật liệu, gieo và chăm cây hoa, cây cảnh. Trồng đậu lấy quả là vận dụng mở rộng.</li></ul><p>Đây là bản thử tập trung lớp 4–5; chưa triển khai nội dung chuyên sâu cho THCS/THPT. Dữ liệu wiki chủ yếu là mục lục, cần đối chiếu trang sách trước khi hoàn thiện giáo án.</p><h3>Gieo một chậu thật</h3><p>Cần: hạt đậu cô ve còn sức nảy mầm, đất trồng, chậu có lỗ thoát nước và nước sạch. Có thể dùng hộp thực phẩm cũ thay chậu; người lớn giúp tạo lỗ. Tùy chọn: cốc đong, thước, điện thoại chụp nhật ký. Rửa tay sau khi làm đất.</p><p>Đặt chậu ở vị trí phù hợp theo hướng dẫn trên gói hạt. Theo dõi đất trước khi tưới. So sánh cây thật với mô phỏng và ghi lại điểm khác nhau.</p><h3>Giới hạn mô hình</h3><p>Giả định cùng giống, đất đủ dinh dưỡng, chậu thoát nước và nhiệt độ 25 °C; chỉ thay nước và ánh sáng. Lịch tưới áp dụng tự động khi qua ngày. Lượng nước và ngày phát triển là quy ước cho chậu mô phỏng, không phải công thức tưới cây thật. Mô hình chưa mô phỏng sâu bệnh, biến thiên giữa các hạt hoặc chết do khô trước nảy mầm.</p><p>Hạt nảy mầm nhờ dự trữ trong hạt khi đủ ẩm, oxygen và nhiệt độ phù hợp; ánh sáng tác động đến phát triển sau nảy mầm. Đậu cô ve có khả năng tự thụ phấn. Không phải mọi hoa đều đậu quả ngoài đời.</p></>}
    </section></div>}
  </div>;
}
