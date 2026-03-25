import { useState, useEffect, useRef, useCallback } from 'react';

interface Props { onClose: () => void; }

type GameId = 'menu' | 'telephone' | 'wordchain' | 'typeracer' | 'pixelguess' | 'memory' | 'reaction';

/* ══════════════════════════════════════════════════════════
   MINI-GAME: WORD CHAIN (Слово за словом)
══════════════════════════════════════════════════════════ */
function WordChainGame({ onBack }: { onBack: () => void }) {
  const WORDS_DB = ['арбуз','зима','апельсин','нос','слон','носорог','год','дерево','облако','омар','роза','айсберг','газета','альбом','мост','тигр','рысь','яблоко','опера','арфа'];
  const [chain, setChain] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!started || gameOver) return;
    const t = setInterval(() => {
      setTimeLeft(p => {
        if (p <= 1) { setGameOver(true); return 0; }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [started, gameOver]);

  const start = () => {
    const first = WORDS_DB[Math.floor(Math.random() * WORDS_DB.length)];
    setChain([first]);
    setUsedWords(new Set([first]));
    setStarted(true);
    setTimeLeft(60);
    setScore(0);
    setGameOver(false);
    setError('');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const submit = () => {
    const word = input.trim().toLowerCase().replace(/ё/g, 'е');
    if (!word) return;
    const lastWord = chain[chain.length - 1].replace(/ё/g, 'е');
    const lastLetter = lastWord[lastWord.length - 1];
    if (!word.startsWith(lastLetter)) {
      setError(`Слово должно начинаться на «${lastLetter.toUpperCase()}»`);
      return;
    }
    if (usedWords.has(word)) {
      setError('Это слово уже было!');
      return;
    }
    if (word.length < 2) {
      setError('Слово слишком короткое!');
      return;
    }
    setChain(p => [...p, word]);
    setUsedWords(p => new Set([...p, word]));
    setScore(p => p + word.length * 5 + (word.length > 6 ? 20 : 0));
    setInput('');
    setError('');
    setTimeLeft(p => Math.min(p + 3, 60));
  };

  return (
    <div className="flex flex-col h-full max-h-[85vh]">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="btn-secondary text-sm px-3 py-2">← Назад</button>
        <h2 className="text-xl font-black text-white">Слово за словом</h2>
        {started && !gameOver && (
          <div className="ml-auto flex items-center gap-4">
            <div className="text-white/60 text-sm">Очки: <span className="text-pink-400 font-black">{score}</span></div>
            <div className={`text-2xl font-black ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-white'}`}>{timeLeft}с</div>
          </div>
        )}
      </div>

      {!started ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
          <img src="https://cdn-icons-png.flaticon.com/512/1048/1048966.png" alt="" className="w-24 h-24 object-contain opacity-80" />
          <div>
            <h3 className="text-2xl font-black text-white mb-2">Слово за словом</h3>
            <p className="text-white/50 max-w-sm">Называй слова, каждое начинается с последней буквы предыдущего. За длинные слова больше очков! +3 секунды за каждый правильный ответ.</p>
          </div>
          <button onClick={start} className="btn-primary px-10 py-4 text-lg">Начать игру</button>
        </div>
      ) : gameOver ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
          <div className="text-6xl font-black grad-text">Время вышло!</div>
          <div className="glass-card p-6 text-center">
            <div className="text-white/60 text-sm mb-1">Итоговый счёт</div>
            <div className="text-5xl font-black" style={{ color: '#f48fb1' }}>{score}</div>
            <div className="text-white/40 text-sm mt-2">Слов составлено: {chain.length - 1}</div>
          </div>
          <div className="flex gap-3">
            <button onClick={start} className="btn-primary px-8 py-3">Ещё раз</button>
            <button onClick={onBack} className="btn-secondary px-8 py-3">Меню</button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Chain */}
          <div className="flex-1 overflow-y-auto flex flex-col-reverse gap-2 p-2">
            {[...chain].reverse().map((w, i) => (
              <div key={i} className="flex items-center gap-2 animate-slide-up">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
                  i === 0 ? 'bg-pink-500 text-white' : 'bg-white/10 text-white/40'
                }`}>{chain.length - i}</div>
                <div className={`px-4 py-2 rounded-2xl font-bold text-sm ${
                  i === 0
                    ? 'text-white'
                    : 'text-white/50 bg-white/5'
                }`}
                  style={i === 0 ? { background: 'linear-gradient(135deg,rgba(194,24,91,0.3),rgba(123,31,162,0.2))', border:'1px solid rgba(194,24,91,0.3)' } : {}}>
                  {w.toUpperCase()}
                  {i === 0 && (
                    <span className="ml-2 text-xs text-pink-400 opacity-60">
                      → следующее на «{w[w.length-1].toUpperCase()}»
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          {/* Input */}
          <div className="space-y-2">
            {error && <div className="text-red-400 text-sm text-center animate-slide-down">{error}</div>}
            <div className="flex gap-2">
              <input ref={inputRef} className="flex-1 word-input" placeholder={`Слово на «${chain[chain.length-1][chain[chain.length-1].length-1].toUpperCase()}»...`}
                value={input} onChange={e => { setInput(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && submit()} autoFocus />
              <button onClick={submit} className="btn-primary px-5 py-3 rounded-xl">OK</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MINI-GAME: TYPE RACER (Быстрые пальцы)
══════════════════════════════════════════════════════════ */
const TYPING_TEXTS = [
  'Быстрая коричневая лиса прыгает через ленивого пса прямо в лесу среди деревьев',
  'Художник рисует картину в тихой комнате когда за окном идёт снег и дует ветер',
  'Музыка играет тихо в пустом зале где раньше собирались тысячи людей каждый вечер',
  'Звёзды светят ярко в тёмном небе указывая путь странникам и морякам во тьме ночи',
  'Красный дракон летит над горами и его тень падает на долину покрытую цветами',
];

function TypeRacerGame({ onBack }: { onBack: () => void }) {
  const [textIdx] = useState(() => Math.floor(Math.random() * TYPING_TEXTS.length));
  const text = TYPING_TEXTS[textIdx];
  const [typed, setTyped] = useState('');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [errors, setErrors] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!started || finished) return;
    const t = setInterval(() => setElapsed(Date.now() - startTime), 100);
    return () => clearInterval(t);
  }, [started, finished, startTime]);

  const handleInput = (val: string) => {
    if (!started) {
      setStarted(true);
      setStartTime(Date.now());
    }
    if (val.length > text.length) return;
    let errs = 0;
    for (let i = 0; i < val.length; i++) {
      if (val[i] !== text[i]) errs++;
    }
    setErrors(errs);
    setTyped(val);
    if (val === text) {
      setFinished(true);
      setElapsed(Date.now() - startTime);
    }
  };

  const wpm = elapsed > 0 ? Math.round((text.split(' ').length / (elapsed / 60000))) : 0;
  const accuracy = typed.length > 0 ? Math.round(((typed.length - errors) / typed.length) * 100) : 100;
  const progress = (typed.length / text.length) * 100;

  const reset = () => {
    setTyped(''); setStarted(false); setFinished(false);
    setStartTime(0); setElapsed(0); setErrors(0);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="btn-secondary text-sm px-3 py-2">← Назад</button>
        <h2 className="text-xl font-black text-white">Быстрые пальцы</h2>
        {started && !finished && (
          <div className="ml-auto flex gap-4 text-sm">
            <span className="text-pink-400 font-bold">{wpm} WPM</span>
            <span className={accuracy < 90 ? 'text-red-400' : 'text-emerald-400'}>{accuracy}%</span>
          </div>
        )}
      </div>

      {finished ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center">
          <div className="text-4xl font-black grad-text">Готово!</div>
          <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
            {[
              { label: 'Скорость', val: `${wpm}`, unit: 'WPM', color: '#f48fb1' },
              { label: 'Точность', val: `${accuracy}`, unit: '%', color: '#81c784' },
              { label: 'Время', val: `${(elapsed/1000).toFixed(1)}`, unit: 'с', color: '#64b5f6' },
            ].map((s, i) => (
              <div key={i} className="glass-card p-4 text-center">
                <div className="text-3xl font-black" style={{ color: s.color }}>{s.val}<span className="text-lg">{s.unit}</span></div>
                <div className="text-white/40 text-xs mt-1">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={reset} className="btn-primary px-8 py-3">Ещё раз</button>
            <button onClick={onBack} className="btn-secondary px-8 py-3">Меню</button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-4">
          {/* Progress bar */}
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-full rounded-full transition-all duration-100"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #c2185b, #7b1fa2)' }} />
          </div>

          {/* Text display */}
          <div className="glass-card p-5 rounded-2xl flex-1 flex flex-col gap-4">
            <div className="text-lg leading-relaxed font-medium select-none" style={{ letterSpacing: '0.02em' }}>
              {text.split('').map((char, i) => {
                let color = 'rgba(255,255,255,0.35)';
                if (i < typed.length) {
                  color = typed[i] === char ? 'rgba(129,199,132,1)' : 'rgba(239,83,80,1)';
                } else if (i === typed.length) {
                  color = 'white';
                }
                return (
                  <span key={i} style={{ color, textDecoration: i < typed.length && typed[i] !== char ? 'underline' : 'none' }}>
                    {char}
                  </span>
                );
              })}
            </div>
            <input ref={inputRef}
              className="word-input"
              placeholder={started ? '' : 'Начни печатать чтобы запустить таймер...'}
              value={typed}
              onChange={e => handleInput(e.target.value)}
              autoFocus
            />
            {started && (
              <div className="flex justify-between text-xs text-white/40">
                <span>Время: {(elapsed/1000).toFixed(1)}с</span>
                <span>Ошибки: <span className="text-red-400">{errors}</span></span>
                <span>{typed.length}/{text.length} символов</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MINI-GAME: PIXEL GUESS (Угадай рисунок)
══════════════════════════════════════════════════════════ */
const PIXEL_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop', answer: 'дракон' },
  { url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop', answer: 'собака' },
  { url: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=300&fit=crop', answer: 'дом' },
  { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop', answer: 'горы' },
  { url: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400&h=300&fit=crop', answer: 'машина' },
  { url: 'https://images.unsplash.com/photo-1490750967868-88df5691cc2a?w=400&h=300&fit=crop', answer: 'цветок' },
  { url: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=400&h=300&fit=crop', answer: 'люди' },
  { url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop', answer: 'пицца' },
];

function PixelGuessGame({ onBack }: { onBack: () => void }) {
  const [imgIdx, setImgIdx] = useState(() => Math.floor(Math.random() * PIXEL_IMAGES.length));
  const [blur, setBlur] = useState(30);
  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState('');
  const [score, setScore] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [round, setRound] = useState(1);

  const item = PIXEL_IMAGES[imgIdx];

  const checkGuess = () => {
    const g = guess.trim().toLowerCase().replace(/ё/g, 'е');
    const a = item.answer.replace(/ё/g, 'е');
    if (g === a || a.includes(g)) {
      const pts = Math.max(10, 100 - attempts * 20 - (30 - blur));
      setScore(pts);
      setTotalScore(p => p + pts);
      setSolved(true);
      setHint('');
    } else {
      setAttempts(p => p + 1);
      setBlur(p => Math.max(0, p - 6));
      setHint('Неверно! Картинка стала чётче.');
      setTimeout(() => setHint(''), 1500);
    }
    setGuess('');
  };

  const nextRound = () => {
    setImgIdx(Math.floor(Math.random() * PIXEL_IMAGES.length));
    setBlur(30); setGuess(''); setAttempts(0);
    setSolved(false); setHint(''); setScore(0);
    setRound(p => p + 1);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="btn-secondary text-sm px-3 py-2">← Назад</button>
        <h2 className="text-xl font-black text-white">Угадай рисунок</h2>
        <div className="ml-auto flex gap-4 text-sm">
          <span className="text-white/50">Раунд {round}</span>
          <span className="text-pink-400 font-bold">{totalScore} очков</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {/* Image */}
        <div className="relative rounded-2xl overflow-hidden flex-1 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.4)', minHeight: '200px', maxHeight: '280px' }}>
          <img src={item.url} alt="guess" className="w-full h-full object-cover transition-all duration-500"
            style={{ filter: `blur(${blur}px) saturate(0.5)`, transform: 'scale(1.1)' }} />
          {solved && (
            <div className="absolute inset-0 flex flex-col items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.6)' }}>
              <div className="text-4xl font-black text-emerald-400 mb-2">Верно!</div>
              <div className="text-white text-lg font-bold">{item.answer.toUpperCase()}</div>
              <div className="text-pink-400 font-bold mt-1">+{score} очков</div>
            </div>
          )}
          {/* Blur level indicator */}
          <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-bold"
            style={{ background: 'rgba(0,0,0,0.6)' }}>
            Чёткость: {Math.round((30 - blur) / 30 * 100)}%
          </div>
        </div>

        {hint && <div className="text-yellow-400 text-sm text-center animate-slide-down">{hint}</div>}

        {!solved ? (
          <div className="flex gap-2">
            <input className="flex-1 word-input" placeholder="Что изображено? Введи ответ..."
              value={guess} onChange={e => setGuess(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && checkGuess()} autoFocus />
            <button onClick={checkGuess} className="btn-primary px-5 rounded-xl">
              Угадать
            </button>
          </div>
        ) : (
          <div className="flex gap-3 justify-center">
            <button onClick={nextRound} className="btn-primary px-8 py-3">Следующий</button>
            <button onClick={onBack} className="btn-secondary px-8 py-3">Меню</button>
          </div>
        )}

        <div className="text-center text-xs text-white/30">
          Попытки: {attempts} · Каждый неверный ответ делает картинку чётче
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MINI-GAME: MEMORY ARTIST (Память художника)
══════════════════════════════════════════════════════════ */
const MEMORY_IMAGES = [
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1490750967868-88df5691cc2a?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=300&h=300&fit=crop',
];

function MemoryGame({ onBack }: { onBack: () => void }) {
  const [cards] = useState(() => {
    const imgs = [...MEMORY_IMAGES, ...MEMORY_IMAGES];
    return imgs.map((url, i) => ({ id: i, url, matched: false })).sort(() => Math.random() - 0.5);
  });
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);
  const [lock, setLock] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => setTime(p => p + 1), 1000);
    return () => clearInterval(t);
  }, [finished]);

  const flip = (id: number) => {
    if (lock || flipped.includes(id) || matched.includes(id)) return;
    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);
    if (newFlipped.length === 2) {
      setMoves(p => p + 1);
      setLock(true);
      const [a, b] = newFlipped;
      const cardA = cards[a], cardB = cards[b];
      if (cardA.url === cardB.url) {
        const newMatched = [...matched, a, b];
        setMatched(newMatched);
        setFlipped([]);
        setLock(false);
        if (newMatched.length === cards.length) setFinished(true);
      } else {
        setTimeout(() => { setFlipped([]); setLock(false); }, 900);
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="btn-secondary text-sm px-3 py-2">← Назад</button>
        <h2 className="text-xl font-black text-white">Память художника</h2>
        <div className="ml-auto flex gap-4 text-sm">
          <span className="text-white/50">{time}с</span>
          <span className="text-pink-400 font-bold">{moves} ходов</span>
        </div>
      </div>

      {finished ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center">
          <div className="text-4xl font-black grad-text">Победа!</div>
          <div className="glass-card p-6">
            <div className="text-5xl font-black text-pink-400">{moves}</div>
            <div className="text-white/50 text-sm mt-1">ходов · {time} секунд</div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => window.location.reload()} className="btn-primary px-8 py-3">Ещё раз</button>
            <button onClick={onBack} className="btn-secondary px-8 py-3">Меню</button>
          </div>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-4 gap-2 content-start">
          {cards.map((card, i) => {
            const isFlipped = flipped.includes(i) || matched.includes(i);
            return (
              <button key={i} onClick={() => flip(i)}
                className="aspect-square rounded-xl overflow-hidden relative transition-all duration-300"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: matched.includes(i) ? '2px solid rgba(129,199,132,0.6)' : '2px solid rgba(255,255,255,0.08)',
                  transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(0deg)',
                }}>
                {isFlipped ? (
                  <img src={card.url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, rgba(194,24,91,0.2), rgba(123,31,162,0.2))' }}>
                    <div className="text-2xl font-black text-white/20">?</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MINI-GAME: REACTION TEST (Тест реакции)
══════════════════════════════════════════════════════════ */
function ReactionGame({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'ready' | 'result' | 'toosoon'>('idle');
  const [reactionTime, setReactionTime] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRef = useRef(0);

  const start = () => {
    setPhase('waiting');
    const delay = 2000 + Math.random() * 4000;
    timerRef.current = setTimeout(() => {
      setPhase('ready');
      startRef.current = Date.now();
    }, delay);
  };

  const click = () => {
    if (phase === 'idle' || phase === 'result' || phase === 'toosoon') {
      start();
    } else if (phase === 'waiting') {
      if (timerRef.current) clearTimeout(timerRef.current);
      setPhase('toosoon');
    } else if (phase === 'ready') {
      const rt = Date.now() - startRef.current;
      setReactionTime(rt);
      setAttempts(p => [...p, rt]);
      setBest(p => p === null ? rt : Math.min(p, rt));
      setPhase('result');
    }
  };

  const avg = attempts.length > 0 ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length) : 0;

  const getColor = (ms: number) => {
    if (ms < 200) return '#81c784';
    if (ms < 300) return '#fff176';
    if (ms < 450) return '#ffb74d';
    return '#ef5350';
  };

  const getRating = (ms: number) => {
    if (ms < 150) return 'Сверхчеловек!';
    if (ms < 200) return 'Отлично!';
    if (ms < 280) return 'Хорошо';
    if (ms < 380) return 'Нормально';
    if (ms < 500) return 'Медленно';
    return 'Попробуй ещё';
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="btn-secondary text-sm px-3 py-2">← Назад</button>
        <h2 className="text-xl font-black text-white">Тест реакции</h2>
        {attempts.length > 0 && (
          <div className="ml-auto flex gap-4 text-sm">
            <span className="text-white/50">Лучший: <span className="text-emerald-400 font-bold">{best}мс</span></span>
            <span className="text-white/50">Среднее: <span className="text-pink-400 font-bold">{avg}мс</span></span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {/* Main button area */}
        <button onClick={click} className="flex-1 rounded-3xl flex flex-col items-center justify-center gap-4 transition-all duration-200 active:scale-[0.98] min-h-[200px]"
          style={{
            background: phase === 'ready'
              ? 'linear-gradient(135deg, #2e7d32, #1b5e20)'
              : phase === 'waiting'
              ? 'linear-gradient(135deg, #b71c1c, #880e4f)'
              : phase === 'toosoon'
              ? 'linear-gradient(135deg, #e65100, #bf360c)'
              : 'linear-gradient(135deg, rgba(60,0,30,0.6), rgba(40,0,50,0.5))',
            border: `2px solid ${phase === 'ready' ? 'rgba(129,199,132,0.5)' : 'rgba(255,255,255,0.1)'}`,
            boxShadow: phase === 'ready' ? '0 0 60px rgba(76,175,80,0.4)' : 'none',
          }}>
          {phase === 'idle' && (
            <>
              <img src="https://cdn-icons-png.flaticon.com/512/1830/1830893.png" alt="" className="w-20 h-20 object-contain opacity-60" />
              <div className="text-white font-black text-xl">Нажми для начала</div>
              <div className="text-white/40 text-sm">Нажми когда экран станет зелёным</div>
            </>
          )}
          {phase === 'waiting' && (
            <>
              <div className="text-white font-black text-2xl">Подожди...</div>
              <div className="text-white/50 text-sm">Не нажимай! Жди зелёного сигнала</div>
              <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin" />
            </>
          )}
          {phase === 'ready' && (
            <>
              <div className="text-white font-black text-4xl animate-countdown">ЖМИ!</div>
              <div className="text-white/70 text-lg">Нажми как можно быстрее!</div>
            </>
          )}
          {phase === 'toosoon' && (
            <>
              <div className="text-white font-black text-2xl">Слишком рано!</div>
              <div className="text-white/50">Нажми чтобы попробовать снова</div>
            </>
          )}
          {phase === 'result' && (
            <>
              <div className="font-black text-6xl" style={{ color: getColor(reactionTime) }}>{reactionTime}<span className="text-2xl">мс</span></div>
              <div className="text-white font-bold text-xl">{getRating(reactionTime)}</div>
              <div className="text-white/40 text-sm">Нажми чтобы попробовать снова</div>
            </>
          )}
        </button>

        {/* Attempts history */}
        {attempts.length > 0 && (
          <div className="glass-card p-4 rounded-2xl">
            <div className="text-xs text-white/40 font-bold uppercase tracking-wider mb-2">История попыток</div>
            <div className="flex gap-2 flex-wrap">
              {attempts.map((rt, i) => (
                <div key={i} className="px-3 py-1.5 rounded-full text-xs font-black"
                  style={{ background: `${getColor(rt)}22`, color: getColor(rt), border: `1px solid ${getColor(rt)}44` }}>
                  {rt}мс
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MINI-GAME: TELEPHONE (Сломанный телефон)
══════════════════════════════════════════════════════════ */
function TelephoneGame({ onBack }: { onBack: () => void }) {
  const PHRASES = [
    'Розовый слон летит на Луну',
    'Кот учит математику на дереве',
    'Дракон печёт пироги под водой',
    'Робот танцует с рыбами в лесу',
    'Волшебник готовит борщ на облаке',
    'Пингвин играет на гитаре в пустыне',
  ];

  const [phase, setPhase] = useState<'start' | 'play' | 'result'>('start');
  const [original] = useState(() => PHRASES[Math.floor(Math.random() * PHRASES.length)]);
  const [chain, setChain] = useState<{ type: 'text' | 'draw', content: string }[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [step, setStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const totalSteps = 6;

  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    return { x: (clientX - rect.left) * (canvas.width / rect.width), y: (clientY - rect.top) * (canvas.height / rect.height) };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#1a000a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [step]);

  const startDraw = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.preventDefault();
    setIsDrawing(true);
    lastPos.current = getPos(e, canvas);
  }, []);

  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.preventDefault();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e, canvas);
    ctx.beginPath();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.moveTo(lastPos.current!.x, lastPos.current!.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  }, [isDrawing]);

  const stopDraw = useCallback(() => { setIsDrawing(false); lastPos.current = null; }, []);

  const currentType = step % 2 === 0 ? 'text' : 'draw';
  const currentPrompt = step === 0 ? original : (chain[chain.length - 1]?.content || '');

  const submitStep = () => {
    let content = currentInput.trim();
    if (!content && currentType === 'text') return;
    if (currentType === 'draw') {
      content = canvasRef.current?.toDataURL() || '';
    }
    const newChain: { type: 'text' | 'draw'; content: string }[] = [...chain, { type: currentType, content }];
    setChain(newChain);
    setCurrentInput('');
    if (step + 1 >= totalSteps) {
      setPhase('result');
    } else {
      setStep(p => p + 1);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="btn-secondary text-sm px-3 py-2">← Назад</button>
        <h2 className="text-xl font-black text-white">Сломанный телефон</h2>
        {phase === 'play' && (
          <div className="ml-auto text-sm text-white/50">Шаг {step + 1}/{totalSteps}</div>
        )}
      </div>

      {phase === 'start' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
          <img src="https://cdn-icons-png.flaticon.com/512/545/545248.png" alt="" className="w-24 h-24 object-contain opacity-70" />
          <div>
            <h3 className="text-2xl font-black text-white mb-2">Сломанный телефон</h3>
            <p className="text-white/50 max-w-sm text-sm">
              Смотри на фразу — рисуй — угадывай рисунок — пиши — рисуй...
              Посмотри как фраза меняется к концу!
            </p>
          </div>
          <div className="glass-card p-4 text-center">
            <div className="text-white/40 text-xs mb-2">Начальная фраза:</div>
            <div className="text-white font-black text-lg">{original}</div>
          </div>
          <button onClick={() => setPhase('play')} className="btn-primary px-10 py-4 text-lg">Начать!</button>
        </div>
      )}

      {phase === 'play' && (
        <div className="flex-1 flex flex-col gap-4">
          {/* Progress */}
          <div className="flex gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div key={i} className="flex-1 h-1.5 rounded-full transition-all"
                style={{ background: i < step ? 'linear-gradient(90deg,#c2185b,#7b1fa2)' : i === step ? 'rgba(194,24,91,0.5)' : 'rgba(255,255,255,0.08)' }} />
            ))}
          </div>

          {/* Prompt */}
          <div className="glass-card p-4 rounded-2xl">
            <div className="text-white/40 text-xs mb-2 font-bold uppercase tracking-wider">
              {currentType === 'text' ? 'Опиши рисунок словами:' : 'Нарисуй эту фразу:'}
            </div>
            {step === 0 || currentType === 'draw' ? (
              <div className="text-white font-black text-base">{currentPrompt}</div>
            ) : (
              chain[chain.length - 1]?.type === 'draw' ? (
                <img src={chain[chain.length - 1].content} alt="prev" className="w-full max-h-40 object-contain rounded-xl" />
              ) : (
                <div className="text-white font-black text-base">{currentPrompt}</div>
              )
            )}
          </div>

          {/* Input area */}
          {currentType === 'text' ? (
            <div className="flex gap-2">
              <input className="flex-1 word-input" placeholder="Опиши что видишь..."
                value={currentInput} onChange={e => setCurrentInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submitStep()} autoFocus />
              <button onClick={submitStep} disabled={!currentInput.trim()} className="btn-primary px-5 rounded-xl disabled:opacity-30">OK</button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-3">
              <canvas ref={canvasRef} width={600} height={200}
                className="w-full rounded-2xl touch-none cursor-crosshair flex-1"
                style={{ background: '#1a000a', border: '1px solid rgba(255,255,255,0.1)', maxHeight: '200px' }}
                onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw}
                onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw} />
              <button onClick={submitStep} className="btn-primary py-3">Готово →</button>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && (
        <div className="flex-1 overflow-y-auto space-y-3">
          <div className="text-center mb-2">
            <div className="text-white font-black text-lg">Цепочка трансформаций</div>
            <div className="text-white/40 text-xs">Началось с: <span className="text-pink-400">«{original}»</span></div>
          </div>
          {chain.map((item, i) => (
            <div key={i} className="glass-card p-4 rounded-2xl animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="text-white/35 text-xs font-bold mb-2">{i % 2 === 0 ? `Шаг ${i+1}: Фраза` : `Шаг ${i+1}: Рисунок`}</div>
              {item.type === 'text' ? (
                <div className="text-white font-bold">{item.content}</div>
              ) : (
                <img src={item.content} alt="" className="w-full max-h-32 object-contain rounded-xl" style={{ background: '#1a000a' }} />
              )}
            </div>
          ))}
          <div className="flex gap-3 justify-center pt-2">
            <button onClick={() => { setChain([]); setStep(0); setPhase('start'); }} className="btn-primary px-8 py-3">Ещё раз</button>
            <button onClick={onBack} className="btn-secondary px-8 py-3">Меню</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN MINIGAMES HUB
══════════════════════════════════════════════════════════ */
const GAMES = [
  {
    id: 'telephone' as GameId,
    name: 'Сломанный телефон',
    desc: 'Пиши → Рисуй → Угадывай → смотри как всё перекручивается!',
    bg: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=220&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/545/545248.png',
    color: '#e91e8c',
    players: 'Одиночная',
    difficulty: 'Весело',
  },
  {
    id: 'wordchain' as GameId,
    name: 'Слово за словом',
    desc: 'Называй слова с последней буквы предыдущего — успей за 60 сек!',
    bg: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=220&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/1048/1048966.png',
    color: '#7b1fa2',
    players: 'Одиночная',
    difficulty: 'Средне',
  },
  {
    id: 'typeracer' as GameId,
    name: 'Быстрые пальцы',
    desc: 'Напечатай текст как можно быстрее и точнее — тест скорости набора',
    bg: 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=400&h=220&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/3143/3143458.png',
    color: '#1976d2',
    players: 'Одиночная',
    difficulty: 'Средне',
  },
  {
    id: 'pixelguess' as GameId,
    name: 'Угадай рисунок',
    desc: 'Картинка размытая — угадай что на ней! Чем быстрее — тем больше очков',
    bg: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=220&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/1041/1041373.png',
    color: '#ff6f00',
    players: 'Одиночная',
    difficulty: 'Легко',
  },
  {
    id: 'memory' as GameId,
    name: 'Память художника',
    desc: 'Переворачивай карточки и находи пары одинаковых изображений',
    bg: 'https://images.unsplash.com/photo-1490750967868-88df5691cc2a?w=400&h=220&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/2702/2702154.png',
    color: '#00897b',
    players: 'Одиночная',
    difficulty: 'Средне',
  },
  {
    id: 'reaction' as GameId,
    name: 'Тест реакции',
    desc: 'Нажми точно в нужный момент — проверь скорость своей реакции в мс!',
    bg: 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=400&h=220&fit=crop',
    icon: 'https://cdn-icons-png.flaticon.com/512/1830/1830893.png',
    color: '#f44336',
    players: 'Одиночная',
    difficulty: 'Легко',
  },
];

export default function MiniGames({ onClose }: Props) {
  const [activeGame, setActiveGame] = useState<GameId>('menu');

  return (
    <div className="mg-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="relative w-full max-w-2xl max-h-[90vh] mx-4 flex flex-col animate-scale-in"
        style={{ background: 'linear-gradient(160deg, #1e0012 0%, #2a0020 40%, #1a0028 100%)', border: '1px solid rgba(194,24,91,0.25)', borderRadius: '28px', boxShadow: '0 40px 120px rgba(0,0,0,0.8), 0 0 0 1px rgba(194,24,91,0.15)' }}>

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            {activeGame !== 'menu' && (
              <button onClick={() => setActiveGame('menu')} className="btn-secondary text-sm px-3 py-1.5 mr-1">← Меню</button>
            )}
            <img src="https://papik.pro/grafic/uploads/posts/2023-04/thumbs/1681535736_papik-pro-p-logotip-cheloveka-pauka-vektor-5.png"
              alt="logo" className="w-8 h-8 object-contain" />
            <h1 className="text-lg font-black grad-text">
              {activeGame === 'menu' ? 'Мини-игры' : GAMES.find(g => g.id === activeGame)?.name}
            </h1>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-all hover:bg-white/10"
            style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeGame === 'menu' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GAMES.map((game, i) => (
                <button key={game.id} onClick={() => setActiveGame(game.id)}
                  className="minigame-card p-4 text-left animate-slide-up"
                  style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="absolute inset-0 rounded-3xl overflow-hidden">
                    <img src={game.bg} alt="" className="w-full h-full object-cover opacity-15" />
                    <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${game.color}33, transparent)` }} />
                  </div>
                  <div className="relative flex gap-3 items-start">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${game.color}25`, border: `1px solid ${game.color}44` }}>
                      <img src={game.icon} alt="" className="w-7 h-7 object-contain"
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-white text-sm mb-0.5">{game.name}</div>
                      <div className="text-white/45 text-xs leading-snug line-clamp-2">{game.desc}</div>
                      <div className="flex gap-2 mt-2">
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                          style={{ background: `${game.color}22`, color: game.color }}>{game.difficulty}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold text-white/40"
                          style={{ background: 'rgba(255,255,255,0.06)' }}>{game.players}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeGame === 'telephone'  && <TelephoneGame  onBack={() => setActiveGame('menu')} />}
          {activeGame === 'wordchain'  && <WordChainGame  onBack={() => setActiveGame('menu')} />}
          {activeGame === 'typeracer'  && <TypeRacerGame  onBack={() => setActiveGame('menu')} />}
          {activeGame === 'pixelguess' && <PixelGuessGame onBack={() => setActiveGame('menu')} />}
          {activeGame === 'memory'     && <MemoryGame     onBack={() => setActiveGame('menu')} />}
          {activeGame === 'reaction'   && <ReactionGame   onBack={() => setActiveGame('menu')} />}
        </div>
      </div>
    </div>
  );
}
