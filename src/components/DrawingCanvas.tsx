import { useRef, useState, useEffect, useCallback } from 'react';
import {
  IconBrush, IconFill, IconEraser, IconUndo, IconRedo, IconTrash, IconCheck, IconPalette
} from './Icons';

interface Props {
  onExport: (dataUrl: string) => void;
}

const PALETTE: string[] = [
  '#FFFFFF', '#F5F5F5', '#BDBDBD', '#757575', '#424242', '#000000',
  '#F44336', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#2196F3',
  '#03A9F4', '#00BCD4', '#009688', '#4CAF50', '#8BC34A', '#CDDC39',
  '#FFEB3B', '#FFC107', '#FF9800', '#FF5722', '#795548', '#607D8B',
  '#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', '#BAE1FF', '#E8BAFF',
  '#C2185B', '#880E4F', '#7B1FA2', '#4A148C', '#1A237E', '#B71C1C',
];

const BRUSH_SIZES = [
  { px: 2,  label: 'XS' },
  { px: 5,  label: 'S' },
  { px: 10, label: 'M' },
  { px: 18, label: 'L' },
  { px: 30, label: 'XL' },
  { px: 50, label: 'XXL' },
];

// Sketch templates (URL картинки для трассировки)
const SKETCHES = [
  { label: 'Кот',     url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Gatto_europeo4.jpg/640px-Gatto_europeo4.jpg' },
  { label: 'Собака',  url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/YellowLabradorLooking_new.jpg/640px-YellowLabradorLooking_new.jpg' },
  { label: 'Дом',     url: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=300&fit=crop' },
  { label: 'Горы',    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop' },
  { label: 'Цветок',  url: 'https://images.unsplash.com/photo-1490750967868-88df5691cc2a?w=400&h=300&fit=crop' },
  { label: 'Машина',  url: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400&h=300&fit=crop' },
  { label: 'Пицца',   url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop' },
  { label: 'Дракон',  url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop' },
];

type ToolType = 'brush' | 'fill' | 'eraser' | 'line' | 'rect' | 'circle';

const BG_COLOR = '#1a0010';

export default function DrawingCanvas({ onExport }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#FFFFFF');
  const [brushSize, setBrushSize] = useState(10);
  const [tool, setTool] = useState<ToolType>('brush');
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const startPos = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const historyIndexRef = useRef(-1);
  const [histVersion, setHistVersion] = useState(0);

  // Sketch / reference image overlay
  const [showSketches, setShowSketches] = useState(false);
  const [referenceImg, setReferenceImg] = useState<string | null>(null);
  const [refOpacity, setRefOpacity] = useState(30);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Opacity brush
  const [brushOpacity, setBrushOpacity] = useState(100);

  const saveHistory = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current.push(img);
    if (historyRef.current.length > 50) historyRef.current.shift();
    historyIndexRef.current = historyRef.current.length - 1;
    setHistVersion(v => v + 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveHistory();
  }, [saveHistory]);

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    if ('touches' in e) {
      const t = e.touches[0] || e.changedTouches[0];
      return { x: (t.clientX - rect.left) * sx, y: (t.clientY - rect.top) * sy };
    }
    return { x: ((e as React.MouseEvent).clientX - rect.left) * sx, y: ((e as React.MouseEvent).clientY - rect.top) * sy };
  };

  const floodFill = (canvas: HTMLCanvasElement, x: number, y: number, hex: string) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= canvas.width || py < 0 || py >= canvas.height) return;
    const idx = (py * canvas.width + px) * 4;
    const tR = d[idx], tG = d[idx+1], tB = d[idx+2], tA = d[idx+3];
    const h = hex.replace('#','');
    const fR = parseInt(h.slice(0,2),16), fG = parseInt(h.slice(2,4),16), fB = parseInt(h.slice(4,6),16);
    if (tR===fR && tG===fG && tB===fB) return;
    const match = (i: number) =>
      Math.abs(d[i]-tR)<40 && Math.abs(d[i+1]-tG)<40 && Math.abs(d[i+2]-tB)<40 && Math.abs(d[i+3]-tA)<40;
    const stack = [px + py*canvas.width];
    const vis = new Uint8Array(canvas.width*canvas.height);
    while (stack.length) {
      const p = stack.pop()!;
      if (vis[p]) continue;
      vis[p] = 1;
      const i = p*4;
      if (!match(i)) continue;
      d[i]=fR; d[i+1]=fG; d[i+2]=fB; d[i+3]=255;
      const x2 = p%canvas.width, y2 = Math.floor(p/canvas.width);
      if (x2>0) stack.push(p-1);
      if (x2<canvas.width-1) stack.push(p+1);
      if (y2>0) stack.push(p-canvas.width);
      if (y2<canvas.height-1) stack.push(p+canvas.width);
    }
    ctx.putImageData(img, 0, 0);
  };

  const hexToRgba = (hex: string, opacity: number) => {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0,2), 16);
    const g = parseInt(h.slice(2,4), 16);
    const b = parseInt(h.slice(4,6), 16);
    return `rgba(${r},${g},${b},${opacity/100})`;
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pos = getPos(e, canvas);
    saveHistory();

    if (tool === 'fill') {
      floodFill(canvas, pos.x, pos.y, color);
      return;
    }

    setIsDrawing(true);
    lastPos.current = pos;
    startPos.current = pos;

    if (tool === 'brush' || tool === 'eraser') {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const actualColor = tool === 'eraser' ? BG_COLOR : hexToRgba(color, brushOpacity);
      const actualSize = tool === 'eraser' ? brushSize * 2.5 : brushSize;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, actualSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = actualColor;
      ctx.fill();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !lastPos.current || !startPos.current) return;
    const pos = getPos(e, canvas);

    if (tool === 'brush' || tool === 'eraser') {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const actualColor = tool === 'eraser' ? BG_COLOR : hexToRgba(color, brushOpacity);
      const actualSize = tool === 'eraser' ? brushSize * 2.5 : brushSize;
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.strokeStyle = actualColor;
      ctx.lineWidth = actualSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      lastPos.current = pos;
    } else if (overlay && (tool === 'line' || tool === 'rect' || tool === 'circle')) {
      // Draw preview on overlay
      const ctx = overlay.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, overlay.width, overlay.height);
      ctx.strokeStyle = hexToRgba(color, brushOpacity);
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(startPos.current.x, startPos.current.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      } else if (tool === 'rect') {
        ctx.strokeRect(
          startPos.current.x, startPos.current.y,
          pos.x - startPos.current.x, pos.y - startPos.current.y
        );
      } else if (tool === 'circle') {
        const rx = Math.abs(pos.x - startPos.current.x) / 2;
        const ry = Math.abs(pos.y - startPos.current.y) / 2;
        const cx = startPos.current.x + (pos.x - startPos.current.x) / 2;
        const cy = startPos.current.y + (pos.y - startPos.current.y) / 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  const stopDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    setIsDrawing(false);

    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay || !startPos.current) {
      lastPos.current = null;
      startPos.current = null;
      return;
    }

    // Commit overlay shapes to main canvas
    if (tool === 'line' || tool === 'rect' || tool === 'circle') {
      const mainCtx = canvas.getContext('2d');
      const ovCtx = overlay.getContext('2d');
      if (mainCtx && ovCtx) {
        mainCtx.drawImage(overlay, 0, 0);
        ovCtx.clearRect(0, 0, overlay.width, overlay.height);
      }
    }

    lastPos.current = null;
    startPos.current = null;
  };

  const undo = () => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current--;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setHistVersion(v => v + 1);
  };

  const redo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current++;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setHistVersion(v => v + 1);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveHistory();
  };

  const loadSketch = (url: string) => {
    setReferenceImg(url);
    setShowSketches(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setReferenceImg(ev.target?.result as string);
      setShowSketches(false);
    };
    reader.readAsDataURL(file);
  };

  const canUndo = historyIndexRef.current > 0;
  const canRedo = historyIndexRef.current < historyRef.current.length - 1;
  void histVersion;

  const TOOLS: { id: ToolType; label: string; Icon: React.FC<{size?: number; className?: string}> }[] = [
    { id: 'brush',  label: 'Кисть',    Icon: IconBrush },
    { id: 'eraser', label: 'Ластик',   Icon: IconEraser },
    { id: 'fill',   label: 'Заливка',  Icon: IconFill },
    { id: 'line',   label: 'Линия',    Icon: IconLine },
    { id: 'rect',   label: 'Прямоуг.', Icon: IconRect },
    { id: 'circle', label: 'Круг',     Icon: IconCircle },
  ];

  const cursorStyle = tool === 'fill' ? 'cell' : 'crosshair';

  return (
    <div className="flex flex-col gap-3 w-full select-none">

      {/* ── TOOLBAR ── */}
      <div className="rounded-2xl p-3 flex flex-wrap items-center gap-2 shadow-xl"
        style={{ background: 'rgba(30,0,20,0.85)', border: '1px solid rgba(194,24,91,0.2)', backdropFilter: 'blur(20px)' }}>

        {/* Tools */}
        <div className="flex gap-1 flex-wrap">
          {TOOLS.map(({ id, Icon, label }) => (
            <button
              key={id}
              onClick={() => setTool(id)}
              title={label}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                tool === id ? 'tool-active' : 'text-white/40 hover:text-white/70'
              }`}
              style={tool === id
                ? { background: 'linear-gradient(135deg, rgba(194,24,91,0.3), rgba(123,31,162,0.3))', borderColor: 'rgba(194,24,91,0.6)' }
                : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)' }
              }
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="w-px h-6 bg-white/10 hidden sm:block" />

        {/* Undo/Redo/Clear */}
        <div className="flex gap-1">
          <button onClick={undo} disabled={!canUndo} title="Отменить (Ctrl+Z)"
            className="p-2 rounded-xl text-white/50 hover:text-white/80 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <IconUndo size={15} />
          </button>
          <button onClick={redo} disabled={!canRedo} title="Повторить"
            className="p-2 rounded-xl text-white/50 hover:text-white/80 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <IconRedo size={15} />
          </button>
          <button onClick={clear} title="Очистить холст"
            className="p-2 rounded-xl transition-all"
            style={{ background: 'rgba(211,47,47,0.1)', border: '1px solid rgba(211,47,47,0.25)', color: 'rgba(229,115,115,0.8)' }}>
            <IconTrash size={15} />
          </button>
        </div>

        <div className="w-px h-6 bg-white/10 hidden sm:block" />

        {/* Brush sizes */}
        <div className="flex gap-1 items-center">
          {BRUSH_SIZES.map(({ px, label }) => (
            <button
              key={px}
              onClick={() => setBrushSize(px)}
              title={`${label} (${px}px)`}
              className="flex items-center justify-center rounded-xl transition-all"
              style={{
                width: 32, height: 32,
                background: brushSize === px ? 'rgba(194,24,91,0.2)' : 'rgba(255,255,255,0.04)',
                border: brushSize === px ? '1px solid rgba(194,24,91,0.6)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div className="rounded-full"
                style={{
                  width: Math.min(px * 0.7 + 3, 22),
                  height: Math.min(px * 0.7 + 3, 22),
                  backgroundColor: tool === 'eraser' ? 'rgba(255,255,255,0.2)' : color,
                  border: tool === 'eraser' ? '1.5px dashed rgba(255,255,255,0.4)' : 'none',
                  opacity: brushOpacity / 100,
                }}
              />
            </button>
          ))}
        </div>

        <div className="w-px h-6 bg-white/10 hidden sm:block" />

        {/* Opacity */}
        <div className="flex items-center gap-2 min-w-[100px]">
          <span className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Прозрачность</span>
          <input type="range" min={5} max={100} step={5} value={brushOpacity}
            onChange={e => setBrushOpacity(+e.target.value)} className="w-16 cursor-pointer" />
          <span className="text-[10px] text-pink-400 font-bold w-7">{brushOpacity}%</span>
        </div>

        {/* Sketch button */}
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setShowSketches(v => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${showSketches ? 'tool-active' : ''}`}
            style={showSketches
              ? { background: 'rgba(123,31,162,0.3)', borderColor: 'rgba(123,31,162,0.6)', color: '#ce93d8' }
              : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }
            }
          >
            <IconSketch size={15} />
            <span className="hidden sm:inline">Эскизы</span>
          </button>

          <button
            onClick={() => onExport((() => {
              // Merge main canvas + overlay for export
              const canvas = canvasRef.current!;
              const exportCanvas = document.createElement('canvas');
              exportCanvas.width = canvas.width;
              exportCanvas.height = canvas.height;
              const ctx = exportCanvas.getContext('2d')!;
              ctx.drawImage(canvas, 0, 0);
              return exportCanvas.toDataURL('image/png', 0.9);
            })())}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-black text-sm text-white transition-all hover:scale-105 active:scale-95 shadow-lg"
            style={{ background: 'linear-gradient(135deg, #c2185b, #880e4f)', boxShadow: '0 4px 20px rgba(194,24,91,0.4)' }}
          >
            <IconCheck size={15} /> Отправить
          </button>
        </div>
      </div>

      {/* ── SKETCH PANEL ── */}
      {showSketches && (
        <div className="rounded-2xl p-4 animate-slide-up"
          style={{ background: 'rgba(30,0,20,0.85)', border: '1px solid rgba(123,31,162,0.3)', backdropFilter: 'blur(20px)' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-widest text-purple-300">
              Эскизы и референсы
            </span>
            <div className="flex items-center gap-2">
              {referenceImg && (
                <>
                  <span className="text-[10px] text-white/30 font-bold uppercase">Прозрачность: {refOpacity}%</span>
                  <input type="range" min={5} max={80} step={5} value={refOpacity}
                    onChange={e => setRefOpacity(+e.target.value)} className="w-20 cursor-pointer" />
                  <button
                    onClick={() => setReferenceImg(null)}
                    className="px-2 py-1 rounded-lg text-[10px] font-bold text-red-400 transition-all"
                    style={{ background: 'rgba(211,47,47,0.1)', border: '1px solid rgba(211,47,47,0.3)' }}
                  >
                    Убрать
                  </button>
                </>
              )}
              <label className="cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-300 transition-all"
                style={{ background: 'rgba(123,31,162,0.2)', border: '1px solid rgba(123,31,162,0.4)' }}>
                <IconUpload size={13} /> Загрузить
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {SKETCHES.map((s, i) => (
              <div key={i} className="flex flex-col gap-1">
                <button
                  onClick={() => loadSketch(s.url)}
                  className={`sketch-thumb w-full aspect-square ${referenceImg === s.url ? 'selected' : ''}`}
                >
                  <img src={s.url} alt={s.label} className="w-full h-full object-cover" />
                </button>
                <span className="text-[10px] text-white/35 text-center">{s.label}</span>
              </div>
            ))}
          </div>
          <p className="text-white/25 text-[10px] mt-3 text-center">
            Эскиз показывается полупрозрачным поверх холста — помогает рисовать контуры
          </p>
        </div>
      )}

      {/* ── COLOR PALETTE ── */}
      <div className="rounded-2xl p-3 shadow-xl"
        style={{ background: 'rgba(30,0,20,0.85)', border: '1px solid rgba(194,24,91,0.2)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <IconPalette size={14} className="text-pink-400/60 flex-shrink-0" />
          <div className="flex flex-wrap gap-1.5 flex-1">
            {PALETTE.map(c => (
              <button
                key={c}
                onClick={() => { setColor(c); if (tool === 'eraser') setTool('brush'); }}
                title={c}
                className="rounded-lg transition-all hover:scale-125 active:scale-95 border-2 flex-shrink-0"
                style={{
                  backgroundColor: c,
                  width: 26, height: 26,
                  borderColor: color === c && tool !== 'eraser' ? 'white' : 'transparent',
                  transform: color === c && tool !== 'eraser' ? 'scale(1.15)' : undefined,
                  boxShadow: color === c && tool !== 'eraser' ? `0 0 10px ${c}80` : 'none',
                }}
              />
            ))}

            {/* Custom color */}
            <label className="cursor-pointer flex-shrink-0" title="Свой цвет">
              <div className="w-[26px] h-[26px] rounded-lg flex items-center justify-center text-white/50 hover:text-white/80 font-black text-sm transition-all"
                style={{ border: '2px dashed rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.05)' }}>
                +
              </div>
              <input
                type="color"
                value={color}
                onChange={e => { setColor(e.target.value); if (tool === 'eraser') setTool('brush'); }}
                className="absolute opacity-0 w-0 h-0 pointer-events-none"
              />
            </label>
          </div>

          {/* Current color display */}
          <div className="flex items-center gap-2 flex-shrink-0 pl-3 border-l border-white/8">
            <div className="w-8 h-8 rounded-xl border-2 border-white/20 shadow-inner flex-shrink-0"
              style={{
                backgroundColor: tool === 'eraser' ? BG_COLOR : color,
                boxShadow: tool !== 'eraser' ? `0 0 12px ${color}60` : 'none',
              }}
            />
            <div className="hidden sm:flex flex-col">
              <span className="text-[9px] text-white/30 font-mono">{tool === 'eraser' ? 'ЛАСТИК' : color.toUpperCase()}</span>
              <span className="text-[9px] text-white/20">{brushOpacity}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── CANVAS AREA ── */}
      <div className="relative rounded-2xl overflow-hidden shadow-2xl"
        style={{ touchAction: 'none', background: BG_COLOR, border: '1px solid rgba(194,24,91,0.2)' }}>

        {/* Reference image overlay */}
        {referenceImg && (
          <div className="absolute inset-0 pointer-events-none z-10"
            style={{ opacity: refOpacity / 100 }}>
            <img src={referenceImg} alt="Референс" className="w-full h-full object-contain" />
          </div>
        )}

        {/* Grid overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.025] z-0"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Main drawing canvas */}
        <canvas
          ref={canvasRef}
          width={1000}
          height={560}
          className="w-full block relative z-20"
          style={{ touchAction: 'none', cursor: cursorStyle }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />

        {/* Overlay canvas for shape preview */}
        <canvas
          ref={overlayRef}
          width={1000}
          height={560}
          className="absolute inset-0 w-full h-full z-30 pointer-events-none"
          style={{ touchAction: 'none' }}
        />

        {/* Tool hint */}
        <div className="absolute bottom-3 right-3 z-40 px-3 py-1.5 rounded-xl text-[10px] font-bold"
          style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' }}>
          {tool === 'brush' && 'Свободное рисование'}
          {tool === 'eraser' && 'Ластик'}
          {tool === 'fill' && 'Клик — заливка'}
          {tool === 'line' && 'Тяни — линия'}
          {tool === 'rect' && 'Тяни — прямоугольник'}
          {tool === 'circle' && 'Тяни — эллипс'}
        </div>
      </div>
    </div>
  );
}

// ── EXTRA ICONS ──
function IconLine({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" className={className}>
      <line x1="5" y1="19" x2="19" y2="5" />
    </svg>
  );
}
function IconRect({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
    </svg>
  );
}
function IconCircle({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} className={className}>
      <ellipse cx="12" cy="12" rx="9" ry="6" />
    </svg>
  );
}
function IconSketch({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 3v18" />
    </svg>
  );
}
function IconUpload({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
