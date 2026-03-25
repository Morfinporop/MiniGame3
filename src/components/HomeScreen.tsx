import { useState, useEffect, useRef } from 'react';
import { IconUser, IconPlay, IconArrowRight, IconTimer, IconRefresh, IconWifi, IconWifiOff, IconStar, IconZap, IconUsers, IconPalette } from './Icons';
import MiniGames from './MiniGames';

const AVATARS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&backgroundColor=880e4f',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Luna&backgroundColor=4a148c',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Milo&backgroundColor=b71c1c',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Nova&backgroundColor=1a237e',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Pixel&backgroundColor=004d40',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Blaze&backgroundColor=e65100',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Storm&backgroundColor=37474f',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Neon&backgroundColor=6a1b9a',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Comet&backgroundColor=0277bd',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Vega&backgroundColor=558b2f',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Cyber&backgroundColor=4e342e',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Echo&backgroundColor=283593',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Frost&backgroundColor=00838f',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Ghost&backgroundColor=424242',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Titan&backgroundColor=6a1b9a',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Quasar&backgroundColor=c62828',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Aurora&backgroundColor=ad1457',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Nebula&backgroundColor=311b92',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Phoenix&backgroundColor=bf360c',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Orion&backgroundColor=1b5e20',
];

interface Props {
  onCreate: (name: string, avatar: string, roundTime: number, totalRounds: number) => void;
  onJoin: (code: string, name: string, avatar: string) => void;
  connected: boolean;
}

const HOW_TO = [
  {
    img: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=220&fit=crop&auto=format',
    title: 'Пиши фразу',
    desc: 'Придумай любую фразу — чем безумнее, тем веселее!',
    num: '01',
    color: '#e91e8c',
  },
  {
    img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=220&fit=crop&auto=format',
    title: 'Рисуй',
    desc: 'Нарисуй то что написал предыдущий игрок за отведённое время',
    num: '02',
    color: '#7b1fa2',
  },
  {
    img: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=400&h=220&fit=crop&auto=format',
    title: 'Смейся!',
    desc: 'Раскрой цепочки и смотри как всё превращается в хаос',
    num: '03',
    color: '#c62828',
  },
];

const FEATURES = [
  { icon: <IconZap size={15} />, text: 'До 10 игроков' },
  { icon: <IconTimer size={15} />, text: 'Настраиваемое время' },
  { icon: <IconRefresh size={15} />, text: 'До 10 раундов' },
  { icon: <IconStar size={15} />, text: 'Мини-игры' },
];

export default function HomeScreen({ onCreate, onJoin, connected }: Props) {
  const [tab, setTab]               = useState<'create' | 'join'>('create');
  const [name, setName]             = useState('');
  const [avatar, setAvatar]         = useState(AVATARS[0]);
  const [code, setCode]             = useState('');
  const [roundTime, setRoundTime]   = useState(60);
  const [totalRounds, setTotalRounds] = useState(4);
  const [showAvatars, setShowAvatars] = useState(false);
  const [showMiniGames, setShowMiniGames] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const particlesRef = useRef<HTMLDivElement>(null);

  // Floating particles
  useEffect(() => {
    const container = particlesRef.current;
    if (!container) return;
    const colors = ['#c2185b','#7b1fa2','#e91e8c','#880e4f','#4a148c'];
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      const size = Math.random() * 4 + 2;
      p.style.cssText = `
        position:absolute;
        width:${size}px; height:${size}px;
        border-radius:50%;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        left:${Math.random()*100}%;
        top:${Math.random()*100}%;
        opacity:${Math.random()*0.4+0.1};
        animation:float ${Math.random()*5+4}s ease-in-out infinite;
        animation-delay:${Math.random()*5}s;
        pointer-events:none;
      `;
      container.appendChild(p);
    }
    return () => { while (container.firstChild) container.removeChild(container.firstChild); };
  }, []);

  const handleCreate = () => { if (!name.trim()) return; onCreate(name.trim(), avatar, roundTime, totalRounds); };
  const handleJoin   = () => { if (!name.trim() || !code.trim()) return; onJoin(code.trim().toUpperCase(), name.trim(), avatar); };

  return (
    <div className="min-h-screen relative overflow-x-hidden flex flex-col items-center">

      {/* ── МНОГОСЛОЙНЫЙ ФОН ── */}
      <div className="page-bg">
        <div className="page-bg::before" />
        <div className="page-bg-img1" />
        <div className="page-bg-img2" />
        <div className="page-bg-img3" />
        <div className="page-bg-stripes" />
        <div className="page-bg-dots" />
        <div className="page-bg-vignette" />
        {/* Ambient blobs */}
        <div className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full blur-[160px] animate-blob"
          style={{ background: 'radial-gradient(circle, rgba(194,24,91,0.28) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full blur-[140px] animate-blob animation-delay-3000"
          style={{ background: 'radial-gradient(circle, rgba(123,31,162,0.28) 0%, transparent 70%)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] animate-blob animation-delay-5000"
          style={{ background: 'radial-gradient(circle, rgba(74,0,60,0.2) 0%, transparent 70%)' }} />
      </div>

      {/* Floating particles */}
      <div ref={particlesRef} className="fixed inset-0 z-0 pointer-events-none" />

      {/* ── CONTENT ── */}
      <div className="relative z-10 w-full flex flex-col items-center px-4 pt-10 pb-16">

        {/* ── LOGO ── */}
        <div className="mb-8 text-center animate-slide-up flex flex-col items-center">
          {/* Spider-Man Logo */}
          <div className="relative mb-5 flex justify-center">
            {/* Glow ring */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-28 h-28 rounded-full blur-3xl animate-glow-pulse"
                style={{ background: 'radial-gradient(circle, rgba(194,24,91,0.7) 0%, rgba(123,31,162,0.4) 60%, transparent 80%)' }} />
            </div>
            {/* Spinning border */}
            <div className="absolute w-[110px] h-[110px] rounded-full border-2 border-dashed animate-spin-slow"
              style={{ borderColor: 'rgba(194,24,91,0.25)' }} />
            {/* Logo image */}
            <div className="relative w-24 h-24 rounded-full overflow-hidden flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #1a0010 0%, #2d0020 100%)',
                border: '3px solid rgba(194,24,91,0.6)',
                boxShadow: '0 0 30px rgba(194,24,91,0.5), 0 0 80px rgba(194,24,91,0.2), inset 0 0 20px rgba(194,24,91,0.1)',
              }}>
              <img
                src="https://papik.pro/grafic/uploads/posts/2023-04/thumbs/1681535736_papik-pro-p-logotip-cheloveka-pauka-vektor-5.png"
                alt="Logo"
                className={`w-20 h-20 object-contain transition-opacity duration-500 ${logoLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setLogoLoaded(true)}
                onError={() => setLogoLoaded(true)}
              />
              {!logoLoaded && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <IconPalette size={36} className="text-pink-400" />
                </div>
              )}
            </div>
          </div>

          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight mb-2 leading-none">
            <span className="grad-text">Gartic</span>
            <span className="text-white"> Phone</span>
          </h1>
          <p className="text-white/45 text-sm sm:text-base font-medium tracking-widest uppercase mb-5">
            Рисуй · Угадывай · Смейся вместе
          </p>

          {/* Features pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white/65"
                style={{ background: 'rgba(194,24,91,0.14)', border: '1px solid rgba(194,24,91,0.28)' }}>
                <span className="text-pink-400">{f.icon}</span>
                {f.text}
              </div>
            ))}
          </div>

          {/* Connection status */}
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
            connected ? 'online-badge text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
            {connected ? <><IconWifi size={12} /> Сервер онлайн — подключайся!</> : <><IconWifiOff size={12} /> Нет соединения с сервером</>}
          </div>
        </div>

        {/* ── MAIN CARD ── */}
        <div className="relative w-full max-w-sm sm:max-w-md animate-slide-up" style={{ animationDelay: '0.12s' }}>
          {/* Card glow */}
          <div className="absolute -inset-3 rounded-[34px] blur-3xl opacity-35 pointer-events-none"
            style={{ background: 'linear-gradient(135deg, rgba(194,24,91,0.7), rgba(123,31,162,0.5))' }} />

          <div className="relative glass-dark rounded-[28px] shadow-2xl overflow-hidden">
            {/* Gradient accent line AT TOP — inside card, not as ::before pseudo */}
            <div className="h-[3px] w-full flex-shrink-0"
              style={{ background: 'linear-gradient(90deg, #c2185b, #7b1fa2, #1976d2, #e91e8c, #c2185b)', backgroundSize: '300% 100%', animation: 'shimmer 4s linear infinite' }} />

            {/* Inner texture */}
            <div className="absolute inset-0 opacity-[0.025] pointer-events-none"
              style={{ backgroundImage: `url('https://abrakadabra.fun/uploads/posts/2021-12/1639276166_3-abrakadabra-fun-p-poloski-png-5.png')`, backgroundSize: '200px auto' }} />

            <div className="relative p-5 sm:p-6 space-y-4">
              {/* Avatar + Name */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: 'rgba(255,180,200,0.5)' }}>
                  <IconUser size={12} /> Профиль игрока
                </label>
                <div className="flex gap-3 items-center">
                  <button
                    onClick={() => setShowAvatars(v => !v)}
                    className="relative w-14 h-14 rounded-2xl transition-all hover:scale-105 active:scale-95 flex-shrink-0 overflow-hidden group"
                    style={{
                      border: showAvatars ? '2px solid #c2185b' : '2px solid rgba(194,24,91,0.35)',
                      boxShadow: showAvatars ? '0 0 20px rgba(194,24,91,0.5)' : 'none'
                    }}
                    title="Сменить аватар"
                  >
                    <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: 'rgba(194,24,91,0.65)' }}>
                      <IconUsers size={16} className="text-white" />
                    </div>
                  </button>
                  <input
                    className="flex-1 glass-input rounded-2xl px-4 py-3 text-white text-base font-semibold"
                    placeholder="Введи своё имя..."
                    value={name}
                    maxLength={20}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (tab === 'create' ? handleCreate() : handleJoin())}
                  />
                </div>

                {showAvatars && (
                  <div className="mt-3 grid grid-cols-10 gap-1.5 p-3 rounded-2xl animate-scale-in"
                    style={{ background: 'rgba(30,0,15,0.85)', border: '1px solid rgba(194,24,91,0.22)' }}>
                    {AVATARS.map((a, i) => (
                      <button key={i} onClick={() => { setAvatar(a); setShowAvatars(false); }}
                        className="w-8 h-8 rounded-xl overflow-hidden transition-all hover:scale-110 active:scale-95"
                        style={{
                          border: avatar === a ? '2px solid #c2185b' : '2px solid transparent',
                          boxShadow: avatar === a ? '0 0 12px rgba(194,24,91,0.6)' : 'none',
                        }}>
                        <img src={a} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Tabs */}
              <div className="flex gap-1.5 p-1 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {(['create','join'] as const).map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition-all ${
                      tab === t ? 'text-white' : 'text-white/40 hover:text-white/65'
                    }`}
                    style={tab === t ? {
                      background: t === 'create'
                        ? 'linear-gradient(135deg, #c2185b, #880e4f)'
                        : 'linear-gradient(135deg, #7b1fa2, #4a148c)',
                      boxShadow: t === 'create' ? '0 4px 16px rgba(194,24,91,0.35)' : '0 4px 16px rgba(123,31,162,0.35)'
                    } : {}}>
                    {t === 'create' ? <><IconPlay size={14}/> Создать</> : <><IconArrowRight size={14}/> Войти</>}
                  </button>
                ))}
              </div>

              {/* Create tab */}
              {tab === 'create' ? (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl space-y-2.5" style={{ background: 'rgba(194,24,91,0.08)', border: '1px solid rgba(194,24,91,0.2)' }}>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'rgba(255,200,220,0.7)' }}>
                        <IconTimer size={14} className="text-pink-400" /> Время раунда
                      </label>
                      <span className="font-black text-xl" style={{ color: '#f48fb1' }}>
                        {roundTime}<span className="text-sm font-normal text-white/35">с</span>
                      </span>
                    </div>
                    <input type="range" min={20} max={180} step={10} value={roundTime}
                      onChange={e => setRoundTime(+e.target.value)} className="w-full cursor-pointer" />
                    <div className="flex justify-between text-xs text-white/25">
                      <span>20с — быстро</span><span>180с — расслабленно</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl space-y-2.5" style={{ background: 'rgba(123,31,162,0.08)', border: '1px solid rgba(123,31,162,0.2)' }}>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'rgba(220,190,255,0.7)' }}>
                        <IconRefresh size={14} className="text-purple-400" /> Раундов
                      </label>
                      <span className="text-purple-300 font-black text-xl">{totalRounds}</span>
                    </div>
                    <input type="range" min={2} max={10} step={1} value={totalRounds}
                      onChange={e => setTotalRounds(+e.target.value)} className="w-full cursor-pointer" />
                    <div className="flex justify-between text-xs text-white/25">
                      <span>2 — коротко</span><span>10 — длинно</span>
                    </div>
                  </div>

                  <button onClick={handleCreate} disabled={!name.trim() || !connected}
                    className="w-full py-4 rounded-2xl font-black text-base text-white transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #c2185b 0%, #880e4f 50%, #7b1fa2 100%)', boxShadow: '0 8px 40px rgba(194,24,91,0.4)' }}>
                    <IconPlay size={18} /> Создать игру
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: 'rgba(255,180,200,0.5)' }}>
                      Код комнаты
                    </label>
                    <input
                      className="w-full glass-input rounded-2xl px-4 py-4 text-white placeholder-white/20 text-3xl font-black tracking-[0.5em] text-center uppercase"
                      placeholder="XXXXXX"
                      value={code}
                      maxLength={6}
                      onChange={e => setCode(e.target.value.toUpperCase())}
                      onKeyDown={e => e.key === 'Enter' && handleJoin()}
                    />
                    <p className="text-white/25 text-xs text-center mt-2">Попроси у хоста код комнаты</p>
                  </div>
                  <button onClick={handleJoin} disabled={!name.trim() || code.length < 4 || !connected}
                    className="w-full py-4 rounded-2xl font-black text-base text-white transition-all hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #7b1fa2 0%, #4a148c 50%, #1a237e 100%)', boxShadow: '0 8px 40px rgba(123,31,162,0.4)' }}>
                    <IconArrowRight size={18} /> Войти в игру
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── HOW TO PLAY ── */}
        <div className="relative mt-10 w-full max-w-3xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="text-center mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-white/80 uppercase tracking-wider">Как играть</h2>
            <div className="w-24 h-0.5 mx-auto mt-2" style={{ background: 'linear-gradient(90deg, transparent, #c2185b, transparent)' }} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {HOW_TO.map((item, i) => (
              <div key={i} className="relative rounded-3xl overflow-hidden card-hover"
                style={{ border: `1px solid ${item.color}40` }}>
                <div className="relative h-32 sm:h-36 overflow-hidden">
                  <img src={item.img} alt={item.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0" style={{ background: `linear-gradient(to top, rgba(15,0,10,0.9) 0%, rgba(15,0,10,0.3) 60%, transparent 100%)` }} />
                  <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${item.color}33, transparent)` }} />
                  <div className="absolute bottom-3 left-4">
                    <div className="font-black text-white text-base">{item.title}</div>
                  </div>
                  <div className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white"
                    style={{ background: item.color, boxShadow: `0 0 16px ${item.color}88` }}>
                    {i + 1}
                  </div>
                </div>
                <div className="p-3" style={{ background: 'rgba(15,0,8,0.85)' }}>
                  <div className="text-white/50 text-xs leading-relaxed">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── MINI GAMES SECTION ── */}
        <div className="relative mt-10 w-full max-w-3xl animate-slide-up" style={{ animationDelay: '0.28s' }}>
          <div className="text-center mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-white/80 uppercase tracking-wider">
              Мини-игры
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full font-black align-middle"
                style={{ background: 'linear-gradient(135deg,#c2185b,#7b1fa2)', boxShadow: '0 0 12px rgba(194,24,91,0.4)' }}>
                НОВИНКА
              </span>
            </h2>
            <div className="w-24 h-0.5 mx-auto mt-2" style={{ background: 'linear-gradient(90deg, transparent, #7b1fa2, transparent)' }} />
            <p className="text-white/35 text-sm mt-2">Играй в ожидании игроков!</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {MINIGAME_CARDS.map((mg, i) => (
              <button key={i} className="minigame-card p-4 sm:p-5 text-left"
                onClick={() => setShowMiniGames(true)}
                style={{ animationDelay: `${0.3 + i * 0.06}s` }}>
                {/* BG image */}
                <div className="absolute inset-0 rounded-3xl overflow-hidden">
                  <img src={mg.bg} alt="" className="w-full h-full object-cover opacity-20" />
                  <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${mg.color1}55, ${mg.color2}44)` }} />
                </div>
                <div className="relative">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: `linear-gradient(135deg, ${mg.color1}, ${mg.color2})`, boxShadow: `0 6px 20px ${mg.color1}55` }}>
                    <img src={mg.icon} alt="" className="w-6 h-6 sm:w-7 sm:h-7 object-contain" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                  <div className="font-black text-white text-sm sm:text-base mb-1">{mg.name}</div>
                  <div className="text-white/45 text-xs leading-snug line-clamp-2">{mg.desc}</div>
                  <div className="mt-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                    style={{ background: `${mg.color1}30`, color: mg.color1, border: `1px solid ${mg.color1}44` }}>
                    {mg.players}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-4 text-center">
            <button onClick={() => setShowMiniGames(true)}
              className="px-8 py-3 rounded-2xl font-black text-sm text-white transition-all hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #7b1fa2, #4a148c)', boxShadow: '0 8px 32px rgba(123,31,162,0.35)' }}>
              Открыть все мини-игры
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 text-center animate-slide-up" style={{ animationDelay: '0.35s' }}>
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-16 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(194,24,91,0.4))' }} />
            <img src="https://papik.pro/grafic/uploads/posts/2023-04/thumbs/1681535736_papik-pro-p-logotip-cheloveka-pauka-vektor-5.png"
              alt="logo" className="w-6 h-6 object-contain opacity-40" />
            <div className="w-16 h-px" style={{ background: 'linear-gradient(90deg, rgba(194,24,91,0.4), transparent)' }} />
          </div>
          <div className="text-white/15 text-xs">
            Многопользовательская игра в реальном времени · WebSocket
          </div>
        </div>

      </div>

      {/* ── MINI GAMES OVERLAY ── */}
      {showMiniGames && <MiniGames onClose={() => setShowMiniGames(false)} />}
    </div>
  );
}

const MINIGAME_CARDS = [
  {
    name: 'Сломанный телефон',
    desc: 'Угадай что написали через рисунки — смотри как фраза искажается!',
    bg: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=300&h=200&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/545/545248.png',
    color1: '#e91e8c',
    color2: '#c2185b',
    players: '2-8 игроков',
  },
  {
    name: 'Слово за слово',
    desc: 'Составь самую длинную цепочку слов — каждое начинается с последней буквы',
    bg: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=300&h=200&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/1048/1048966.png',
    color1: '#7b1fa2',
    color2: '#4a148c',
    players: '1-∞ игроков',
  },
  {
    name: 'Быстрые пальцы',
    desc: 'Напечатай текст быстрее всех — тест скорости набора за 60 секунд',
    bg: 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=300&h=200&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/3143/3143458.png',
    color1: '#1976d2',
    color2: '#0d47a1',
    players: '1 игрок',
  },
  {
    name: 'Угадай рисунок',
    desc: 'Рисунок открывается по частям — угадай быстрее всех что нарисовано',
    bg: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=300&h=200&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/1041/1041373.png',
    color1: '#ff6f00',
    color2: '#e65100',
    players: '1-6 игроков',
  },
  {
    name: 'Память художника',
    desc: 'Запомни рисунок и воспроизведи его как можно точнее по памяти',
    bg: 'https://images.unsplash.com/photo-1490750967868-88df5691cc2a?w=300&h=200&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/2702/2702154.png',
    color1: '#00897b',
    color2: '#00695c',
    players: '1-4 игрока',
  },
  {
    name: 'Реакция',
    desc: 'Нажми кнопку точно в нужный момент — проверь свою реакцию!',
    bg: 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=300&h=200&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/1830/1830893.png',
    color1: '#f44336',
    color2: '#b71c1c',
    players: '1 игрок',
  },
];
