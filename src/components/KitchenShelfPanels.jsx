import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Apple, Beef, Fish, Milk, Tag, Refrigerator,
  Utensils, ChefHat, Microwave, Coffee,
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ItemInteractionOverlay, useItemPress } from './ItemInventoryPanels';
import { KITCHEN_CATEGORIES } from '../lib/storage';

const cn = (...args) => twMerge(clsx(args));
const today = () => new Date().toISOString().split('T')[0];

const CAT_ICONS = {
  cookware: Utensils,
  seasoning: ChefHat,
  appliance: Microwave,
  tableware: Coffee,
};

const INGREDIENT_ICONS = {
  meat: Beef,
  seafood: Fish,
  vegetable: Apple,
  fruit: Apple,
  dairy: Milk,
  egg: Refrigerator,
  other: Tag,
};

const useToolInventory = (categoryId, items, setItems) => {
  const [previewItem, setPreviewItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const filtered = items.filter((i) => i.category === categoryId);

  const openPreview = (item) => {
    setPreviewItem(item);
    setEditItem(null);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setPreviewItem(null);
  };

  const quickAdd = (kitchenZone) => {
    const base = {
      id: `k-${Date.now()}`,
      name: '新物品',
      category: categoryId,
      brand: '',
      spec: '',
      purchaseDate: today(),
      expiry: '',
      material: '',
      location: '',
      note: '',
      handwriting: '',
      photo: '',
      kitchenZone: kitchenZone || '',
    };
    setItems((prev) => [...prev, base]);
    setEditItem(base);
    setPreviewItem(null);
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

  return {
    filtered, previewItem, editItem, openPreview, openEdit, quickAdd,
    closePreview: () => setPreviewItem(null),
    closeEdit: () => setEditItem(null),
    handleSave, handleDelete,
  };
};

const AddSlot = ({ onAdd, thumbClass, labelClass, variant = 'light' }) => (
  <button
    type="button"
    onClick={onAdd}
    className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform shrink-0"
  >
    <div className={cn(
      'border-2 border-dashed flex items-center justify-center',
      variant === 'dark' ? 'border-white/25 bg-white/5' : 'border-youchu-accent/30 bg-white/60',
      thumbClass
    )}>
      <Plus className={cn('w-5 h-5', variant === 'dark' ? 'text-white/50' : 'text-youchu-text/35')} />
    </div>
    <span className={cn('text-[8px] font-bold', variant === 'dark' ? 'text-white/50' : 'text-youchu-text/40', labelClass)}>添加</span>
  </button>
);

const PanelHeader = ({ title, onClose, onAdd, compact }) => (
  <div className={cn('shrink-0 flex items-center gap-2 border-b border-black/5', compact ? 'px-4 pt-3.5 pb-2.5' : 'px-4 pt-8 pb-3')}>
    <button type="button" onClick={onClose} className="p-2 bg-white/90 rounded-full shadow-sm border border-black/5">
      <Plus className="w-5 h-5 rotate-45 text-youchu-text" />
    </button>
    <p className="text-sm font-bold text-youchu-text flex-1 truncate">{title}</p>
    {onAdd && (
      <button type="button" onClick={onAdd} className="w-8 h-8 bg-youchu-text text-white rounded-full flex items-center justify-center shadow-md active:scale-90 shrink-0">
        <Plus className="w-4 h-4" />
      </button>
    )}
  </div>
);

const ZonePanelShell = ({ title, onClose, onAdd, children, bg = 'bg-[#EDE8E0]', compact = false }) => {
  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-[88] flex items-center justify-center px-4 py-8 bg-black/25 backdrop-blur-[3px]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className={cn('w-full max-w-[352px] h-[min(78dvh,620px)] rounded-[26px] shadow-[0_24px_60px_rgba(0,0,0,0.22)] flex flex-col overflow-hidden border border-white/30', bg)}
        >
          <PanelHeader title={title} onClose={onClose} onAdd={onAdd} compact />
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-hide px-3 pb-4">
            {children}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      className={cn('absolute inset-0 z-[88] flex flex-col overflow-hidden', bg)}
    >
      <PanelHeader title={title} onClose={onClose} onAdd={onAdd} compact={false} />
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-hide px-4 pb-10">
        {children}
      </div>
    </motion.div>
  );
};

const PressableItem = ({ item, onPreview, onEdit, children, className }) => {
  const press = useItemPress(() => onPreview(item), () => onEdit(item));
  return (
    <div {...press} className={cn('select-none touch-none cursor-pointer', className)}>
      {children}
    </div>
  );
};

const ItemThumb = ({ item, icon: Icon, onPreview, onEdit, thumbClass, labelClass }) => (
  <PressableItem item={item} onPreview={onPreview} onEdit={onEdit} className="flex flex-col items-center gap-1.5 active:scale-[0.96] transition-transform">
    <div className={cn('overflow-hidden flex items-center justify-center bg-white shadow-sm border border-black/5', thumbClass)}>
      {item.photo ? (
        <img src={item.photo} alt={item.name} className="w-full h-full object-cover pointer-events-none" />
      ) : Icon ? (
        <Icon className="w-5 h-5 text-youchu-text/45 pointer-events-none" />
      ) : (
        <Tag className="w-5 h-5 text-youchu-text/45 pointer-events-none" />
      )}
    </div>
    <span className={cn('text-[9px] font-bold text-youchu-text/55 text-center line-clamp-2 leading-tight pointer-events-none', labelClass)}>
      {item.name}
    </span>
  </PressableItem>
);

const DetailOverlay = ({ previewItem, editItem, itemType = 'tool', onSave, onDelete, onClosePreview, onCloseEdit, onEdit }) => (
  <ItemInteractionOverlay
    previewItem={previewItem}
    editItem={editItem}
    itemType={itemType}
    onSave={onSave}
    onDelete={onDelete}
    onClosePreview={onClosePreview}
    onCloseEdit={onCloseEdit}
    onEdit={onEdit}
  />
);

/* ═══════════════ 冰箱 ═══════════════ */
const FridgeShelfRow = ({ label, items, onPreviewItem, onEditItem, onAdd, getIcon, drawer }) => (
  <div className={cn('relative rounded-2xl p-3 pb-4 mb-4', drawer ? 'bg-white/60 border-2 border-[#DEE2E6] shadow-sm' : 'bg-white/40 border-b-4 border-[#DEE2E6]')}>
    <div className="absolute -top-2.5 left-3 bg-[#DEE2E6] px-2.5 py-0.5 rounded-full text-[7px] font-bold uppercase tracking-widest opacity-60">
      {label}
    </div>
    <div className={cn('flex flex-wrap gap-3 pt-4', drawer && 'items-end')}>
      {items.map((item) => (
        <ItemThumb
          key={item.id}
          item={item}
          icon={getIcon?.(item) || INGREDIENT_ICONS[item.category] || Tag}
          onPreview={onPreviewItem}
          onEdit={onEditItem}
          thumbClass="w-12 h-12 rounded-xl"
          labelClass="max-w-[3.5rem]"
        />
      ))}
      <AddSlot onAdd={onAdd} thumbClass="w-12 h-12 rounded-xl" labelClass="max-w-[3.5rem]" />
    </div>
  </div>
);

export const FridgePanel = ({ ingredients, setIngredients, onClose, compact = true }) => {
  const [previewItem, setPreviewItem] = useState(null);
  const [editItem, setEditItem] = useState(null);

  const openPreview = (item) => { setPreviewItem(item); setEditItem(null); };
  const openEdit = (item) => { setEditItem(item); setPreviewItem(null); };

  const shelves = {
    top: ingredients.filter((i) => i.category === 'dairy' || i.category === 'other'),
    middle: ingredients.filter((i) => i.category === 'meat' || i.category === 'seafood' || i.category === 'egg'),
    bottom: ingredients.filter((i) => i.category === 'vegetable' || i.category === 'fruit'),
  };

  const getIngIcon = (item) => INGREDIENT_ICONS[item.category] || Tag;

  const quickAddIngredient = (category) => {
    const base = {
      id: Date.now(),
      name: '新食材',
      category,
      quantity: 1,
      info: '',
      handwriting: '',
      photo: '',
      date: today(),
      expiry: '',
    };
    setIngredients((prev) => [...prev, base]);
    setEditItem(base);
    setPreviewItem(null);
  };

  const handleSave = (draft) => {
    setIngredients((prev) => prev.map((i) => (i.id === draft.id ? draft : i)));
    setEditItem(null);
    setPreviewItem(null);
  };

  const handleDelete = (id) => {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
    setEditItem(null);
    setPreviewItem(null);
  };

  const fridgeOverlay = (
    <DetailOverlay
      previewItem={previewItem}
      editItem={editItem}
      onSave={handleSave}
      onDelete={handleDelete}
      onClosePreview={() => setPreviewItem(null)}
      onCloseEdit={() => setEditItem(null)}
      onEdit={openEdit}
      itemType="ingredient"
    />
  );

  return (
    <>
      <ZonePanelShell title="食材冰箱" onClose={onClose} bg="bg-[#F0F1F3]" compact={compact}>
        <div className="bg-[#F8F9FA] rounded-[36px] border-4 border-[#E9ECEF] shadow-inner p-4 min-h-[200px]">
          <h3 className="font-serif font-bold text-base opacity-50 italic mb-4 px-1">YouChu Fridge</h3>
          <FridgeShelfRow label="Top / Dairy & Drinks" items={shelves.top} onPreviewItem={openPreview} onEditItem={openEdit} onAdd={() => quickAddIngredient('dairy')} getIcon={getIngIcon} />
          <FridgeShelfRow label="Middle / Protein" items={shelves.middle} onPreviewItem={openPreview} onEditItem={openEdit} onAdd={() => quickAddIngredient('meat')} getIcon={getIngIcon} />
          <FridgeShelfRow label="Bottom / Fresh Drawer" items={shelves.bottom} onPreviewItem={openPreview} onEditItem={openEdit} onAdd={() => quickAddIngredient('vegetable')} getIcon={getIngIcon} drawer />
        </div>
      </ZonePanelShell>
      {fridgeOverlay}
    </>
  );
};

/* ═══════════════ 厨具：挂架 + 灶台 ═══════════════ */
function splitCookware(items) {
  const hanging = [];
  const pots = [];
  const boards = [];
  const other = [];
  items.forEach((item) => {
    const z = item.kitchenZone;
    if (z === 'hanging') { hanging.push(item); return; }
    if (z === 'pots') { pots.push(item); return; }
    if (z === 'boards') { boards.push(item); return; }
    const n = item.name;
    if (/刀|铲|勺|漏|夹|刷|叉|筷|打蛋器|擀面|筛|计时/.test(n)) hanging.push(item);
    else if (/锅|煎|煲|铸铁|水壶|压力|奶锅|汤锅/.test(n)) pots.push(item);
    else if (/砧|板/.test(n)) boards.push(item);
    else other.push(item);
  });
  if (!hanging.length && !pots.length && !boards.length && other.length) {
    const half = Math.ceil(other.length / 2);
    pots.push(...other.slice(0, half));
    hanging.push(...other.slice(half));
  }
  return { hanging, pots, boards, other };
}

function getTablewareLayerCount(items) {
  const hasZoned = items.some((i) => i.kitchenZone?.startsWith('layer-'));
  if (hasZoned) {
    const zoned = items
      .filter((i) => i.kitchenZone?.startsWith('layer-'))
      .map((i) => parseInt(i.kitchenZone.split('-')[1], 10));
    return Math.max(Math.max(...zoned) + 1, 1);
  }
  return Math.max(Math.ceil(items.length / 3), 1);
}

function getTablewareLayerItems(items, layerIdx) {
  const hasZoned = items.some((i) => i.kitchenZone?.startsWith('layer-'));
  if (hasZoned) {
    const layerItems = items.filter((i) => i.kitchenZone === `layer-${layerIdx}`);
    const legacy = layerIdx === 0 ? items.filter((i) => !i.kitchenZone?.startsWith('layer-')) : [];
    return [...legacy, ...layerItems];
  }
  return items.slice(layerIdx * 3, layerIdx * 3 + 3);
}

const CookwarePanel = ({ title, categoryId, items, setItems, onClose, compact = true }) => {
  const inv = useToolInventory(categoryId, items, setItems);
  const zones = splitCookware(inv.filtered);

  return (
    <>
      <ZonePanelShell title={title} onClose={onClose} bg="bg-[#E8E4DC]" compact={compact}>
        <div className="mb-5">
          <p className="text-[10px] font-bold text-youchu-text/40 mb-2 px-1">🔗 墙面挂钩</p>
          <div className="bg-gradient-to-b from-[#D4C4B0] to-[#C9B8A3] rounded-2xl p-3 pt-5 border border-[#B8A690]/40 shadow-inner">
            <div className="h-1.5 bg-[#8B7355] rounded-full mb-3 shadow-sm" />
            <div className="flex flex-wrap gap-x-4 gap-y-6 justify-start items-end">
              {zones.hanging.map((item) => (
                <div key={item.id} className="flex flex-col items-center">
                  <div className="w-0.5 h-3 bg-[#8B7355]/60" />
                  <ItemThumb item={item} icon={Utensils} onPreview={inv.openPreview} onEdit={inv.openEdit} thumbClass="w-10 h-10 rounded-lg -mt-0.5" labelClass="max-w-[3rem]" />
                </div>
              ))}
              <AddSlot onAdd={() => inv.quickAdd('hanging')} thumbClass="w-10 h-10 rounded-lg" labelClass="max-w-[3rem]" />
            </div>
          </div>
        </div>

        <div className="mb-5">
          <p className="text-[10px] font-bold text-youchu-text/40 mb-2 px-1">🔥 灶台锅具</p>
          <div className="bg-[#3D3D3D] rounded-2xl p-4 border-4 border-[#2a2a2a]">
            <div className="flex flex-wrap gap-3 items-center">
              {zones.pots.map((item) => (
                <ItemThumb key={item.id} item={item} icon={Utensils} onPreview={inv.openPreview} onEdit={inv.openEdit} thumbClass="w-16 h-16 rounded-full border-2 border-[#555]" labelClass="max-w-[4rem] text-white/70" />
              ))}
              <AddSlot onAdd={() => inv.quickAdd('pots')} thumbClass="w-16 h-16 rounded-full border-2 border-[#555]" labelClass="max-w-[4rem] text-white/70" variant="dark" />
            </div>
          </div>
        </div>

        <div className="mb-5">
          <p className="text-[10px] font-bold text-youchu-text/40 mb-2 px-1">📋 砧板架</p>
          <div className="bg-[#F5F0E8] rounded-xl border-2 border-[#E0D5C5] p-3 flex flex-wrap gap-2 items-end">
            {[...zones.boards, ...zones.other].map((item) => (
              <PressableItem key={item.id} item={item} onPreview={inv.openPreview} onEdit={inv.openEdit} className="relative h-20 w-14 bg-[#DEB887]/40 border-2 border-[#C4A574] rounded-lg flex flex-col items-center justify-end pb-1 overflow-hidden active:opacity-80">
                {item.photo ? <img src={item.photo} alt="" className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none" /> : null}
                <span className="text-[8px] font-bold text-youchu-text/60 relative z-10 line-clamp-2 text-center px-0.5 pointer-events-none">{item.name}</span>
              </PressableItem>
            ))}
            <AddSlot onAdd={() => inv.quickAdd('boards')} thumbClass="h-20 w-14 rounded-lg" />
          </div>
        </div>
      </ZonePanelShell>
      <DetailOverlay
        previewItem={inv.previewItem}
        editItem={inv.editItem}
        onSave={inv.handleSave}
        onDelete={inv.handleDelete}
        onClosePreview={inv.closePreview}
        onCloseEdit={inv.closeEdit}
        onEdit={inv.openEdit}
      />
    </>
  );
};

/* ═══════════════ 调料柜 ═══════════════ */
const SeasoningPanel = ({ title, categoryId, items, setItems, onClose, compact = true }) => {
  const inv = useToolInventory(categoryId, items, setItems);

  return (
    <>
      <ZonePanelShell title={title} onClose={onClose} bg="bg-[#F5EDE0]" compact={compact}>
        <div className="bg-gradient-to-b from-[#8B6914]/90 to-[#6B4F12] rounded-2xl p-4 shadow-lg border-2 border-[#5A4010]">
          <p className="text-[9px] font-bold text-amber-100/60 mb-3 tracking-widest">SPICE CABINET</p>
          <div className="flex flex-wrap gap-3">
            {inv.filtered.map((item) => (
              <PressableItem key={item.id} item={item} onPreview={inv.openPreview} onEdit={inv.openEdit} className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform">
                <div className="w-11 h-14 bg-gradient-to-b from-white/25 to-white/10 rounded-t-full rounded-b-lg border border-amber-200/30 shadow-inner overflow-hidden flex items-end justify-center pb-1 pointer-events-none">
                  {item.photo ? (
                    <img src={item.photo} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ChefHat className="w-4 h-4 text-amber-100/50 mb-2" />
                  )}
                </div>
                <span className="text-[8px] font-bold text-amber-50/80 text-center line-clamp-2 max-w-[3.2rem] leading-tight pointer-events-none">{item.name}</span>
              </PressableItem>
            ))}
            <AddSlot onAdd={() => inv.quickAdd('seasoning')} thumbClass="w-11 h-14 rounded-t-full rounded-b-lg" labelClass="max-w-[3.2rem] text-amber-50/70" variant="dark" />
          </div>
        </div>
      </ZonePanelShell>
      <DetailOverlay
        previewItem={inv.previewItem}
        editItem={inv.editItem}
        onSave={inv.handleSave}
        onDelete={inv.handleDelete}
        onClosePreview={inv.closePreview}
        onCloseEdit={inv.closeEdit}
        onEdit={inv.openEdit}
      />
    </>
  );
};

/* ═══════════════ 厨电：台面 ═══════════════ */
const AppliancePanel = ({ title, categoryId, items, setItems, onClose, compact = true }) => {
  const inv = useToolInventory(categoryId, items, setItems);

  return (
    <>
      <ZonePanelShell title={title} onClose={onClose} bg="bg-[#E8EAED]" compact={compact}>
        <div className="relative rounded-2xl overflow-hidden border-2 border-[#C5CAD0] shadow-md">
          <div className="h-3 bg-gradient-to-b from-[#B0B5BC] to-[#9CA3AB]" />
          <div className="bg-[#ECEFF1] p-4 min-h-[120px]">
            <p className="text-[9px] font-bold text-youchu-text/35 mb-3">COUNTER · 厨电台面</p>
            <div className="grid grid-cols-2 gap-3">
              {inv.filtered.map((item) => (
                <PressableItem
                  key={item.id}
                  item={item}
                  onPreview={inv.openPreview}
                  onEdit={inv.openEdit}
                  className="bg-white rounded-xl border border-[#D0D5DC] p-3 shadow-sm text-left flex gap-3 items-center min-h-[5.5rem] active:scale-[0.98] transition-transform"
                >
                  <div className="w-14 h-14 rounded-lg bg-youchu-cream shrink-0 overflow-hidden flex items-center justify-center pointer-events-none">
                    {item.photo ? <img src={item.photo} alt="" className="w-full h-full object-cover" /> : <Microwave className="w-6 h-6 text-youchu-text/30" />}
                  </div>
                  <div className="min-w-0 pointer-events-none">
                    <p className="text-xs font-bold truncate">{item.name}</p>
                    <p className="text-[9px] text-youchu-text/40 mt-0.5 truncate">{item.spec || item.brand || '厨电'}</p>
                  </div>
                </PressableItem>
              ))}
              <button
                type="button"
                onClick={() => inv.quickAdd('appliance')}
                className="bg-white/80 rounded-xl border-2 border-dashed border-[#D0D5DC] p-3 min-h-[5.5rem] flex flex-col items-center justify-center gap-1 active:scale-[0.98] transition-transform"
              >
                <Plus className="w-6 h-6 text-youchu-text/30" />
                <span className="text-[9px] font-bold text-youchu-text/40">添加</span>
              </button>
            </div>
          </div>
          <div className="h-2 bg-[#9CA3AB]" />
        </div>
      </ZonePanelShell>
      <DetailOverlay
        previewItem={inv.previewItem}
        editItem={inv.editItem}
        onSave={inv.handleSave}
        onDelete={inv.handleDelete}
        onClosePreview={inv.closePreview}
        onCloseEdit={inv.closeEdit}
        onEdit={inv.openEdit}
      />
    </>
  );
};

/* ═══════════════ 餐具柜 ═══════════════ */
const TablewarePanel = ({ title, categoryId, items, setItems, onClose, compact = true }) => {
  const inv = useToolInventory(categoryId, items, setItems);

  return (
    <>
      <ZonePanelShell title={title} onClose={onClose} bg="bg-[#F0EBE3]" compact={compact}>
        <div className="bg-white rounded-2xl border-2 border-[#E0D8CC] shadow-inner overflow-hidden">
          <div className="bg-[#F8F4EE] px-4 py-2 border-b border-[#E8DFD0]">
            <p className="text-[9px] font-bold text-youchu-text/40 tracking-widest">DISH CABINET · 碗碟柜</p>
          </div>
          <div className="p-3 space-y-4">
            {Array.from({ length: getTablewareLayerCount(inv.filtered) }).map((_, rowIdx) => (
              <div key={rowIdx} className="relative bg-[#FAF7F2] rounded-xl border border-[#EDE6DA] p-3 pt-5 min-h-[5.5rem]">
                <div className="absolute top-2 left-3 text-[7px] font-bold text-youchu-text/25">第 {rowIdx + 1} 层</div>
                <div className="flex flex-wrap gap-4 justify-start items-end">
                  {getTablewareLayerItems(inv.filtered, rowIdx).map((item) => (
                    <PressableItem
                      key={item.id}
                      item={item}
                      onPreview={inv.openPreview}
                      onEdit={inv.openEdit}
                      className="flex flex-col items-center gap-1 active:scale-[0.96] transition-transform"
                    >
                      <div className="relative w-14 h-14 flex items-center justify-center pointer-events-none">
                        <div className="absolute w-12 h-3 bg-white border border-[#E0D8CC] rounded-full shadow-sm" style={{ top: 0 }} />
                        <div className="absolute w-12 h-3 bg-white border border-[#E0D8CC] rounded-full shadow-sm opacity-80" style={{ top: 6 }} />
                        <div className="absolute w-12 h-8 bg-white border border-[#E0D8CC] rounded-b-full shadow-md overflow-hidden" style={{ top: 12 }}>
                          {item.photo && <img src={item.photo} alt="" className="w-full h-full object-cover" />}
                        </div>
                      </div>
                      <span className="text-[8px] font-bold text-youchu-text/50 max-w-[3.5rem] line-clamp-2 text-center pointer-events-none">{item.name}</span>
                    </PressableItem>
                  ))}
                  <AddSlot onAdd={() => inv.quickAdd(`layer-${rowIdx}`)} thumbClass="w-14 h-14 rounded-full" labelClass="max-w-[3.5rem]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </ZonePanelShell>
      <DetailOverlay
        previewItem={inv.previewItem}
        editItem={inv.editItem}
        onSave={inv.handleSave}
        onDelete={inv.handleDelete}
        onClosePreview={inv.closePreview}
        onCloseEdit={inv.closeEdit}
        onEdit={inv.openEdit}
      />
    </>
  );
};

/* ═══════════════ 路由 ═══════════════ */
export const CategoryShelfPanel = (props) => {
  switch (props.categoryId) {
    case 'cookware': return <CookwarePanel {...props} />;
    case 'seasoning': return <SeasoningPanel {...props} />;
    case 'appliance': return <AppliancePanel {...props} />;
    case 'tableware': return <TablewarePanel {...props} />;
    default: return <CookwarePanel {...props} />;
  }
};

/* ═══════════════ 总览：平面图 ═══════════════ */
export const OverviewShelfPanel = ({ ingredients, kitchenItems, onClose }) => {
  const zones = [
    { id: 'fridge', label: '冰箱', count: ingredients.length, color: 'bg-[#E3F2FD] border-[#90CAF9]', icon: Refrigerator },
    { id: 'seasoning', label: '调料柜', count: kitchenItems.filter((i) => i.category === 'seasoning').length, color: 'bg-[#FFF3E0] border-[#FFCC80]', icon: ChefHat },
    { id: 'cookware', label: '厨具架', count: kitchenItems.filter((i) => i.category === 'cookware').length, color: 'bg-[#EFEBE9] border-[#BCAAA4]', icon: Utensils },
    { id: 'appliance', label: '厨电台面', count: kitchenItems.filter((i) => i.category === 'appliance').length, color: 'bg-[#ECEFF1] border-[#B0BEC5]', icon: Microwave },
    { id: 'tableware', label: '餐具柜', count: kitchenItems.filter((i) => i.category === 'tableware').length, color: 'bg-[#FBE9E7] border-[#FFAB91]', icon: Coffee },
  ];

  return (
    <ZonePanelShell title="厨房总览" onClose={onClose} bg="bg-[#F7F5F2]" compact={false}>
      <p className="text-[10px] text-youchu-text/40 mb-4">各区域实时汇总</p>
      <div className="grid grid-cols-2 gap-3">
        {zones.map((z) => (
          <div key={z.id} className={cn('rounded-2xl border-2 p-4 flex flex-col items-center gap-2', z.color)}>
            <z.icon className="w-8 h-8 text-youchu-text/35" />
            <p className="font-bold text-sm">{z.label}</p>
            <p className="text-2xl font-black text-youchu-text">{z.count}</p>
            <p className="text-[9px] text-youchu-text/40">件物品</p>
          </div>
        ))}
      </div>
      {(ingredients.length + kitchenItems.length) > 0 && (
        <div className="mt-6 bg-white rounded-xl border border-youchu-accent/10 p-4">
          <p className="text-[10px] font-bold text-youchu-text/40 mb-3">全部物品</p>
          <div className="space-y-2 max-h-none">
            {[...ingredients.map((i) => ({ ...i, zone: '冰箱' })), ...kitchenItems.map((i) => ({ ...i, zone: KITCHEN_CATEGORIES[i.category]?.label || '物品' }))].map((item) => (
              <div key={`${item.zone}-${item.id}`} className="flex items-center gap-3 py-2 border-b border-youchu-accent/5 last:border-0">
                <div className="w-9 h-9 rounded-lg bg-youchu-cream overflow-hidden shrink-0">
                  {item.photo && <img src={item.photo} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">{item.name}</p>
                  <p className="text-[9px] text-youchu-text/40">{item.zone}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ZonePanelShell>
  );
};
