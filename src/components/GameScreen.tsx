import { useState, useEffect, useRef } from 'react';
import { Room, Player, ChatMessage } from '../types';
import DrawingCanvas from './DrawingCanvas';
import {
  IconTimer, IconChat, IconSend, IconCheck, IconPen, IconBrush, IconX
} from './Icons';

interface Props {
  room: Room;
  myPlayer: Player;
  roundInfo: any;
  gamePhase: 'write' | 'draw';
  messages: ChatMessage[];
  onSubmitWrite: (content: string) => void;
  onSubmitDraw: (imageData: string) => void;
  onSendMessage: (text: string) => void;
}

export default function GameScreen({ room, myPlayer, roundInfo, gamePhase, messages, onSubmitWrite, onSubmitDraw, onSendMessage }: Props) {
  const [writeText, setWriteText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(room.roundTime);
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSubmitted(false);
    setWriteText('');
    setTimeLeft(room.roundTime);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current!); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [roundInfo?.round, room.roundTime]);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  const handleSubmitWrite = () => {
    if (!writeText.trim() || submitted) return;
    setSubmitted(true);
    if (timerRef.current) clearInterval(timerRef.current);
    onSubmitWrite(writeText.trim());
  };

  const handleSubmitDraw = (img: string) => {
    if (submitted) return;
    setSubmitted(true);
    if (timerRef.current) clearInterval(timerRef.current);
    onSubmitDraw(img);
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    onSendMessage(chatInput.trim());
    setChatInput('');
  };

  const timerPercent = (timeLeft / room.roundTime) * 100;
  const timerDanger = timeLeft <= 10;
  const timerWarn = timeLeft <= 30 && !timerDanger;
  const timerColor = timerDanger ? '#ef5350' : timerWarn ? '#ff9800' : '#ec407a';
  const timerBg = timerDanger ? 'rgba(211,47,47,0.15)' : timerWarn ? 'rgba(230,81,0,0.12)' : 'rgba(194,24,91,0.1)';
  const timerBorder = timerDanger ? 'rgba(211,47,47,0.5)' : timerWarn ? 'rgba(230,81,0,0.4)' : 'rgba(194,24,91,0.35)';

  const submittedCount = room.submittedIds?.length || 0;
  const prompt = roundInfo?.prompt;
  const isFirstRound = roundInfo?.round === 1;

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center">

      {/* ── ФОН ── */}
      <div className="page-bg">
        <div className="page-bg-img1" />
        <div className="page-bg-img2" />
        <div className="page-bg-stripes" />
        <div className="page-bg-dots" />
        <div className="page-bg-vignette" />
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full blur-[130px] opacity-20 animate-blob"
          style={{ background: 'radial-gradient(circle, rgba(194,24,91,1) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-15 animate-blob animation-delay-3000"
          style={{ background: 'radial-gradient(circle, rgba(123,31,162,1) 0%, transparent 70%)' }} />
      </div>

      {/* ── TIMER PROGRESS BAR ── */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <div className="h-[4px]" style={{ background: 'rgba(255,255,255,0.05)' }}>
          <div
            className="h-full transition-all duration-1000 ease-linear rounded-r-full"
            style={{
              width: `${timerPercent}%`,
              background: `linear-gradient(90deg, ${timerColor}cc, ${timerColor})`,
              boxShadow: `0 0 12px ${timerColor}80`,
            }}
          />
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10 w-full max-w-7xl flex flex-col px-3 py-4 pt-6">

        {/* ── HEADER ── */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          {/* Timer + Round info */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 font-black text-2xl transition-all ${timerDanger ? 'timer-danger' : ''}`}
              style={{ background: timerBg, borderColor: timerBorder, color: timerColor }}>
              <IconTimer size={20} />
              <span>{timeLeft}</span>
              <span className="text-base font-semibold opacity-60">с</span>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-base">
                {gamePhase === 'write'
                  ? <><IconPen size={16} className="text-pink-400" /> {isFirstRound ? 'Придумай фразу' : 'Угадай рисунок'}</>
                  : <><IconBrush size={16} className="text-purple-400" /> Нарисуй задание</>
                }
              </div>
              <div className="text-white/35 text-xs mt-0.5">
                Раунд <span className="font-black" style={{ color: '#f48fb1' }}>{roundInfo?.round}</span>
                {' '}из <span className="font-black text-white/60">{room.totalRounds}</span>
              </div>
            </div>
          </div>

          {/* Player submissions + chat toggle */}
          <div className="flex items-center gap-3">
            {/* Submitted avatars */}
            <div className="flex items-center gap-1.5">
              {room.players.map((p: Player) => {
                const done = room.submittedIds?.includes(p.id);
                return (
                  <div key={p.id} title={`${p.name}${done ? ' — сдал' : ''}`} className="relative">
                    <div className="w-9 h-9 rounded-xl overflow-hidden transition-all"
                      style={{
                        border: done ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.1)',
                        opacity: done ? 1 : 0.45,
                        transform: done ? 'scale(0.9)' : 'scale(1)',
                      }}>
                      <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    {done && (
                      <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                        <IconCheck size={8} className="text-white" />
                      </div>
                    )}
                  </div>
                );
              })}
              <span className="text-white/35 text-xs ml-1 font-bold">{submittedCount}/{room.players.length}</span>
            </div>

            <button
              onClick={() => setShowChat(v => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all"
              style={showChat
                ? { background: 'rgba(194,24,91,0.25)', border: '1px solid rgba(194,24,91,0.5)', color: '#f48fb1' }
                : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }
              }
            >
              <IconChat size={15} />
              <span className="hidden sm:inline">Чат</span>
            </button>
          </div>
        </div>

        {/* ── PROMPT BANNER ── */}
        {prompt && (
          <div className="mb-4 animate-slide-up">
            <div className="rounded-2xl p-4 flex items-start gap-4 shadow-xl"
              style={{ background: 'rgba(30,0,20,0.8)', border: '1px solid rgba(194,24,91,0.3)', backdropFilter: 'blur(20px)' }}>
              <div className="flex-shrink-0 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest"
                style={{ background: 'rgba(194,24,91,0.2)', color: '#f48fb1', border: '1px solid rgba(194,24,91,0.3)' }}>
                {gamePhase === 'draw' ? 'ЗАДАНИЕ' : 'ИЗ ПРОШЛОГО'}
              </div>
              <div className="flex-1 flex items-center">
                {prompt.type === 'write' ? (
                  <span className="text-xl font-black text-white leading-tight">{prompt.content}</span>
                ) : prompt.content ? (
                  <div className="flex items-center gap-4">
                    <img
                      src={prompt.content}
                      alt="Задание"
                      className="rounded-xl shadow-lg object-contain"
                      style={{
                        maxHeight: '120px',
                        maxWidth: '200px',
                        border: '1px solid rgba(194,24,91,0.3)',
                        boxShadow: '0 0 20px rgba(194,24,91,0.2)',
                      }}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    <span className="text-white/40 text-sm">Нарисуй что видишь</span>
                  </div>
                ) : (
                  <span className="text-white/30">Рисунок загружается...</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── MAIN + CHAT ── */}
        <div className="flex gap-4 flex-1">
          {/* Main area */}
          <div className={`flex-1 min-w-0 ${showChat ? 'hidden md:flex' : 'flex'} flex-col`}>

            {submitted ? (
              /* Submitted state */
              <div className="flex-1 flex items-center justify-center py-10">
                <div className="text-center animate-reveal-up">
                  <div className="relative mx-auto mb-6 w-28 h-28">
                    <div className="absolute inset-0 rounded-3xl blur-2xl animate-glow-pulse"
                      style={{ background: 'rgba(16,185,129,0.5)' }} />
                    <div className="relative w-full h-full rounded-3xl flex items-center justify-center"
                      style={{ background: 'rgba(16,185,129,0.15)', border: '2px solid rgba(16,185,129,0.5)' }}>
                      <IconCheck size={50} className="text-emerald-400" />
                    </div>
                  </div>
                  <div className="text-4xl font-black text-white mb-2">Отлично!</div>
                  <div className="text-white/40 mb-8 text-lg">Ждём остальных игроков...</div>

                  <div className="flex gap-3 justify-center flex-wrap">
                    {room.players.map((p: Player) => {
                      const done = room.submittedIds?.includes(p.id);
                      return (
                        <div key={p.id}
                          className="flex flex-col items-center gap-2 px-4 py-3 rounded-2xl transition-all"
                          style={done
                            ? { background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)' }
                            : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', opacity: 0.5 }
                          }
                        >
                          <div className="w-12 h-12 rounded-xl overflow-hidden"
                            style={{ border: done ? '2px solid rgba(16,185,129,0.5)' : '2px solid rgba(255,255,255,0.1)' }}>
                            <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="text-xs text-white/60 font-bold">{p.name}</div>
                          <div className={`text-xs font-black ${done ? 'text-emerald-400' : 'text-white/25'}`}>
                            {done ? 'Сдал' : '...'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : gamePhase === 'write' ? (
              /* Write phase */
              <div className="flex-1 flex flex-col items-center justify-center gap-5">
                <div className="w-full max-w-2xl animate-slide-up">
                  <div className="rounded-3xl p-6 shadow-2xl"
                    style={{ background: 'rgba(30,0,20,0.85)', border: '1px solid rgba(194,24,91,0.3)', backdropFilter: 'blur(24px)' }}>
                    {/* Header */}
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest mb-5"
                      style={{ color: 'rgba(255,150,180,0.6)' }}>
                      <IconPen size={14} className="text-pink-400" />
                      {isFirstRound ? 'Придумай фразу для рисунка' : 'Что изображено на рисунке?'}
                    </div>

                    <textarea
                      className="w-full rounded-2xl px-5 py-4 text-white text-2xl font-bold placeholder-white/20 outline-none resize-none text-center leading-relaxed transition-all"
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(194,24,91,0.3)',
                        minHeight: 120,
                      }}
                      placeholder={isFirstRound ? 'Например: кот-астронавт на луне' : 'Что ты видишь на рисунке?'}
                      value={writeText}
                      onChange={e => setWriteText(e.target.value)}
                      maxLength={100}
                      rows={3}
                      onFocus={e => e.target.style.borderColor = 'rgba(194,24,91,0.7)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(194,24,91,0.3)'}
                      onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSubmitWrite())}
                      autoFocus
                    />

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-36 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                          <div className="h-full rounded-full transition-all"
                            style={{
                              width: `${(writeText.length / 100) * 100}%`,
                              background: 'linear-gradient(90deg, #c2185b, #7b1fa2)',
                            }}
                          />
                        </div>
                        <span className="text-white/25 text-xs">{writeText.length}/100</span>
                      </div>
                      <button
                        onClick={handleSubmitWrite}
                        disabled={!writeText.trim()}
                        className="flex items-center gap-2 px-8 py-3 rounded-2xl font-black text-base text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg, #c2185b, #880e4f)', boxShadow: '0 6px 24px rgba(194,24,91,0.4)' }}
                      >
                        <IconCheck size={18} /> Отправить
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tip */}
                <div className="max-w-lg px-5 py-3 rounded-2xl text-sm text-center"
                  style={{ background: 'rgba(123,31,162,0.1)', border: '1px solid rgba(123,31,162,0.2)', color: 'rgba(255,255,255,0.35)' }}>
                  {isFirstRound
                    ? 'Чем смешнее и неожиданнее фраза — тем веселее будет результат!'
                    : 'Не угадал точно — не страшно! Именно это делает игру смешной.'
                  }
                </div>
              </div>
            ) : (
              /* Draw phase */
              <div className="flex-1">
                <DrawingCanvas onExport={handleSubmitDraw} />
              </div>
            )}
          </div>

          {/* Chat sidebar */}
          {showChat && (
            <div className="w-72 flex-shrink-0 rounded-3xl flex flex-col overflow-hidden shadow-2xl"
              style={{
                background: 'rgba(25,0,15,0.9)',
                border: '1px solid rgba(194,24,91,0.2)',
                backdropFilter: 'blur(24px)',
                maxHeight: 'calc(100vh - 130px)',
              }}>
              <div className="h-[1px]" style={{ background: 'linear-gradient(90deg, rgba(194,24,91,0.5), transparent)' }} />
              <div className="p-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-2">
                  <IconChat size={14} className="text-pink-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-white/45">Чат</span>
                </div>
                <button onClick={() => setShowChat(false)}
                  className="p-1.5 rounded-lg text-white/30 hover:text-white/70 transition-all"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <IconX size={12} />
                </button>
              </div>
              <div ref={chatRef} className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex gap-2 ${msg.playerId === myPlayer.id ? 'flex-row-reverse' : ''}`}>
                    <div className="w-6 h-6 rounded-lg overflow-hidden flex-shrink-0"
                      style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                      <img src={msg.avatar} alt={msg.playerName} className="w-full h-full object-cover" />
                    </div>
                    <div className={`max-w-[75%] flex flex-col ${msg.playerId === myPlayer.id ? 'items-end' : ''}`}>
                      <span className="text-[10px] text-white/25 mb-0.5 px-1">{msg.playerName}</span>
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
                  placeholder="Написать..."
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
          )}
        </div>
      </div>
    </div>
  );
}
