import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Camera, Trash2, Notebook, Lock, Pencil } from 'lucide-react';
import HandwritingPad from './HandwritingPad';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ImageCropModal from './ImageCropModal';
import { KITCHEN_CATEGORIES } from '../lib/storage';

const cn = (...args) => twMerge(clsx(args));

const today = () => new Date().toISOString().split('T')[0];

const LONG_PRESS_MS = 480;

export const useItemPress = (onTap, onLongPress) => {
  const timerRef = useRef(null);
  const longPressedRef = useRef(false);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    longPressedRef.current = false;
    clear();
    timerRef.current = setTimeout(() => {
      longPressedRef.current = true;
      onLongPress?.();
    }, LONG_PRESS_MS);
  }, [clear, onLongPress]);

  const end = useCallback(() => {
    clear();
    if (!longPressedRef.current) onTap?.();
  }, [clear, onTap]);

  return {
    onPointerDown: (e) => { e.preventDefault(); start(); },
    onPointerUp: end,
    onPointerLeave: clear,
    onPointerCancel: clear,
  };
};

const hasItemNote = (item) => !!(item.info?.trim() || item.note?.trim() || item.handwriting);

const getDisplayFields = (item, itemType) => {
  if (itemType === 'ingredient') {
    return [
      { label: '数量', value: item.quantity != null ? `${item.quantity}` : '' },
      { label: '获得日期', value: item.date },
      { label: '保质期至', value: item.expiry },
    ].filter((f) => f.value);
  }
  return [
    { label: '品牌', value: item.brand },
    { label: '规格', value: item.spec },
    { label: '获得日期', value: item.purchaseDate },
    { label: '保质期至', value: item.expiry },
    { label: '材质', value: item.material },
    { label: '位置', value: item.location },
  ].filter((f) => f.value);
};

export const ItemDetailCard = ({ item, itemType, onClose, onEdit }) => {
  const noteText = itemType === 'ingredient' ? item.info : item.note;
  const fields = getDisplayFields(item, itemType);
  const press = useItemPress(null, () => onEdit?.(item));

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-[91] bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-5"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 8 }}
          transition={{ type: 'spring', damping: 28, stiffness: 360 }}
          onClick={(e) => e.stopPropagation()}
          {...press}
          className="w-full max-w-[280px] bg-white rounded-[22px] shadow-2xl border border-youchu-accent/10 overflow-hidden select-none touch-none"
        >
          <div className="aspect-[4/3] bg-youchu-cream relative">
            {item.photo ? (
              <img src={item.photo} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-youchu-text/25 text-sm">暂无照片</div>
            )}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              className="absolute top-2.5 right-2.5 p-1.5 bg-white/90 rounded-full shadow-sm border border-black/5"
            >
              <Plus className="w-4 h-4 rotate-45" />
            </button>
          </div>
          <div className="p-4 space-y-3">
            <div>
              <h3 className="font-bold text-base text-youchu-text leading-snug">{item.name}</h3>
              {hasItemNote(item) && (
                <span className="inline-flex items-center gap-1 mt-1 text-[9px] text-amber-600/80 font-bold">
                  <Notebook className="w-3 h-3" /> 有笔记
                </span>
              )}
            </div>
            {fields.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {fields.map((f) => (
                  <div key={f.label} className="bg-youchu-cream/40 rounded-xl px-3 py-2 border border-youchu-accent/8">
                    <p className="text-[8px] font-bold text-youchu-text/35">{f.label}</p>
                    <p className="text-[11px] font-bold text-youchu-text/75 mt-0.5 truncate">{f.value}</p>
                  </div>
                ))}
              </div>
            )}
            {noteText?.trim() && (
              <div className="bg-[#FFF9E6] border border-[#F5E6CC] rounded-xl p-3">
                <p className="text-[8px] font-bold text-youchu-text/35 mb-1 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" /> 文字笔记
                </p>
                <p className="text-xs text-youchu-text/70 leading-relaxed line-clamp-4">{noteText}</p>
              </div>
            )}
            {item.handwriting && (
              <div className="rounded-xl border border-youchu-accent/10 overflow-hidden bg-[#FFFCF7]">
                <img src={item.handwriting} alt="手写笔记" className="w-full h-24 object-contain" />
              </div>
            )}
            <p className="text-[9px] text-center text-youchu-text/30 pt-1">长按进入编辑</p>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

export const ItemInteractionOverlay = ({
  previewItem,
  editItem,
  itemType,
  onSave,
  onDelete,
  onClosePreview,
  onCloseEdit,
  onEdit,
}) => (
  <AnimatePresence>
    {previewItem && !editItem && (
      <ItemDetailCard
        key={`preview-${previewItem.id}`}
        item={previewItem}
        itemType={itemType}
        onClose={onClosePreview}
        onEdit={onEdit}
      />
    )}
    {editItem && (
      <ItemDetailEditor
        key={`edit-${editItem.id}`}
        item={editItem}
        itemType={itemType}
        onSave={onSave}
        onDelete={onDelete}
        onClose={onCloseEdit}
      />
    )}
  </AnimatePresence>
);

export const ItemDetailEditor = ({ item, itemType, onSave, onDelete, onClose }) => {
  const [draft, setDraft] = useState({ ...item });
  const [cropSrc, setCropSrc] = useState(null);

  useEffect(() => { setDraft({ ...item }); }, [item]);

  const handlePhotoPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCropSrc(ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const noteTextKey = itemType === 'ingredient' ? 'info' : 'note';

  const fields = itemType === 'ingredient'
    ? [
        { key: 'name', label: '名称', required: true },
        { key: 'quantity', label: '数量', type: 'number' },
        { key: 'date', label: '获得日期', type: 'date' },
        { key: 'expiry', label: '保质期至', type: 'date' },
      ]
    : [
        { key: 'name', label: '名称', required: true },
        { key: 'brand', label: '品牌' },
        { key: 'spec', label: '规格' },
        { key: 'purchaseDate', label: '获得日期', type: 'date' },
        { key: 'expiry', label: '保质期至', type: 'date' },
        { key: 'material', label: '材质' },
        { key: 'location', label: '位置' },
      ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        className="absolute inset-0 z-[92] bg-youchu-white flex flex-col"
      >
        <div className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-youchu-accent/10 shrink-0">
          <button type="button" onClick={onClose} className="p-2 bg-youchu-cream rounded-full">
            <Plus className="w-5 h-5 rotate-45" />
          </button>
          <p className="font-bold text-sm flex items-center gap-1.5">
            <Pencil className="w-3.5 h-3.5 text-youchu-text/40" /> 编辑物品
          </p>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="p-2 text-red-500 bg-red-50 rounded-full"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 pb-8">
          <div className="bg-youchu-cream/40 rounded-2xl border border-youchu-accent/10 p-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white mb-3 relative">
              {draft.photo ? (
                <img src={draft.photo} alt={draft.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-youchu-text/25 text-sm">暂无照片</div>
              )}
            </div>
            <div className="flex gap-2">
              <label className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white border border-youchu-accent/15 text-xs font-bold cursor-pointer">
                <Camera className="w-4 h-4" />
                上传 / 更换
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoPick} />
              </label>
              {draft.photo && (
                <button
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, photo: '' }))}
                  className="px-4 py-2.5 rounded-xl bg-white border border-red-200 text-red-500 text-xs font-bold"
                >
                  删除照片
                </button>
              )}
            </div>
          </div>

          {fields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <label className="text-[10px] font-bold text-youchu-text/40 px-1">{f.label}</label>
              <input
                type={f.type || 'text'}
                required={f.required}
                value={draft[f.key] ?? ''}
                onChange={(e) => setDraft((d) => ({
                  ...d,
                  [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value,
                }))}
                className="w-full bg-youchu-cream/30 border border-youchu-accent/15 rounded-xl px-4 py-3 outline-none text-sm font-medium"
              />
            </div>
          ))}

          <div className="space-y-3 pt-2 border-t border-youchu-accent/10">
            <div className="flex items-center gap-2">
              <Notebook className="w-4 h-4 text-youchu-text/40" />
              <p className="text-sm font-bold text-youchu-text/70">我的笔记</p>
              <span className="flex items-center gap-0.5 text-[9px] text-youchu-text/35 ml-auto">
                <Lock className="w-3 h-3" /> 仅自己可见
              </span>
            </div>
            <textarea
              rows={3}
              value={draft[noteTextKey] || ''}
              onChange={(e) => setDraft((d) => ({ ...d, [noteTextKey]: e.target.value }))}
              placeholder="记录用法、存放位置、开封日期等…"
              className="w-full bg-[#FFF9E6] border border-[#F5E6CC] rounded-xl px-4 py-3 outline-none text-sm resize-none leading-relaxed"
            />
            <HandwritingPad
              value={draft.handwriting || ''}
              onChange={(data) => setDraft((d) => ({ ...d, handwriting: data }))}
            />
          </div>
        </div>

        <div className="shrink-0 p-5 border-t border-youchu-accent/10">
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="w-full bg-youchu-text text-white py-4 rounded-2xl font-bold active:scale-[0.98] transition-transform"
          >
            保存
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {cropSrc && (
          <ImageCropModal
            variant="item"
            imageSrc={cropSrc}
            onCancel={() => setCropSrc(null)}
            onConfirm={(url) => {
              setDraft((d) => ({ ...d, photo: url }));
              setCropSrc(null);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
};

const ListRow = ({ item, onPreview, onEdit }) => {
  const press = useItemPress(() => onPreview(item), () => onEdit(item));
  return (
  <div
    role="button"
    tabIndex={0}
    {...press}
    className="w-full flex items-center gap-3 p-3 rounded-xl bg-white border border-youchu-accent/10 text-left active:opacity-70 cursor-pointer select-none touch-none"
  >
    <div className="w-14 h-14 rounded-lg bg-youchu-cream overflow-hidden shrink-0">
      {item.photo ? (
        <img src={item.photo} alt={item.name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-[10px] text-youchu-text/30">无图</div>
      )}
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        <p className="font-bold text-sm truncate">{item.name}</p>
        {hasItemNote(item) && <Notebook className="w-3 h-3 text-amber-500/70 shrink-0" />}
      </div>
      <p className="text-[10px] text-youchu-text/40 mt-0.5">
        {(item.purchaseDate || item.date || '—')}
        {(item.expiry || item.expiryDate) ? ` · 保质 ${item.expiry || item.expiryDate}` : ''}
      </p>
    </div>
  </div>
  );
};

export const ItemInventoryPanel = ({
  title,
  items,
  setItems,
  onClose,
  itemType = 'tool',
  categoryFilter = null,
}) => {
  const [previewItem, setPreviewItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [adding, setAdding] = useState(false);
  const [addName, setAddName] = useState('');

  const filtered = categoryFilter && categoryFilter !== 'all'
    ? items.filter((i) => i.category === categoryFilter)
    : items;

  const handleAdd = () => {
    const name = addName.trim();
    if (!name) return;
    const base = itemType === 'ingredient'
      ? {
          id: Date.now(),
          name,
          category: categoryFilter || 'vegetable',
          quantity: 1,
          date: today(),
          expiry: '',
          info: '',
          handwriting: '',
          photo: '',
        }
      : {
          id: `k-${Date.now()}`,
          name,
          category: categoryFilter || 'cookware',
          brand: '',
          spec: '',
          purchaseDate: today(),
          expiry: '',
          material: '',
          location: '',
          note: '',
          handwriting: '',
          photo: '',
        };
    setItems((prev) => [base, ...prev]);
    setAddName('');
    setAdding(false);
    setEditItem(base);
  };

  const handleSave = (draft) => {
    setItems((prev) => prev.map((i) => (i.id === draft.id ? draft : i)));
    setEditItem(null);
    setPreviewItem(null);
  };

  const handleDelete = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setEditItem(null);
    setPreviewItem(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      className="absolute inset-0 z-[88] bg-youchu-white flex flex-col"
    >
      <div className="flex items-center gap-3 px-5 pt-8 pb-4 border-b border-youchu-accent/10 shrink-0">
        <button type="button" onClick={onClose} className="p-2 bg-youchu-cream rounded-full">
          <Plus className="w-5 h-5 rotate-45" />
        </button>
        <p className="font-bold text-sm flex-1">{title}</p>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-youchu-text text-white"
        >
          {adding ? '取消' : '添加'}
        </button>
      </div>

      {adding && (
        <div className="px-5 py-3 border-b border-youchu-accent/10 flex gap-2 shrink-0">
          <input
            value={addName}
            onChange={(e) => setAddName(e.target.value)}
            placeholder="输入名称"
            className="flex-1 bg-youchu-cream/40 border border-youchu-accent/15 rounded-xl px-4 py-2.5 text-sm outline-none"
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <button type="button" onClick={handleAdd} className="px-4 py-2.5 rounded-xl bg-youchu-text text-white text-xs font-bold">
            确定
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-8">
        {filtered.length === 0 ? (
          <div className="py-20 text-center text-youchu-text/30 text-sm">暂无物品，点击右上角添加</div>
        ) : filtered.map((item) => (
          <ListRow
            key={item.id}
            item={item}
            onPreview={(it) => { setPreviewItem(it); setEditItem(null); }}
            onEdit={(it) => { setEditItem(it); setPreviewItem(null); }}
          />
        ))}
      </div>

      <ItemInteractionOverlay
        previewItem={previewItem}
        editItem={editItem}
        itemType={itemType}
        onSave={handleSave}
        onDelete={handleDelete}
        onClosePreview={() => setPreviewItem(null)}
        onCloseEdit={() => setEditItem(null)}
        onEdit={(it) => { setEditItem(it); setPreviewItem(null); }}
      />
    </motion.div>
  );
};

export const KitchenOverviewPanel = ({ ingredients, kitchenItems, onClose }) => {
  const rows = [
    ...ingredients.map((i) => ({ ...i, _type: '食材', _source: 'ingredient' })),
    ...kitchenItems.map((i) => ({ ...i, _type: KITCHEN_CATEGORIES[i.category]?.label || '物品', _source: 'tool' })),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      className="absolute inset-0 z-[88] bg-youchu-white flex flex-col"
    >
      <div className="flex items-center gap-3 px-5 pt-8 pb-4 border-b border-youchu-accent/10 shrink-0">
        <button type="button" onClick={onClose} className="p-2 bg-youchu-cream rounded-full">
          <Plus className="w-5 h-5 rotate-45" />
        </button>
        <p className="font-bold text-sm">厨房总览</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-8">
        {rows.length === 0 ? (
          <div className="py-20 text-center text-youchu-text/30 text-sm">厨房还是空的</div>
        ) : rows.map((item) => (
          <div key={`${item._source}-${item.id}`} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-youchu-accent/10">
            <div className="w-12 h-12 rounded-lg bg-youchu-cream overflow-hidden shrink-0">
              {item.photo ? <img src={item.photo} alt="" className="w-full h-full object-cover" /> : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-sm truncate">{item.name}</p>
              <p className="text-[10px] text-youchu-text/40">{item._type}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
