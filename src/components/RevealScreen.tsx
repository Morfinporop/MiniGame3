import { useState, useRef, useEffect } from 'react';
import { Room, Player, ChatMessage, RevealItem } from '../types';
import {
  IconChat, IconSend, IconArrowRight, IconTrophy, IconEye, IconPen, IconBrush
} from './Icons';

interface Props {
  room: Room;
  myPlayer: Player;
  revealItem: RevealItem;
  messages: ChatMessage[];
  onNext: () => void;
  onSendMessage: (text: string) => void;
}

export default function RevealScreen({ room, myPlayer, revealItem, messages, onNext, onSendMessage }: Props) {
  const [chatInput, setChatInput] = useState('');
  const [imgLoaded, setImgLoaded] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const isHost = myPlayer.id === room.hostId;

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    setImgLoaded(false);
  }, [revealItem]);

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    onSendMessage(chatInput.trim());
    setChatInput('');
  };

  const { chainOwner, item, chainIndex, chainLength, currentChain, totalChains } = revealItem;
  const progressChain   = ((chainIndex + 1) / chainLength) * 100;
  const progressOverall = ((currentChain * chainLength + chainIndex + 1) / (totalChains * chainLength)) * 100;
  const isLast = chainIndex + 1 >= chainLength && currentChain + 1 >= totalChains;
  const authorPlayer = room.players.find((p: Player) => p.id === item?.authorId);

  const isDrawing = item?.type === 'draw';

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center">

      {/* ── ФОН ── */}
      <div className="page-bg">
        <div className="page-bg-img1" />
        <div className="page-bg-img2" />
        <div className="page-bg-stripes" />
        <div className="page-bg-dots" />
        <div className="page-bg-vignette" />
        <div className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full blur-[140px] opacity-20 animate-blob"
          style={{ background: 'radial-gradient(circle, rgba(194,24,91,1) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full blur-[120px] opacity-15 animate-blob animation-delay-3000"
          style={{ background: 'radial-gradient(circle, rgba(123,31,162,1) 0%, transparent 70%)' }} />
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10 w-full max-w-6xl px-3 py-6">

        {/* ── HEADER ── */}
        <div className="animate-slide-up mb-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl blur-xl animate-glow-pulse"
                  style={{ background: 'rgba(123,31,162,0.7)' }} />
                <div className="relative w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #7b1fa2, #4a148c)' }}>
                  <IconEye size={20} className="text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-black grad-text">Раскрытие</h1>
                <p className="text-white/35 text-xs">
                  История <span className="text-pink-300 font-bold">{chainOwner.name}</span>
                  {' · '}Шаг {chainIndex + 1}/{chainLength}
                  {' · '}Цепочка {currentChain + 1}/{totalChains}
                </p>
              </div>
            </div>

            {/* Chain owner */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-black text-white">{chainOwner.name}</div>
                <div className="text-xs text-white/30">Владелец цепочки</div>
              </div>
              <div className="w-12 h-12 rounded-xl overflow-hidden neon-pink"
                style={{ border: '2px solid rgba(194,24,91,0.5)' }}>
                <img src={chainOwner.avatar} alt={chainOwner.name} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          {/* Progress bars */}
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[10px] text-white/30 mb-1.5 font-bold uppercase tracking-wider">
                <span>Цепочка {currentChain + 1} — шаг {chainIndex + 1}/{chainLength}</span>
                <span>{Math.round(progressChain)}%</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${progressChain}%`,
                    background: 'linear-gradient(90deg, #c2185b, #e91e63)',
                    boxShadow: '0 0 10px rgba(194,24,91,0.5)',
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-white/20 mb-1 font-bold uppercase tracking-wider">
                <span>Общий прогресс</span>
                <span>{Math.round(progressOverall)}%</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${progressOverall}%`,
                    background: 'linear-gradient(90deg, #7b1fa2, #1976d2)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Step dots */}
          <div className="flex items-center gap-1.5 mt-3">
            {Array.from({ length: chainLength }).map((_, i) => (
              <div key={i}
                className="h-1.5 flex-1 rounded-full transition-all duration-500"
                style={i < chainIndex + 1
                  ? { background: 'linear-gradient(90deg, #c2185b, #7b1fa2)', boxShadow: '0 0 6px rgba(194,24,91,0.4)' }
                  : { background: 'rgba(255,255,255,0.07)' }
                }
              />
            ))}
          </div>
        </div>

        {/* ── CONTENT + CHAT ── */}
        <div className="flex gap-5 flex-1">
          {/* Main */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">

            {/* Author banner */}
            <div className="rounded-2xl p-4 flex items-center gap-4 animate-slide-up shadow-xl"
              style={{ background: 'rgba(30,0,20,0.8)', border: '1px solid rgba(194,24,91,0.25)', backdropFilter: 'blur(20px)' }}>
              <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0"
                style={{ border: '2px solid rgba(194,24,91,0.4)' }}>
                <img
                  src={authorPlayer?.avatar || chainOwner.avatar}
                  alt={item?.authorName || chainOwner.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <div className="text-white font-black text-xl">{item?.authorName || '—'}</div>
                <div className="flex items-center gap-1.5 text-white/40 text-sm mt-0.5">
                  {item?.type === 'write'
                    ? <><IconPen size={13} className="text-pink-400" /> написал фразу</>
                    : <><IconBrush size={13} className="text-purple-400" /> нарисовал</>
                  }
                </div>
              </div>
              {/* Type badge */}
              <div className="flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider"
                style={item?.type === 'write'
                  ? { background: 'rgba(194,24,91,0.2)', border: '1px solid rgba(194,24,91,0.4)', color: '#f48fb1' }
                  : { background: 'rgba(123,31,162,0.2)', border: '1px solid rgba(123,31,162,0.4)', color: '#ce93d8' }
                }>
                {item?.type === 'write' ? 'Текст' : 'Рисунок'}
              </div>
            </div>

            {/* Item display */}
            <div className="rounded-3xl flex-1 flex items-center justify-center animate-fade-in shadow-2xl overflow-hidden"
              style={{
                background: isDrawing
                  ? 'rgba(15,0,10,0.9)'
                  : 'rgba(30,0,20,0.8)',
                border: isDrawing
                  ? '1px solid rgba(123,31,162,0.4)'
                  : '1px solid rgba(194,24,91,0.3)',
                backdropFilter: 'blur(24px)',
                minHeight: 300,
              }}>
              {item ? (
                item.type === 'write' ? (
                  <div className="text-center px-8 py-12">
                    <div className="text-white/20 text-xs uppercase tracking-widest mb-6 font-bold">Фраза</div>
                    <div
                      className="text-4xl md:text-6xl font-black text-white leading-tight"
                      style={{ textShadow: '0 0 80px rgba(194,24,91,0.6), 0 0 40px rgba(194,24,91,0.3)' }}
                    >
                      &ldquo;{item.content}&rdquo;
                    </div>
                  </div>
                ) : item.content ? (
                  <div className="flex flex-col items-center gap-4 w-full p-6">
                    <div className="text-white/20 text-xs uppercase tracking-widest font-bold">Рисунок</div>
                    <div className="relative w-full flex justify-center">
                      {/* Glow behind image */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-3/4 h-3/4 rounded-3xl blur-3xl animate-glow-pulse"
                          style={{ background: 'rgba(123,31,162,0.3)' }} />
                      </div>
                      <img
                        src={item.content}
                        alt="Рисунок"
                        className="relative z-10 rounded-2xl object-contain transition-all duration-500"
                        style={{
                          maxHeight: '420px',
                          maxWidth: '100%',
                          border: '2px solid rgba(123,31,162,0.4)',
                          boxShadow: '0 0 40px rgba(123,31,162,0.3), 0 20px 80px rgba(0,0,0,0.6)',
                          opacity: imgLoaded ? 1 : 0,
                          transform: imgLoaded ? 'scale(1)' : 'scale(0.95)',
                        }}
                        onLoad={() => setImgLoaded(true)}
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          img.style.display = 'none';
                          (img.nextElementSibling as HTMLElement | null)?.style && ((img.nextElementSibling as HTMLElement).style.display = 'block');
                        }}
                      />
                      {!imgLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full border-2 border-purple-400 border-t-transparent animate-spin" />
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-white/25 text-center py-12">
                    <div className="text-5xl mb-4 opacity-30">
                      <IconBrush size={60} className="mx-auto" />
                    </div>
                    Рисунок не был отправлен
                  </div>
                )
              ) : (
                <div className="text-white/20 text-center">Загрузка...</div>
              )}
            </div>

            {/* Next / waiting */}
            {isHost ? (
              <button
                onClick={onNext}
                className="w-full py-5 rounded-3xl font-black text-xl text-white flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl"
                style={isLast
                  ? { background: 'linear-gradient(135deg, #f59e0b, #d97706, #b45309)', boxShadow: '0 12px 50px rgba(245,158,11,0.4)' }
                  : { background: 'linear-gradient(135deg, #c2185b, #880e4f, #7b1fa2)', boxShadow: '0 12px 50px rgba(194,24,91,0.45)' }
                }
              >
                {isLast
                  ? <><IconTrophy size={24} /> К результатам!</>
                  : <><IconArrowRight size={24} /> Следующий шаг</>
                }
              </button>
            ) : (
              <div className="flex items-center justify-center gap-3 py-4 rounded-3xl font-bold text-white/35 text-sm"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                Ждём пока хост переключит...
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="w-64 flex-shrink-0 rounded-3xl flex flex-col overflow-hidden hidden lg:flex shadow-xl"
            style={{
              background: 'rgba(20,0,12,0.9)',
              border: '1px solid rgba(194,24,91,0.2)',
              backdropFilter: 'blur(24px)',
              maxHeight: 'calc(100vh - 200px)',
            }}>
            <div className="h-[1px]" style={{ background: 'linear-gradient(90deg, rgba(194,24,91,0.5), transparent)' }} />
            <div className="p-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <IconChat size={14} className="text-pink-400" />
              <span className="text-xs font-black uppercase tracking-wider text-white/40">Реакции</span>
            </div>
            <div ref={chatRef} className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
              {messages.length === 0 && (
                <div className="text-center text-white/20 text-xs py-6">Пиши реакции!</div>
              )}
              {messages.map(msg => (
                <div key={msg.id} className={`flex gap-2 ${msg.playerId === myPlayer.id ? 'flex-row-reverse' : ''}`}>
                  <div className="w-6 h-6 rounded-lg overflow-hidden flex-shrink-0"
                    style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                    <img src={msg.avatar} alt={msg.playerName} className="w-full h-full object-cover" />
                  </div>
                  <div className={`max-w-[75%] flex flex-col ${msg.playerId === myPlayer.id ? 'items-end' : ''}`}>
                    <span className="text-[10px] text-white/20 mb-0.5 px-1">{msg.playerName}</span>
                    <div className="px-2.5 py-1.5 rounded-xl text-sm text-white"
                      style={msg.playerId === myPlayer.id
                        ? { background: 'rgba(194,24,91,0.35)', borderRadius: '14px 14px 4px 14px' }
                        : { background: 'rgba(255,255,255,0.07)', borderRadius: '14px 14px 14px 4px' }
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
                placeholder="Реакция..."
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                maxLength={200}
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
        </div>
      </div>
    </div>
  );
}
