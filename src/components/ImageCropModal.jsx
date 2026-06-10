import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, ZoomIn, ZoomOut } from 'lucide-react';
import {
  cropImage,
  getCoverTransform,
  clampCropOffset,
  getCropPreset,
} from '../lib/imageCrop';

const ImageCropModal = ({ imageSrc, variant = 'background', onCancel, onConfirm }) => {
  const preset = getCropPreset(variant);
  const {
    title,
    hint,
    cropWidth,
    cropHeight,
    outputWidth,
    outputHeight,
    clipShape,
    mask,
    previewWidth,
    previewHeight,
    previewRound,
  } = preset;

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState('');
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  useEffect(() => {
    const img = new Image();
    img.onload = () => setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    let cancelled = false;
    cropImage(imageSrc, {
      cropWidth,
      cropHeight,
      outputWidth,
      outputHeight,
      zoom,
      offsetX: offset.x,
      offsetY: offset.y,
      clipShape,
    })
      .then((url) => { if (!cancelled) setPreview(url); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [imageSrc, zoom, offset, cropWidth, cropHeight, outputWidth, outputHeight, clipShape]);

  const { baseScale, drawW, drawH, left: imgLeft, top: imgTop } = getCoverTransform(
    imgSize.w, imgSize.h, cropWidth, cropHeight, zoom, offset.x, offset.y
  );

  const clampOffset = useCallback((x, y, z) => (
    clampCropOffset(imgSize.w, imgSize.h, cropWidth, cropHeight, baseScale, z, x, y)
  ), [baseScale, imgSize, cropWidth, cropHeight]);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setOffset(clampOffset(dragStart.current.ox + dx, dragStart.current.oy + dy, zoom));
  };

  const onPointerUp = () => setDragging(false);

  const changeZoom = (next) => {
    const z = Math.min(3, Math.max(1, next));
    setZoom(z);
    setOffset((o) => clampOffset(o.x, o.y, z));
  };

  const handleConfirm = async () => {
    const url = await cropImage(imageSrc, {
      cropWidth,
      cropHeight,
      outputWidth,
      outputHeight,
      zoom,
      offsetX: offset.x,
      offsetY: offset.y,
      clipShape,
    });
    onConfirm(url);
  };

  const maskOverlay = () => {
    if (mask === 'circle') {
      const r = cropWidth / 2;
      return (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle ${r}px at center, transparent ${r - 1}px, rgba(0,0,0,0.55) ${r}px)`,
            }}
          />
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div
              className="rounded-full border-2 border-white/90 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
              style={{ width: cropWidth, height: cropHeight }}
            />
          </div>
        </>
      );
    }
    return (
      <div className="absolute inset-0 pointer-events-none border-2 border-white/95 rounded-xl shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]" />
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[130] bg-black/70 flex flex-col items-center justify-center p-5 pointer-events-auto"
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-sm bg-youchu-white rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-youchu-accent/10">
          <p className="font-bold text-sm">{title}</p>
          <button type="button" onClick={onCancel} className="p-2 bg-youchu-cream rounded-full">
            <Plus className="w-4 h-4 rotate-45" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-3 flex flex-col items-center gap-4">
          <div
            className="relative overflow-hidden bg-youchu-cream touch-none select-none border border-youchu-accent/15"
            style={{
              width: cropWidth,
              height: cropHeight,
              borderRadius: mask === 'circle' ? '1rem' : '0.75rem',
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {imgSize.w > 0 && (
              <img
                src={imageSrc}
                alt={title}
                draggable={false}
                className="absolute max-w-none pointer-events-none"
                style={{ width: drawW, height: drawH, left: imgLeft, top: imgTop }}
              />
            )}
            {maskOverlay()}
          </div>

          <p className="text-[11px] text-youchu-text/45 text-center">{hint}</p>

          <div className="w-full flex items-center gap-3">
            <button type="button" onClick={() => changeZoom(zoom - 0.1)} className="p-2 rounded-xl bg-youchu-cream">
              <ZoomOut className="w-4 h-4" />
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={zoom}
              onChange={(e) => changeZoom(Number(e.target.value))}
              className="flex-1 accent-youchu-text"
            />
            <button type="button" onClick={() => changeZoom(zoom + 0.1)} className="p-2 rounded-xl bg-youchu-cream">
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <div className="w-full flex items-center gap-3">
            <p className="text-[10px] font-bold text-youchu-text/40 uppercase tracking-widest shrink-0">预览</p>
            <div
              className="overflow-hidden border border-youchu-accent/20 bg-youchu-cream shadow-sm shrink-0"
              style={{
                width: previewWidth,
                height: previewHeight,
                borderRadius: previewRound ? '9999px' : '0.5rem',
              }}
            >
              {preview ? <img src={preview} alt="预览" className="w-full h-full object-cover" /> : null}
            </div>
          </div>
        </div>

        <div className="px-5 pb-5 flex gap-3">
          <button type="button" onClick={onCancel} className="flex-1 py-3 rounded-xl bg-youchu-cream font-bold text-sm text-youchu-text/60">
            取消
          </button>
          <button type="button" onClick={handleConfirm} className="flex-1 py-3 rounded-xl bg-youchu-text text-white font-bold text-sm">
            确定使用
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ImageCropModal;
