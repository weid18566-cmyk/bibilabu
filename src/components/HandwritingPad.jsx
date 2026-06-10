import React, { useRef, useEffect, useCallback, useState } from 'react';
import { PenLine, Eraser, RotateCcw } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...args) => twMerge(clsx(args));

const HandwritingPad = ({ value = '', onChange, height = 180 }) => {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const [tool, setTool] = useState('pen');

  const paintBackground = (ctx, w, h) => {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#FFFCF7';
    ctx.fillRect(0, 0, w, h);
  };

  const drawValue = useCallback((dataUrl) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    paintBackground(ctx, rect.width, rect.height);
    if (!dataUrl) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
    img.src = dataUrl;
  }, []);

  const syncCanvasSize = useCallback((keepDataUrl) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawValue(keepDataUrl ?? value);
  }, [drawValue, value]);

  const exportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return '';
    try {
      return canvas.toDataURL('image/png');
    } catch {
      return '';
    }
  };

  useEffect(() => {
    syncCanvasSize();
    const onResize = () => {
      const canvas = canvasRef.current;
      let data = '';
      if (canvas) {
        try { data = canvas.toDataURL('image/png'); } catch { /* ignore */ }
      }
      syncCanvasSize(data);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncCanvasSize]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches?.[0]?.clientX ?? e.clientX;
    const clientY = e.touches?.[0]?.clientY ?? e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDraw = (e) => {
    e.preventDefault();
    drawingRef.current = true;
    lastPointRef.current = getPoint(e);
  };

  const draw = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const point = getPoint(e);
    const last = lastPointRef.current;
    if (!last) return;

    if (tool === 'pen') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#3D2C1E';
      ctx.lineWidth = 2.2;
    } else {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 14;
    }

    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    lastPointRef.current = point;
  };

  const endDraw = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    onChange?.(exportImage());
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#FFFCF7';
    ctx.fillRect(0, 0, rect.width, rect.height);
    onChange?.('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTool('pen')}
          className={cn(
            'flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold border',
            tool === 'pen' ? 'bg-youchu-text text-white border-youchu-text' : 'bg-white border-youchu-accent/15 text-youchu-text/55'
          )}
        >
          <PenLine className="w-3.5 h-3.5" /> 触控笔
        </button>
        <button
          type="button"
          onClick={() => setTool('eraser')}
          className={cn(
            'flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold border',
            tool === 'eraser' ? 'bg-youchu-text text-white border-youchu-text' : 'bg-white border-youchu-accent/15 text-youchu-text/55'
          )}
        >
          <Eraser className="w-3.5 h-3.5" /> 橡皮
        </button>
        <button
          type="button"
          onClick={clearPad}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold border bg-white border-youchu-accent/15 text-youchu-text/55 ml-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 清空
        </button>
      </div>
      <div
        className="rounded-xl border-2 border-dashed border-[#E8DFD0] bg-[#FFFCF7] overflow-hidden touch-none"
        style={{ height }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-crosshair"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
      </div>
      <p className="text-[9px] text-youchu-text/35">支持手指或触控笔手写，仅保存在本机</p>
    </div>
  );
};

export default HandwritingPad;
