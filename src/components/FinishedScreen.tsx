import { useState } from 'react';
import { Room, Player } from '../types';
import {
  IconTrophy, IconRefresh, IconLogout, IconArrowRight, IconX, IconStar
} from './Icons';

interface Props {
  room: Room;
  myPlayer: Player;
  finishedData: { players: Player[]; chains: Record<string, any[]> };
  onRestart: () => void;
  onLeave: () => void;
}

// Confetti (deterministic)
const CONFETTI = Array.from({ length: 40 }, (_, i) => ({
  w: ((i * 7 + 3) % 14) + 4,
  h: ((i * 5 + 2) % 12) + 3,
  l: ((i * 13 + 1) % 100),
  t: ((i * 17 + 5) % 100),
  color: [
    '#c2185b', '#7b1fa2', '#e91e63', '#9c27b0',
    '#f48fb1', '#ce93d8', '#ff8a65', '#FFD700',
    '#4fc3f7', '#aed581',
  ][i % 10],
  delay: (i * 0.12) % 4,
  dur: ((i * 3 + 2) % 3) + 3,
}));

export default function FinishedScreen({ room, myPlayer, finishedData, onRestart, onLeave }: Props) {
  const [viewingChain, setViewingChain] = useState<string | null>(null);
  const [chainStep, setChainStep] = useState(0);
  const isHost = myPlayer.id === room.hostId;
  const { players, chains } = finishedData;

  const openChain = (id: string) => { setViewingChain(id); setChainStep(0); };
  const closeChain = () => { setViewingChain(null); setChainStep(0); };
  const chainOwner = viewingChain ? players.find((p: Player) => p.id === viewingChain) : null;
  const chain = viewingChain ? (chains[viewingChain] || []) : [];

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center">

      {/* ── ФОН ── */}
      <div className="page-bg">
        <div className="page-bg-img1" />
        <div className="page-bg-img2" />
        <div className="page-bg-stripes" />
        <div className="page-bg-dots" />
        <div className="page-bg-vignette" />

        {/* Confetti */}
        {CONFETTI.map((c, i) => (
          <div key={i}
            className="absolute rounded-full opacity-30 animate-float"
            style={{
              width: c.w, height: c.h,
              left: `${c.l}%`, top: `${c.t}%`,
              backgroundColor: c.color,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.dur}s`,
            }}
          />
        ))}

        <div className="absolute top-0 left-1/4 w-[700px] h-[700px] rounded-full blur-[160px] opacity-20 animate-blob"
          style={{ background: 'radial-gradient(circle, rgba(194,24,91,1) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full blur-[140px] opacity-15 animate-blob animation-delay-3000"
          style={{ background: 'radial-gradient(circle, rgba(123,31,162,1) 0%, transparent 70%)' }} />
      </div>



      {/* ── CHAIN VIEWER MODAL ── */}
      {viewingChain && chainOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 animate-fade-in"
          style={{ background: 'rgba(10,0,8,0.95)', backdropFilter: 'blur(20px)' }}>
          <div className="w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
            style={{ background: 'rgba(30,0,20,0.95)', border: '1px solid rgba(194,24,91,0.4)' }}>
            {/* Top stripe */}
            <div className="h-[2px]"
              style={{ background: 'linear-gradient(90deg, #c2185b, #7b1fa2, #1976d2)' }} />

            {/* Modal header */}
            <div className="p-5 flex items-center justify-between"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl overflow-hidden"
                  style={{ border: '2px solid rgba(194,24,91,0.5)' }}>
                  <img src={chainOwner.avatar} alt={chainOwner.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="font-black text-white text-xl">История {chainOwner.name}</div>
                  <div className="text-white/35 text-sm">Шаг {chainStep + 1} из {chain.length}</div>
                </div>
              </div>
              <button onClick={closeChain}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white/40 hover:text-white transition-all"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <IconX size={18} />
              </button>
            </div>

            {/* Steps timeline */}
            <div className="flex gap-1.5 px-5 pt-5">
              {chain.map((_: any, i: number) => (
                <button key={i} onClick={() => setChainStep(i)}
                  className="flex-1 h-2.5 rounded-full transition-all"
                  style={i === chainStep
                    ? { background: '#c2185b', boxShadow: '0 0 8px rgba(194,24,91,0.6)' }
                    : i < chainStep
                    ? { background: 'rgba(194,24,91,0.4)' }
                    : { background: 'rgba(255,255,255,0.07)' }
                  }
                />
              ))}
            </div>

            {/* Step content */}
            <div className="p-6 min-h-72 flex flex-col items-center justify-center gap-5 animate-fade-in">
              {chain[chainStep] ? (
                <>
                  <div className="flex items-center gap-3 self-start w-full">
                    <div className="w-10 h-10 rounded-xl overflow-hidden"
                      style={{ border: '2px solid rgba(194,24,91,0.4)' }}>
                      <img
                        src={players.find((p: Player) => p.id === chain[chainStep].authorId)?.avatar || chainOwner.avatar}
                        alt={chain[chainStep].authorName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-white font-black">{chain[chainStep].authorName}</div>
                      <div className="text-white/35 text-xs">
                        {chain[chainStep].type === 'write' ? 'написал фразу' : 'нарисовал'}
                      </div>
                    </div>
                    <div className="ml-auto px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider"
                      style={chain[chainStep].type === 'write'
                        ? { background: 'rgba(194,24,91,0.2)', color: '#f48fb1', border: '1px solid rgba(194,24,91,0.3)' }
                        : { background: 'rgba(123,31,162,0.2)', color: '#ce93d8', border: '1px solid rgba(123,31,162,0.3)' }
                      }>
                      {chain[chainStep].type === 'write' ? 'Текст' : 'Рисунок'}
                    </div>
                  </div>

                  {chain[chainStep].type === 'write' ? (
                    <div
                      className="text-4xl font-black text-white text-center leading-tight px-4 py-8"
                      style={{ textShadow: '0 0 60px rgba(194,24,91,0.5)' }}
                    >
                      &ldquo;{chain[chainStep].content}&rdquo;
                    </div>
                  ) : chain[chainStep].content ? (
                    <div className="relative w-full flex justify-center">
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-3/4 h-3/4 rounded-3xl blur-3xl"
                          style={{ background: 'rgba(123,31,162,0.25)' }} />
                      </div>
                      <img
                        src={chain[chainStep].content}
                        alt="Рисунок"
                        className="relative z-10 rounded-2xl object-contain"
                        style={{
                          maxHeight: '280px',
                          maxWidth: '100%',
                          border: '2px solid rgba(123,31,162,0.5)',
                          boxShadow: '0 0 40px rgba(123,31,162,0.3), 0 20px 60px rgba(0,0,0,0.7)',
                        }}
                      />
                    </div>
                  ) : (
                    <div className="text-white/25 text-center py-8">Рисунок не был отправлен</div>
                  )}
                </>
              ) : (
                <div className="text-white/25">Нет данных</div>
              )}
            </div>

            {/* Navigation */}
            <div className="p-5 flex gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button onClick={() => setChainStep(s => Math.max(0, s - 1))} disabled={chainStep === 0}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white/60 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed transition-all"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <IconArrowLeft size={15} /> Назад
              </button>
              <button onClick={() => setChainStep(s => Math.min(chain.length - 1, s + 1))}
                disabled={chainStep >= chain.length - 1}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-25 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #c2185b, #7b1fa2)' }}>
                Далее <IconArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="relative z-10 w-full max-w-5xl px-4 py-10">

        {/* ── TROPHY HEADER ── */}
        <div className="text-center mb-10 animate-slide-up">
          <div className="relative inline-block mb-5">
            <div className="absolute inset-0 rounded-3xl blur-3xl animate-glow-pulse"
              style={{ background: 'rgba(245,158,11,0.6)' }} />
            <div className="relative w-24 h-24 rounded-3xl mx-auto flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706, #b45309)', boxShadow: '0 0 50px rgba(245,158,11,0.5)' }}>
              <IconTrophy size={46} className="text-white" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-white mb-3">
            Игра <span className="grad-text">завершена!</span>
          </h1>
          <p className="text-white/40 text-lg">Посмотри все цепочки и результаты</p>
        </div>

        {/* ── PODIUM ── */}
        {players.length >= 2 && (
          <div className="mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-5">
              <IconStar size={18} className="text-amber-400" />
              <h2 className="text-lg font-black text-white/70 uppercase tracking-wider">Итоги</h2>
            </div>
            <div className="flex items-end justify-center gap-4">
              {/* 2nd place */}
              {players[1] && (
                <div className="flex flex-col items-center gap-3 flex-1 max-w-[140px]">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden"
                      style={{ border: '3px solid rgba(180,180,180,0.6)', boxShadow: '0 0 20px rgba(180,180,180,0.3)' }}>
                      <img src={players[1].avatar} alt={players[1].name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center font-black text-sm medal-2">
                      2
                    </div>
                  </div>
                  <div className="text-white font-bold text-sm text-center">{players[1].name}</div>
                  <div className="w-full py-8 rounded-2xl text-center"
                    style={{ background: 'rgba(180,180,180,0.08)', border: '1px solid rgba(180,180,180,0.2)' }}>
                    <div className="text-gray-300 font-black text-2xl">2</div>
                    <div className="text-gray-500 text-xs">место</div>
                  </div>
                </div>
              )}

              {/* 1st place */}
              {players[0] && (
                <div className="flex flex-col items-center gap-3 flex-1 max-w-[160px]">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-3xl blur-xl animate-glow-pulse"
                      style={{ background: 'rgba(255,215,0,0.5)' }} />
                    <div className="relative w-20 h-20 rounded-3xl overflow-hidden"
                      style={{ border: '3px solid rgba(255,215,0,0.8)', boxShadow: '0 0 30px rgba(255,215,0,0.4)' }}>
                      <img src={players[0].avatar} alt={players[0].name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full flex items-center justify-center font-black text-sm medal-1 neon-gold">
                      1
                    </div>
                  </div>
                  <div className="text-white font-black text-base text-center grad-text-gold">{players[0].name}</div>
                  <div className="w-full py-12 rounded-2xl text-center"
                    style={{ background: 'rgba(255,215,0,0.1)', border: '2px solid rgba(255,215,0,0.3)', boxShadow: '0 0 20px rgba(255,215,0,0.1)' }}>
                    <div className="text-amber-300 font-black text-3xl">1</div>
                    <div className="text-amber-500 text-xs">место</div>
                  </div>
                </div>
              )}

              {/* 3rd place */}
              {players[2] && (
                <div className="flex flex-col items-center gap-3 flex-1 max-w-[140px]">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden"
                      style={{ border: '3px solid rgba(180,100,30,0.6)', boxShadow: '0 0 20px rgba(180,100,30,0.3)' }}>
                      <img src={players[2].avatar} alt={players[2].name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center font-black text-sm medal-3">
                      3
                    </div>
                  </div>
                  <div className="text-white font-bold text-sm text-center">{players[2].name}</div>
                  <div className="w-full py-6 rounded-2xl text-center"
                    style={{ background: 'rgba(180,100,30,0.08)', border: '1px solid rgba(180,100,30,0.2)' }}>
                    <div className="text-amber-700 font-black text-xl">3</div>
                    <div className="text-amber-900 text-xs">место</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CHAINS GRID ── */}
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(194,24,91,0.3)', border: '1px solid rgba(194,24,91,0.4)' }}>
              <IconStar size={13} className="text-pink-400" />
            </div>
            <h2 className="text-lg font-black text-white/70 uppercase tracking-wider">Цепочки игроков</h2>
            <span className="ml-auto text-white/25 text-sm">{players.length} цепочек</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {players.map((p: Player, idx: number) => {
              const playerChain = chains[p.id] || [];
              const firstItem = playerChain[0];
              const lastItem = playerChain[playerChain.length - 1];
              const hasDrawing = playerChain.some((item: any) => item.type === 'draw' && item.content);
              const lastDrawing = playerChain.filter((item: any) => item.type === 'draw' && item.content).pop();

              return (
                <button
                  key={p.id}
                  onClick={() => openChain(p.id)}
                  className="chain-card text-left overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] w-full"
                >
                  {/* Chain preview image */}
                  {hasDrawing && lastDrawing && (
                    <div className="relative h-32 overflow-hidden">
                      <img
                        src={lastDrawing.content}
                        alt="Превью цепочки"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="absolute inset-0"
                        style={{ background: 'linear-gradient(to bottom, transparent 30%, rgba(20,0,12,0.95) 100%)' }} />
                      {/* Step count badge */}
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-lg text-[10px] font-black"
                        style={{ background: 'rgba(0,0,0,0.7)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        {playerChain.length} шагов
                      </div>
                    </div>
                  )}

                  <div className="p-4">
                    {/* Player info */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-xl overflow-hidden"
                          style={{ border: '2px solid rgba(194,24,91,0.4)' }}>
                          <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        {idx < 3 && (
                          <div className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${idx === 0 ? 'medal-1' : idx === 1 ? 'medal-2' : 'medal-3'}`}>
                            {idx + 1}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-black text-white truncate">{p.name}</div>
                        <div className="text-white/30 text-xs">{playerChain.length} шагов в цепочке</div>
                      </div>
                      <div className="text-pink-400 opacity-60">
                        <IconArrowRight size={16} />
                      </div>
                    </div>

                    {/* First phrase preview */}
                    {firstItem?.type === 'write' && (
                      <div className="p-2.5 rounded-xl text-xs text-white/50 italic line-clamp-2"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        &ldquo;{firstItem.content}&rdquo;
                      </div>
                    )}

                    {/* Last item preview */}
                    {lastItem && lastItem !== firstItem && (
                      <div className="mt-2 text-[10px] text-white/25">
                        Итог: {lastItem.type === 'write' ? `"${lastItem.content}"` : 'Рисунок'}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── ACTIONS ── */}
        <div className="mt-10 flex gap-4 flex-col sm:flex-row animate-slide-up" style={{ animationDelay: '0.3s' }}>
          {isHost && (
            <button
              onClick={onRestart}
              className="flex-1 py-4 rounded-2xl font-black text-base text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl"
              style={{ background: 'linear-gradient(135deg, #c2185b, #880e4f, #7b1fa2)', boxShadow: '0 8px 40px rgba(194,24,91,0.4)' }}
            >
              <IconRefresh size={20} /> Играть ещё раз
            </button>
          )}
          <button
            onClick={onLeave}
            className="flex-1 py-4 rounded-2xl font-bold text-base text-white/60 flex items-center justify-center gap-2 transition-all hover:text-white hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <IconLogout size={18} /> Выйти в главное меню
          </button>
        </div>
      </div>
    </div>
  );
}

function IconArrowLeft({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}
