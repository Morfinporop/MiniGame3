import { useState, useRef, useEffect } from 'react';
import { Room, Player, ChatMessage } from '../types';
import {
  IconCopy, IconCheck, IconUsers, IconCrown, IconSettings,
  IconChat, IconTimer, IconRefresh, IconPlay, IconSave,
  IconLogout, IconSend, IconZap
} from './Icons';

interface Props {
  room: Room;
  myPlayer: Player;
  messages: ChatMessage[];
  onStart: () => void;
  onSettings: (roundTime: number, totalRounds: number) => void;
  onSendMessage: (text: string) => void;
  onLeave: () => void;
}

export default function LobbyScreen({ room, myPlayer, messages, onStart, onSettings, onSendMessage, onLeave }: Props) {
  const [chatInput, setChatInput] = useState('');
  const [roundTime, setRoundTime] = useState(room.roundTime);
  const [totalRounds, setTotalRounds] = useState(room.totalRounds);
  const [copied, setCopied] = useState(false);
  const [settingsChanged, setSettingsChanged] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const isHost = myPlayer.id === room.hostId;

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    setRoundTime(room.roundTime);
    setTotalRounds(room.totalRounds);
    setSettingsChanged(false);
  }, [room.roundTime, room.totalRounds]);

  const copyCode = () => {
    navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    onSendMessage(chatInput.trim());
    setChatInput('');
  };

  const handleSaveSettings = () => {
    onSettings(roundTime, totalRounds);
    setSettingsChanged(false);
  };

  const canStart = room.players.length >= 2;

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-start">

      {/* ── ФОН ── */}
      <div className="page-bg">
        <div className="page-bg-img1" />
        <div className="page-bg-img2" />
        <div className="page-bg-stripes" />
        <div className="page-bg-dots" />
        <div className="page-bg-vignette" />
        <div className="absolute -top-60 -left-40 w-[600px] h-[600px] rounded-full blur-[130px] animate-blob"
          style={{ background: 'radial-gradient(circle, rgba(194,24,91,0.2) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-40 -right-20 w-[500px] h-[500px] rounded-full blur-[110px] animate-blob animation-delay-3000"
          style={{ background: 'radial-gradient(circle, rgba(123,31,162,0.2) 0%, transparent 70%)' }} />
      </div>

      {/* ── КОНТЕНТ ── */}
      <div className="relative z-10 w-full max-w-7xl px-4 py-6">

        {/* ── HEADER ── */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl blur-lg animate-glow-pulse"
                style={{ background: 'rgba(194,24,91,0.6)' }} />
              <div className="relative w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #c2185b, #880e4f)' }}>
                <IconZap size={22} className="text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-black grad-text">Лобби</h1>
              <p className="text-white/35 text-xs font-medium">
                Ждём игроков · <span className="text-pink-400 font-bold">{room.players.length}</span>/10
              </p>
            </div>
          </div>
          <button
            onClick={onLeave}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'rgba(211,47,47,0.08)', border: '1px solid rgba(211,47,47,0.2)', color: 'rgba(255,138,128,0.7)' }}
          >
            <IconLogout size={15} /> Выйти
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── LEFT (main) ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Room code */}
            <div className="rounded-3xl overflow-hidden shadow-2xl"
              style={{ background: 'rgba(30,0,20,0.8)', border: '1px solid rgba(194,24,91,0.25)', backdropFilter: 'blur(24px)' }}>
              {/* Top gradient stripe */}
              <div className="h-[2px]" style={{ background: 'linear-gradient(90deg, #c2185b, #7b1fa2, #1976d2)' }} />
              {/* Background texture */}
              <div className="absolute opacity-[0.03] pointer-events-none inset-0"
                style={{
                  backgroundImage: `url('https://abrakadabra.fun/uploads/posts/2021-12/1639276166_3-abrakadabra-fun-p-poloski-png-5.png')`,
                  backgroundSize: '200px auto',
                }} />
              <div className="relative p-5">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest mb-4"
                  style={{ color: 'rgba(255,150,180,0.5)' }}>
                  <IconLink size={12} /> Код комнаты — отправь друзьям
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1 py-4 px-6 rounded-2xl text-center"
                    style={{ background: 'rgba(194,24,91,0.1)', border: '1px solid rgba(194,24,91,0.3)' }}>
                    <div className="text-5xl font-black tracking-[0.5em] grad-text">{room.code}</div>
                  </div>
                  <button
                    onClick={copyCode}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm transition-all flex-shrink-0"
                    style={copied
                      ? { background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)', color: '#6ee7b7' }
                      : { background: 'rgba(194,24,91,0.15)', border: '1px solid rgba(194,24,91,0.4)', color: '#f48fb1' }
                    }
                  >
                    {copied ? <><IconCheck size={15} /> Скопировано</> : <><IconCopy size={15} /> Копировать</>}
                  </button>
                </div>
                <p className="text-white/20 text-xs mt-3 text-center">
                  Поделись кодом — и друзья смогут присоединиться с любого устройства
                </p>
              </div>
            </div>

            {/* Players grid */}
            <div className="rounded-3xl overflow-hidden shadow-xl"
              style={{ background: 'rgba(30,0,20,0.75)', border: '1px solid rgba(194,24,91,0.2)', backdropFilter: 'blur(24px)' }}>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <IconUsers size={16} className="text-pink-400" />
                  <span className="font-black text-white/70 uppercase tracking-wider text-sm">Игроки</span>
                  <span className="ml-auto text-pink-400 font-black">{room.players.length}/10</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {room.players.map((p: Player) => {
                    const isMe = p.id === myPlayer.id;
                    const isHost2 = p.id === room.hostId;
                    return (
                      <div key={p.id} className="player-card p-3 flex flex-col items-center gap-2 relative overflow-hidden"
                        style={isMe ? { borderColor: 'rgba(194,24,91,0.5)', background: 'rgba(194,24,91,0.12)' } : {}}>
                        {/* Avatar */}
                        <div className="relative">
                          <div className="w-14 h-14 rounded-2xl overflow-hidden"
                            style={{ border: isMe ? '2px solid rgba(194,24,91,0.8)' : '2px solid rgba(255,255,255,0.1)' }}>
                            <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          {isHost2 && (
                            <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center neon-gold"
                              style={{ background: 'linear-gradient(135deg, #FFD700, #FFA000)' }}>
                              <IconCrown size={12} className="text-white" />
                            </div>
                          )}
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-400"
                            style={{ border: '2px solid rgba(30,0,20,0.8)' }} />
                        </div>
                        <div className="text-center">
                          <div className="text-white font-bold text-sm truncate max-w-[100px]">{p.name}</div>
                          <div className="text-[10px] font-semibold" style={{
                            color: isHost2 ? '#FFC107' : isMe ? '#f48fb1' : 'rgba(255,255,255,0.3)'
                          }}>
                            {isHost2 ? 'Хост' : isMe ? 'Ты' : 'Игрок'}
                          </div>
                        </div>
                        {isMe && (
                          <div className="absolute top-0 right-0 w-0 h-0"
                            style={{ borderLeft: '20px solid transparent', borderTop: '20px solid rgba(194,24,91,0.6)' }} />
                        )}
                      </div>
                    );
                  })}

                  {/* Empty slots */}
                  {Array.from({ length: Math.max(0, 4 - room.players.length) }).map((_, i) => (
                    <div key={`empty-${i}`} className="p-3 rounded-2xl flex flex-col items-center gap-2"
                      style={{ border: '2px dashed rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                        style={{ background: 'rgba(255,255,255,0.03)' }}>
                        <IconUsers size={20} className="text-white/15" />
                      </div>
                      <div className="text-white/15 text-xs">Ждём...</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Settings (only host) */}
            {isHost && (
              <div className="rounded-3xl overflow-hidden shadow-xl"
                style={{ background: 'rgba(30,0,20,0.75)', border: '1px solid rgba(123,31,162,0.25)', backdropFilter: 'blur(24px)' }}>
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <IconSettings size={16} className="text-purple-400" />
                    <span className="font-black text-white/70 uppercase tracking-wider text-sm">Настройки игры</span>
                    {settingsChanged && (
                      <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(194,24,91,0.2)', color: '#f48fb1', border: '1px solid rgba(194,24,91,0.3)' }}>
                        Несохранено
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl space-y-3"
                      style={{ background: 'rgba(194,24,91,0.07)', border: '1px solid rgba(194,24,91,0.2)' }}>
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-sm font-semibold text-white/60">
                          <IconTimer size={14} className="text-pink-400" /> Время раунда
                        </label>
                        <span className="text-pink-300 font-black text-lg">{roundTime}<span className="text-xs text-white/30">с</span></span>
                      </div>
                      <input type="range" min={20} max={180} step={10} value={roundTime}
                        onChange={e => { setRoundTime(+e.target.value); setSettingsChanged(true); }}
                        className="w-full cursor-pointer" />
                    </div>

                    <div className="p-4 rounded-2xl space-y-3"
                      style={{ background: 'rgba(123,31,162,0.07)', border: '1px solid rgba(123,31,162,0.2)' }}>
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-sm font-semibold text-white/60">
                          <IconRefresh size={14} className="text-purple-400" /> Раундов
                        </label>
                        <span className="text-purple-300 font-black text-lg">{totalRounds}</span>
                      </div>
                      <input type="range" min={2} max={10} step={1} value={totalRounds}
                        onChange={e => { setTotalRounds(+e.target.value); setSettingsChanged(true); }}
                        className="w-full cursor-pointer" />
                    </div>
                  </div>

                  {settingsChanged && (
                    <button onClick={handleSaveSettings}
                      className="w-full py-2.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                      style={{ background: 'linear-gradient(135deg, rgba(123,31,162,0.6), rgba(74,20,140,0.6))', border: '1px solid rgba(123,31,162,0.4)' }}>
                      <IconSave size={14} /> Сохранить настройки
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Start button */}
            {isHost && (
              <button
                onClick={onStart}
                disabled={!canStart}
                className="w-full py-5 rounded-3xl font-black text-xl text-white flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed shadow-2xl"
                style={{
                  background: canStart
                    ? 'linear-gradient(135deg, #c2185b 0%, #880e4f 40%, #7b1fa2 100%)'
                    : 'rgba(100,100,100,0.3)',
                  boxShadow: canStart ? '0 12px 50px rgba(194,24,91,0.5)' : 'none',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <IconPlay size={24} />
                {canStart ? 'Начать игру!' : `Нужно ещё ${2 - room.players.length} игрока`}
              </button>
            )}
            {!isHost && (
              <div className="w-full py-4 rounded-3xl font-bold text-white/40 text-base flex items-center justify-center gap-2 animate-pulse"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                Ждём пока хост начнёт игру...
              </div>
            )}
          </div>

          {/* ── RIGHT: CHAT ── */}
          <div className="flex flex-col gap-4">
            {/* Chat */}
            <div className="rounded-3xl overflow-hidden shadow-xl flex flex-col"
              style={{
                background: 'rgba(25,0,15,0.85)', border: '1px solid rgba(194,24,91,0.2)',
                backdropFilter: 'blur(24px)', height: 420,
              }}>
              <div className="h-[1px]" style={{ background: 'linear-gradient(90deg, rgba(194,24,91,0.6), transparent)' }} />
              <div className="p-4 border-b flex items-center gap-2" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <IconChat size={15} className="text-pink-400" />
                <span className="text-xs font-black uppercase tracking-wider text-white/50">Чат лобби</span>
                <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div ref={chatRef} className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
                {messages.length === 0 && (
                  <div className="text-center text-white/20 text-xs py-8">
                    Напиши что-нибудь!
                  </div>
                )}
                {messages.map(msg => (
                  <div key={msg.id} className={`flex gap-2 ${msg.playerId === myPlayer.id ? 'flex-row-reverse' : ''}`}>
                    <div className="w-7 h-7 rounded-xl overflow-hidden flex-shrink-0"
                      style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                      <img src={msg.avatar} alt={msg.playerName} className="w-full h-full object-cover" />
                    </div>
                    <div className={`max-w-[75%] flex flex-col ${msg.playerId === myPlayer.id ? 'items-end' : ''}`}>
                      <span className="text-[10px] text-white/25 mb-0.5 px-1">{msg.playerName}</span>
                      <div className="px-3 py-1.5 rounded-xl text-sm text-white"
                        style={msg.playerId === myPlayer.id
                          ? { background: 'rgba(194,24,91,0.35)', borderRadius: '16px 16px 4px 16px' }
                          : { background: 'rgba(255,255,255,0.07)', borderRadius: '16px 16px 16px 4px' }
                        }>
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 flex gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <input
                  className="flex-1 rounded-xl px-3 py-2 text-sm text-white placeholder-white/25 outline-none transition-all"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(194,24,91,0.2)' }}
                  placeholder="Написать..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  maxLength={200}
                  onFocus={e => e.target.style.borderColor = 'rgba(194,24,91,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(194,24,91,0.2)'}
                />
                <button
                  onClick={sendMessage}
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #c2185b, #880e4f)' }}
                >
                  <IconSend size={14} className="text-white" />
                </button>
              </div>
            </div>

            {/* Tips card */}
            <div className="rounded-2xl p-4"
              style={{ background: 'rgba(123,31,162,0.1)', border: '1px solid rgba(123,31,162,0.2)' }}>
              <div className="text-xs font-black uppercase tracking-wider text-purple-300 mb-3">Советы</div>
              <ul className="space-y-2 text-xs text-white/40">
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-0.5">•</span>
                  Чем смешнее фраза — тем веселее цепочка!
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  Можно загрузить свой референс в рисовалке
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-0.5">•</span>
                  Хост управляет раскрытием цепочек
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  Рекомендуем 4–6 игроков для лучшего веселья
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function IconLink({ size, className }: { size?: number; className?: string }) {
  return (
    <svg width={size || 16} height={size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
