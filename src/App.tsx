import { useState, useEffect, useCallback } from 'react';
import { socket } from './socket';
import { Player, Room, ChatMessage, RevealItem } from './types';
import LobbyScreen from './components/LobbyScreen';
import GameScreen from './components/GameScreen';
import RevealScreen from './components/RevealScreen';
import FinishedScreen from './components/FinishedScreen';
import HomeScreen from './components/HomeScreen';
import { Toaster, toast } from './components/Toast';
import { IconWifi, IconWifiOff } from './components/Icons';

export type AppPhase = 'home' | 'lobby' | 'game' | 'reveal' | 'finished';

export default function App() {
  const [phase, setPhase]               = useState<AppPhase>('home');
  const [room, setRoom]                 = useState<Room | null>(null);
  const [myPlayer, setMyPlayer]         = useState<Player | null>(null);
  const [messages, setMessages]         = useState<ChatMessage[]>([]);
  const [gamePhase, setGamePhase]       = useState<'write' | 'draw' | null>(null);
  const [roundInfo, setRoundInfo]       = useState<any>(null);
  const [revealItem, setRevealItem]     = useState<RevealItem | null>(null);
  const [finishedData, setFinishedData] = useState<any>(null);
  const [connected, setConnected]       = useState(false);
  const [countdown, setCountdown]       = useState<number | null>(null);

  useEffect(() => {
    socket.connect();

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('room:update', (data: Room) => {
      setRoom(data);
      setMyPlayer(prev => {
        if (!prev) return prev;
        const found = data.players.find(p => p.id === prev.id);
        return found ? { ...prev, ...found } : prev;
      });
    });

    socket.on('room:joined', ({ room, player }: { room: Room; player: Player }) => {
      setRoom(room);
      setMyPlayer(player);
      setPhase('lobby');
    });

    socket.on('error', ({ message }: { message: string }) => {
      toast.error(message);
    });

    socket.on('player:joined', ({ player }: { player: Player }) => {
      toast.info(`${player.name} присоединился к игре`);
    });

    socket.on('player:left', ({ playerName }: { playerName: string }) => {
      toast.info(`${playerName} вышел из игры`);
    });

    socket.on('host:changed', ({ newHostId }: { newHostId: string }) => {
      setMyPlayer(prev => {
        if (prev && prev.id === newHostId) {
          toast.success('Вы теперь хост комнаты!');
        }
        return prev;
      });
      setRoom(prev => prev ? { ...prev, hostId: newHostId } : prev);
    });

    socket.on('game:starting', ({ countdown: c }: { countdown: number }) => {
      setCountdown(c);
      let n = c;
      const interval = setInterval(() => {
        n--;
        if (n <= 0) {
          clearInterval(interval);
          setCountdown(null);
          setPhase('game');
        } else {
          setCountdown(n);
        }
      }, 1000);
    });

    socket.on('round:start', (data: any) => {
      setGamePhase(data.phase);
      setRoundInfo(data);
      setPhase('game');
    });

    socket.on('game:finished', (data: any) => {
      setFinishedData(data);
      setPhase('finished');
    });

    socket.on('reveal:item', (data: RevealItem) => {
      setRevealItem(data);
      setPhase('reveal');
    });

    socket.on('game:restart', () => {
      setPhase('lobby');
      setGamePhase(null);
      setRoundInfo(null);
      setRevealItem(null);
      setFinishedData(null);
      setMessages([]);
      setCountdown(null);
    });

    socket.on('game:cancelled', ({ reason }: { reason: string }) => {
      toast.error(reason);
      setPhase('lobby');
    });

    socket.on('chat:message', (msg: ChatMessage) => {
      setMessages(prev => [...prev.slice(-99), msg]);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('room:update');
      socket.off('room:joined');
      socket.off('error');
      socket.off('player:joined');
      socket.off('player:left');
      socket.off('host:changed');
      socket.off('game:starting');
      socket.off('round:start');
      socket.off('game:finished');
      socket.off('reveal:item');
      socket.off('game:restart');
      socket.off('game:cancelled');
      socket.off('chat:message');
    };
  }, []);

  const handleCreateRoom = useCallback((name: string, avatar: string, roundTime: number, totalRounds: number) => {
    socket.emit('room:create', { name, avatar, roundTime, totalRounds });
  }, []);

  const handleJoinRoom = useCallback((code: string, name: string, avatar: string) => {
    socket.emit('room:join', { code: code.toUpperCase(), name, avatar });
  }, []);

  const handleStartGame   = useCallback(() => { socket.emit('game:start'); }, []);
  const handleSubmitWrite = useCallback((content: string) => { socket.emit('submit:write', { content }); }, []);
  const handleSubmitDraw  = useCallback((imageData: string) => { socket.emit('submit:draw', { imageData }); }, []);
  const handleRevealNext  = useCallback(() => { socket.emit('reveal:next'); }, []);
  const handleRestart     = useCallback(() => { socket.emit('room:restart'); }, []);
  const handleSendMessage = useCallback((text: string) => { socket.emit('chat:message', { text }); }, []);
  const handleSettings    = useCallback((roundTime: number, totalRounds: number) => { socket.emit('room:settings', { roundTime, totalRounds }); }, []);

  const handleLeave = useCallback(() => {
    socket.disconnect();
    socket.connect();
    setRoom(null);
    setMyPlayer(null);
    setPhase('home');
    setMessages([]);
    setGamePhase(null);
    setRoundInfo(null);
    setRevealItem(null);
    setFinishedData(null);
    setCountdown(null);
  }, []);

  return (
    <div className="min-h-screen text-white overflow-x-hidden" style={{ background: '#1a000a' }}>
      <Toaster />

      {/* ── Connection badge ── */}
      <div className={`fixed top-4 right-4 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border backdrop-blur-xl ${
        connected
          ? 'text-emerald-300 online-badge'
          : 'text-red-400 animate-pulse'
      }`}
        style={!connected ? { background: 'rgba(150,0,0,0.3)', border: '1px solid rgba(200,0,0,0.4)' } : {}}>
        <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
        {connected ? <IconWifi size={11} /> : <IconWifiOff size={11} />}
        {connected ? 'Online' : 'Offline'}
      </div>

      {/* ── Countdown overlay ── */}
      {countdown !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-xl"
          style={{ background: 'rgba(10,0,8,0.92)' }}>
          {/* BG gradients */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px]"
              style={{ background: 'radial-gradient(circle, rgba(194,24,91,0.4) 0%, transparent 70%)' }} />
            <div className="absolute bottom-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full blur-[100px]"
              style={{ background: 'radial-gradient(circle, rgba(123,31,162,0.3) 0%, transparent 70%)' }} />
          </div>

          <div className="relative text-center">
            {/* Outer ring */}
            <div className="relative inline-flex items-center justify-center mb-8">
              <div className="absolute w-64 h-64 rounded-full border-4 opacity-20 animate-spin-slow"
                style={{ borderColor: 'rgba(194,24,91,0.6)', borderTopColor: 'transparent' }} />
              <div className="absolute w-48 h-48 rounded-full border-2 opacity-30"
                style={{ borderColor: 'rgba(123,31,162,0.5)', animation: 'spin-slow 8s linear infinite reverse' }} />
              {/* Glow */}
              <div className="absolute w-40 h-40 rounded-full blur-3xl animate-glow-pulse"
                style={{ background: 'rgba(194,24,91,0.5)' }} />
              {/* Number */}
              <div
                key={countdown}
                className="relative text-[120px] font-black leading-none animate-countdown"
                style={{
                  background: 'linear-gradient(135deg, #ff6b9d, #c2185b, #7b1fa2)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  textShadow: 'none',
                  filter: 'drop-shadow(0 0 40px rgba(194,24,91,0.8))',
                }}
              >
                {countdown}
              </div>
            </div>
            <p className="text-4xl text-white font-black tracking-wider mb-3">Игра начинается!</p>
            <p className="text-white/40 text-lg">Приготовьтесь рисовать и угадывать...</p>
          </div>
        </div>
      )}

      {/* ── Screens ── */}
      {phase === 'home' && (
        <HomeScreen
          onCreate={handleCreateRoom}
          onJoin={handleJoinRoom}
          connected={connected}
        />
      )}
      {phase === 'lobby' && room && myPlayer && (
        <LobbyScreen
          room={room}
          myPlayer={myPlayer}
          messages={messages}
          onStart={handleStartGame}
          onSettings={handleSettings}
          onSendMessage={handleSendMessage}
          onLeave={handleLeave}
        />
      )}
      {phase === 'game' && room && myPlayer && roundInfo && (
        <GameScreen
          room={room}
          myPlayer={myPlayer}
          roundInfo={roundInfo}
          gamePhase={gamePhase!}
          messages={messages}
          onSubmitWrite={handleSubmitWrite}
          onSubmitDraw={handleSubmitDraw}
          onSendMessage={handleSendMessage}
        />
      )}
      {phase === 'reveal' && room && myPlayer && revealItem && (
        <RevealScreen
          room={room}
          myPlayer={myPlayer}
          revealItem={revealItem}
          messages={messages}
          onNext={handleRevealNext}
          onSendMessage={handleSendMessage}
        />
      )}
      {phase === 'finished' && room && myPlayer && finishedData && (
        <FinishedScreen
          room={room}
          myPlayer={myPlayer}
          finishedData={finishedData}
          onRestart={handleRestart}
          onLeave={handleLeave}
        />
      )}
    </div>
  );
}
