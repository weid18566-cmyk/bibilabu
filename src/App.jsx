import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  STORAGE_KEYS, loadJSON, saveJSON, DEFAULT_PROFILE, DEFAULT_FOLLOWING,
  OFFICIAL_CONTACT, SEED_POSTS, FRIEND_PROFILE_SEEDS, getFriendDisplayName,
  normalizeProfile, sanitizeProfile, getGenderLabel, GENDER_OPTIONS, resolveUserAvatar,
  getContactIdByName, getProfileSeedByName, DEFAULT_FOLLOWERS,
  DEFAULT_TRIPS, DEFAULT_JOURNAL_ENTRIES, POPULAR_DESTINATIONS, TRAVEL_TIPS,
  normalizeJournalEntry, normalizeTrip,
} from './lib/storage';
import { compressImage } from './lib/imageCrop';
import {
  Plane,
  BookOpen,
  MapPin,
  Plus,
  Search,
  User,
  Home,
  Compass,
  Camera,
  Heart,
  MessageCircle,
  Send,
  ChevronLeft,
  ChevronRight,
  AtSign,
  Sparkles,
  Calendar,
  Cloud,
  Smile,
  Trash2,
  Edit3,
  X,
  Users,
  Bell,
  Settings,
  Image,
  Navigation,
  Sun,
  Moon,
  Cloudy,
  Meh,
  Frown,
  SmilePlus,
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const MOOD_OPTIONS = [
  { value: '激动', icon: SmilePlus, color: 'text-orange-500' },
  { value: '开心', icon: Smile, color: 'text-yellow-500' },
  { value: '平静', icon: Meh, color: 'text-blue-400' },
  { value: '感动', icon: Heart, color: 'text-pink-500' },
  { value: '疲惫', icon: Frown, color: 'text-gray-400' },
];

const WEATHER_OPTIONS = ['晴', '多云', '阴', '小雨', '雪', '雾'];

const AvatarCircle = ({ src, name, size = 'md', onClick }) => {
  const sz = size === 'lg' ? 'w-16 h-16 text-xl' : size === 'sm' ? 'w-9 h-9 text-[10px]' : 'w-11 h-11 text-sm';
  const className = cn('rounded-full bg-youchu-cream border-2 border-white shadow-sm overflow-hidden flex items-center justify-center font-bold text-youchu-text/60 shrink-0', sz);
  const content = src ? <img src={src} alt={name} className="w-full h-full object-cover" /> : (name?.[0] || '?');
  if (onClick) {
    return <button type="button" onClick={onClick} className={className}>{content}</button>;
  }
  return <div className={className}>{content}</div>;
};

const FullScreenPanel = ({ onClose, title, children, rightAction }) => (
  <motion.div
    initial={{ opacity: 0, y: '100%' }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: '100%' }}
    className="absolute inset-0 z-[85] bg-youchu-white flex flex-col"
  >
    <div className="flex items-center justify-between px-6 pt-10 pb-4 border-b border-youchu-accent/10 shrink-0">
      <button onClick={onClose} className="p-2 bg-youchu-cream rounded-full">
        <Plus className="w-5 h-5 rotate-45 text-youchu-text" />
      </button>
      <p className="font-serif font-bold text-sm">{title}</p>
      {rightAction || <div className="w-9" />}
    </div>
    <div className="flex-1 overflow-y-auto scrollbar-hide">{children}</div>
  </motion.div>
);

const JournalEntryCard = ({ entry, onClick, onEdit, onDelete }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-2xl border border-youchu-accent/10 overflow-hidden shadow-sm"
  >
    {entry.photos?.length > 0 && (
      <div className="aspect-video bg-youchu-cream overflow-hidden">
        <img src={entry.photos[0]} alt={entry.title} className="w-full h-full object-cover" />
      </div>
    )}
    <div className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-sm text-youchu-text truncate">{entry.title}</h3>
          <div className="flex items-center gap-2 mt-1 text-[10px] text-youchu-text/40">
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{entry.date}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{entry.location}</span>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onEdit?.(entry)} className="p-2 text-youchu-text/40 active:opacity-60">
            <Edit3 className="w-4 h-4" />
          </button>
          <button onClick={() => onDelete?.(entry)} className="p-2 text-red-400 active:opacity-60">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-xs text-youchu-text/60 mt-2 line-clamp-2 leading-relaxed">{entry.content}</p>
      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-youchu-accent/5">
        {entry.weather && (
          <span className="flex items-center gap-1 text-[10px] text-youchu-text/40">
            <Cloud className="w-3 h-3" />{entry.weather}
          </span>
        )}
        {entry.mood && (
          <span className="flex items-center gap-1 text-[10px] text-youchu-text/40">
            <Smile className="w-3 h-3" />{entry.mood}
          </span>
        )}
      </div>
    </div>
  </motion.div>
);

const JournalComposer = ({ onClose, onSave, initialDraft }) => {
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [content, setContent] = useState(initialDraft?.content || '');
  const [location, setLocation] = useState(initialDraft?.location || '');
  const [date, setDate] = useState(initialDraft?.date || new Date().toISOString().split('T')[0]);
  const [weather, setWeather] = useState(initialDraft?.weather || '晴');
  const [mood, setMood] = useState(initialDraft?.mood || '平静');
  const [photos, setPhotos] = useState(initialDraft?.photos || []);

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const compressed = await compressImage(ev.target.result);
        setPhotos(prev => [...prev, compressed]);
      } catch {
        setPhotos(prev => [...prev, ev.target.result]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;
    const entry = normalizeJournalEntry({
      ...initialDraft,
      title: title.trim(),
      content: content.trim(),
      location: location.trim(),
      date,
      weather,
      mood,
      photos,
    });
    onSave(entry);
    onClose();
  };

  return (
    <FullScreenPanel title={initialDraft ? '编辑游记' : '写游记'} onClose={onClose}>
      <div className="p-4 space-y-4 pb-8">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="游记标题"
          className="w-full bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm font-bold"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm"
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="地点"
            className="bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="text-xs text-youchu-text/50 shrink-0 py-3">天气:</span>
          {WEATHER_OPTIONS.map((w) => (
            <button
              key={w}
              onClick={() => setWeather(w)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-bold', weather === w ? 'bg-youchu-text text-white' : 'bg-youchu-cream text-youchu-text/50')}
            >
              {w}
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="text-xs text-youchu-text/50 shrink-0 py-3">心情:</span>
          {MOOD_OPTIONS.map(({ value, icon: Icon, color }) => (
            <button
              key={value}
              onClick={() => setMood(value)}
              className={cn('flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold', mood === value ? 'bg-youchu-text text-white' : 'bg-youchu-cream text-youchu-text/50')}
            >
              <Icon className={cn('w-3 h-3', mood === value ? 'text-white' : color)} />
              {value}
            </button>
          ))}
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="记录今天的旅行故事..."
          className="w-full h-48 resize-none bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm leading-relaxed"
        />
        <div className="flex flex-wrap gap-2">
          {photos.map((photo, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden">
              <img src={photo} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
                className="absolute top-1 right-1 w-5 h-5 bg-black/50 text-white rounded-full flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <label className="w-20 h-20 flex flex-col items-center justify-center bg-youchu-cream rounded-xl border border-youchu-accent/15 cursor-pointer">
            <Image className="w-6 h-6 text-youchu-text/40" />
            <span className="text-[10px] text-youchu-text/40 mt-1">添加</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
          </label>
        </div>
        <button
          onClick={handleSave}
          disabled={!title.trim() && !content.trim()}
          className="w-full bg-youchu-text text-white py-4 rounded-2xl font-bold text-sm disabled:opacity-40"
        >
          保存游记
        </button>
      </div>
    </FullScreenPanel>
  );
};

const JournalView = ({ entries, onAddEntry, onEditEntry, onDeleteEntry }) => {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setIsComposerOpen(true);
  };

  const handleSave = (entry) => {
    if (editingEntry) {
      onEditEntry(entry);
    } else {
      onAddEntry(entry);
    }
    setEditingEntry(null);
    setIsComposerOpen(false);
  };

  const handleClose = () => {
    setIsComposerOpen(false);
    setEditingEntry(null);
  };

  return (
    <div className="space-y-4 pb-10">
      <button
        onClick={() => setIsComposerOpen(true)}
        className="w-full bg-youchu-text text-white p-6 rounded-3xl shadow-lg relative overflow-hidden text-left active:scale-[0.99] transition-transform"
      >
        <div className="relative z-10">
          <h3 className="text-lg font-bold mb-1">记录旅行</h3>
          <p className="text-white/60 text-xs italic">用文字和照片留住美好回忆</p>
        </div>
        <Plus className="absolute -right-4 -bottom-4 w-24 h-24 text-white/10 rotate-12" />
      </button>

      {entries.length === 0 ? (
        <div className="py-14 text-center bg-white rounded-2xl border border-youchu-accent/10">
          <BookOpen className="w-10 h-10 mx-auto text-youchu-text/15 mb-3" />
          <p className="text-sm text-youchu-text/40">暂无游记记录</p>
          <p className="text-xs text-youchu-text/30 mt-1">开始记录你的第一篇游记吧</p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <JournalEntryCard
              key={entry.id}
              entry={entry}
              onEdit={handleEdit}
              onDelete={onDeleteEntry}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {isComposerOpen && (
          <JournalComposer
            onClose={handleClose}
            onSave={handleSave}
            initialDraft={editingEntry}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const TripCard = ({ trip, onClick }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    onClick={() => onClick?.(trip)}
    className="bg-white rounded-2xl border border-youchu-accent/10 overflow-hidden shadow-sm cursor-pointer active:opacity-90"
  >
    <div className="aspect-[16/9] bg-youchu-cream overflow-hidden relative">
      {trip.cover ? (
        <img src={trip.cover} alt={trip.name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <MapPin className="w-12 h-12 text-youchu-text/20" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      <div className="absolute bottom-3 left-4 right-4">
        <h3 className="font-bold text-white text-lg">{trip.name}</h3>
        <p className="text-white/70 text-xs mt-1">
          {trip.startDate} - {trip.endDate}
        </p>
      </div>
      {trip.status === 'completed' && (
        <span className="absolute top-3 right-3 text-[8px] px-2 py-1 bg-emerald-500 text-white rounded-full font-bold">
          已完成
        </span>
      )}
      {trip.status === 'planned' && (
        <span className="absolute top-3 right-3 text-[8px] px-2 py-1 bg-blue-500 text-white rounded-full font-bold">
          计划中
        </span>
      )}
    </div>
    {trip.locations?.length > 0 && (
      <div className="p-3 flex flex-wrap gap-1">
        {trip.locations.map((loc) => (
          <span key={loc} className="text-[10px] px-2 py-1 bg-youchu-cream rounded-full text-youchu-text/50">
            {loc}
          </span>
        ))}
      </div>
    )}
  </motion.div>
);

const TripComposer = ({ onClose, onSave, initialDraft }) => {
  const [name, setName] = useState(initialDraft?.name || '');
  const [startDate, setStartDate] = useState(initialDraft?.startDate || '');
  const [endDate, setEndDate] = useState(initialDraft?.endDate || '');
  const [locations, setLocations] = useState(initialDraft?.locations?.join(', ') || '');
  const [cover, setCover] = useState(initialDraft?.cover || '');

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const compressed = await compressImage(ev.target.result);
        setCover(compressed);
      } catch {
        setCover(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const trip = normalizeTrip({
      ...initialDraft,
      name: name.trim(),
      startDate,
      endDate,
      locations: locations.split(/[,，]/).map(l => l.trim()).filter(Boolean),
      cover,
    });
    onSave(trip);
    onClose();
  };

  return (
    <FullScreenPanel title={initialDraft ? '编辑行程' : '新建行程'} onClose={onClose}>
      <div className="p-4 space-y-4 pb-8">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="行程名称 (如：西藏环线)"
          className="w-full bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm font-bold"
        />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-youchu-text/40 block mb-1">开始日期</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] text-youchu-text/40 block mb-1">结束日期</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm"
            />
          </div>
        </div>
        <input
          value={locations}
          onChange={(e) => setLocations(e.target.value)}
          placeholder="途经地点 (逗号分隔)"
          className="w-full bg-youchu-cream border border-youchu-accent/15 rounded-2xl px-4 py-3 outline-none text-sm"
        />
        <div>
          <label className="text-[10px] text-youchu-text/50 block mb-2">封面图片</label>
          {cover ? (
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden">
              <img src={cover} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => setCover('')}
                className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center aspect-[16/9] bg-youchu-cream rounded-2xl border border-youchu-accent/15 cursor-pointer">
              <Image className="w-8 h-8 text-youchu-text/40" />
              <span className="text-xs text-youchu-text/40 mt-2">上传封面</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
            </label>
          )}
        </div>
        <button
          onClick={handleSave}
          disabled={!name.trim()}
          className="w-full bg-youchu-text text-white py-4 rounded-2xl font-bold text-sm disabled:opacity-40"
        >
          保存行程
        </button>
      </div>
    </FullScreenPanel>
  );
};

const TripsView = ({ trips, onAddTrip, onEditTrip, onDeleteTrip }) => {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);

  const handleEdit = (trip) => {
    setEditingTrip(trip);
    setIsComposerOpen(true);
  };

  const handleSave = (trip) => {
    if (editingTrip) {
      onEditTrip(trip);
    } else {
      onAddTrip(trip);
    }
    setEditingTrip(null);
    setIsComposerOpen(false);
  };

  const handleClose = () => {
    setIsComposerOpen(false);
    setEditingTrip(null);
  };

  return (
    <div className="space-y-4 pb-10">
      <button
        onClick={() => setIsComposerOpen(true)}
        className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden active:scale-[0.99] transition-transform"
      >
        <div className="relative z-10 flex items-center gap-3">
          <Navigation className="w-8 h-8" />
          <div>
            <h3 className="text-lg font-bold">规划新行程</h3>
            <p className="text-white/70 text-xs">制定你的旅行计划</p>
          </div>
        </div>
      </button>

      {trips.length === 0 ? (
        <div className="py-14 text-center bg-white rounded-2xl border border-youchu-accent/10">
          <MapPin className="w-10 h-10 mx-auto text-youchu-text/15 mb-3" />
          <p className="text-sm text-youchu-text/40">暂无行程记录</p>
          <p className="text-xs text-youchu-text/30 mt-1">开始规划你的第一次旅行吧</p>
        </div>
      ) : (
        <div className="space-y-4">
          {trips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onClick={() => handleEdit(trip)}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {isComposerOpen && (
          <TripComposer
            onClose={handleClose}
            onSave={handleSave}
            initialDraft={editingTrip}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const DiscoverView = ({ posts, onToggleLike }) => {
  const [feedMode, setFeedMode] = useState('friends');
  const friendNames = new Set([DEFAULT_FOLLOWING]);
  const visiblePosts = feedMode === 'friends'
    ? posts.filter((p) => friendNames.has(p.user))
    : posts;

  const setMode = (mode) => setFeedMode(mode);

  return (
    <div className="space-y-4 pb-10">
      <div className="flex p-1 bg-youchu-cream/60 rounded-2xl border border-youchu-accent/10">
        <button
          type="button"
          onClick={() => setMode('friends')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all',
            feedMode === 'friends' ? 'bg-white text-youchu-text shadow-sm' : 'text-youchu-text/45'
          )}
        >
          <Users className="w-3.5 h-3.5" />
          好友动态
        </button>
        <button
          type="button"
          onClick={() => setMode('discover')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all',
            feedMode === 'discover' ? 'bg-white text-youchu-text shadow-sm' : 'text-youchu-text/45'
          )}
        >
          <Sparkles className="w-3.5 h-3.5" />
          发现旅行
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-youchu-accent/10 p-4">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-youchu-text/50" />
          热门目的地
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {POPULAR_DESTINATIONS.slice(0, 4).map((dest) => (
            <div key={dest.id} className="relative rounded-xl overflow-hidden aspect-square">
              <img src={dest.cover} alt={dest.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-2 left-2 right-2">
                <p className="font-bold text-white text-sm">{dest.name}</p>
                <p className="text-white/70 text-[10px] truncate">{dest.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-youchu-accent/10 p-4">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <Sun className="w-4 h-4 text-youchu-text/50" />
          旅行小贴士
        </h3>
        <div className="space-y-2">
          {TRAVEL_TIPS.map((tip) => (
            <div key={tip.id} className="p-3 bg-youchu-cream/50 rounded-xl">
              <p className="text-xs font-bold text-youchu-text">{tip.title}</p>
              <p className="text-[10px] text-youchu-text/50 mt-1">{tip.content}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold text-youchu-text/40 px-1">旅行动态</p>
        {visiblePosts.length === 0 ? (
          <div className="py-8 text-center bg-white rounded-2xl border border-youchu-accent/10">
            <p className="text-sm text-youchu-text/40">暂无动态</p>
          </div>
        ) : visiblePosts.map((post) => (
          <div key={post.id} className="bg-white p-4 rounded-2xl border border-youchu-accent/10">
            <div className="flex items-center gap-3 mb-3">
              <AvatarCircle src="" name={post.user} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{post.user}</p>
                <p className="text-[10px] text-youchu-text/35">{post.time}</p>
              </div>
            </div>
            {post.image && (
              <div className="aspect-video bg-youchu-cream rounded-xl mb-3 overflow-hidden">
                <img src={post.image} alt="" className="w-full h-full object-cover" />
              </div>
            )}
            <p className="text-sm text-youchu-text/80 leading-relaxed">{post.content}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              {(post.tags || []).map((tag) => (
                <span key={tag} className="text-[8px] px-2 py-0.5 bg-youchu-cream/50 rounded-full text-youchu-text/40">#{tag}</span>
              ))}
            </div>
            <div className="flex items-center gap-6 mt-3 pt-3 border-t border-youchu-accent/5">
              <button
                type="button"
                onClick={() => onToggleLike(post.id)}
                className={cn('flex items-center gap-1.5 text-xs font-bold transition-colors', post.isLiked ? 'text-red-500' : 'text-youchu-text/40')}
              >
                <Heart className={cn('w-4 h-4', post.isLiked && 'fill-current')} />
                {post.likes}
              </button>
              <span className="flex items-center gap-1.5 text-xs font-bold text-youchu-text/40">
                <MessageCircle className="w-4 h-4" />
                评论
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfileView = ({ myProfile, posts, following, followers }) => {
  const userPosts = posts.filter((p) => p.user === myProfile.nickname);
  const totalLikes = userPosts.reduce((sum, p) => sum + (p.likes || 0), 0);

  return (
    <div className="pb-10">
      <div className="h-36 relative" style={myProfile.background ? { backgroundImage: `url(${myProfile.background})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}>
        <div className={cn('absolute inset-0', myProfile.background ? 'bg-black/20' : 'bg-gradient-to-br from-blue-400 to-cyan-300')} />
      </div>
      <div className="px-5 -mt-10 relative">
        <div className="flex items-end justify-between">
          <AvatarCircle src={myProfile.avatar} name={myProfile.nickname} size="lg" />
        </div>
        <div className="mt-3">
          <h2 className="text-xl font-bold">{myProfile.nickname}</h2>
          <p className="text-[11px] text-youchu-text/40 mt-0.5 flex items-center gap-1"><AtSign className="w-3 h-3" />{myProfile.account}</p>
          <p className="text-sm text-youchu-text/50 mt-2">{myProfile.bio}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {(myProfile.tags || []).map((tag) => (
              <span key={tag} className="text-[10px] px-3 py-1.5 bg-youchu-cream/60 rounded-full text-youchu-text/55 font-bold">#{tag}</span>
            ))}
          </div>
          <div className="flex justify-between mt-4 px-2">
            <div className="text-center min-w-[52px]">
              <p className="font-black text-base">{userPosts.length}</p>
              <p className="text-[9px] text-youchu-text/40 mt-1">游记</p>
            </div>
            <div className="text-center min-w-[52px]">
              <p className="font-black text-base">{following.length}</p>
              <p className="text-[9px] text-youchu-text/40 mt-1">关注</p>
            </div>
            <div className="text-center min-w-[52px]">
              <p className="font-black text-base">{followers.length}</p>
              <p className="text-[9px] text-youchu-text/40 mt-1">粉丝</p>
            </div>
            <div className="text-center min-w-[52px]">
              <p className="font-black text-base">{totalLikes}</p>
              <p className="text-[9px] text-youchu-text/40 mt-1">获赞</p>
            </div>
          </div>
        </div>
      </div>
      <div className="px-5 py-4">
        <p className="text-[10px] font-black text-youchu-text/30 uppercase tracking-widest mb-3">我的游记</p>
        {userPosts.length === 0 ? (
          <p className="text-sm text-youchu-text/30 py-8 text-center">暂无游记</p>
        ) : (
          <div className="space-y-3">
            {userPosts.map((p) => (
              <div key={p.id} className="bg-youchu-cream/30 rounded-2xl p-4 border border-youchu-accent/10">
                {p.image && (
                  <div className="aspect-video rounded-xl overflow-hidden mb-3 bg-youchu-cream">
                    <img src={p.image} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                <p className="text-sm leading-relaxed">{p.content}</p>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-[10px] text-youchu-text/30">{p.time}</p>
                  <p className="text-[10px] text-youchu-text/40 flex items-center gap-1"><Heart className="w-3 h-3" />{p.likes || 0}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [myProfile, setMyProfile] = useState(() => {
    const saved = loadJSON(STORAGE_KEYS.profile, null);
    return normalizeProfile(saved);
  });
  const [trips, setTrips] = useState(() => loadJSON(STORAGE_KEYS.trips, DEFAULT_TRIPS));
  const [journalEntries, setJournalEntries] = useState(() => loadJSON(STORAGE_KEYS.journalEntries, DEFAULT_JOURNAL_ENTRIES));
  const [posts, setPosts] = useState(() => loadJSON(STORAGE_KEYS.socialPosts, SEED_POSTS));
  const [following, setFollowing] = useState(() => loadJSON(STORAGE_KEYS.following, DEFAULT_FOLLOWING));
  const [followers, setFollowers] = useState(() => loadJSON(STORAGE_KEYS.followers, DEFAULT_FOLLOWERS));

  useEffect(() => { saveJSON(STORAGE_KEYS.profile, myProfile); }, [myProfile]);
  useEffect(() => { saveJSON(STORAGE_KEYS.trips, trips); }, [trips]);
  useEffect(() => { saveJSON(STORAGE_KEYS.journalEntries, journalEntries); }, [journalEntries]);
  useEffect(() => { saveJSON(STORAGE_KEYS.socialPosts, posts); }, [posts]);
  useEffect(() => { saveJSON(STORAGE_KEYS.following, following); }, [following]);
  useEffect(() => { saveJSON(STORAGE_KEYS.followers, followers); }, [followers]);

  const handleAddJournalEntry = (entry) => {
    setJournalEntries(prev => [entry, ...prev]);
  };

  const handleEditJournalEntry = (entry) => {
    setJournalEntries(prev => prev.map(e => e.id === entry.id ? entry : e));
  };

  const handleDeleteJournalEntry = (entry) => {
    setJournalEntries(prev => prev.filter(e => e.id !== entry.id));
  };

  const handleAddTrip = (trip) => {
    setTrips(prev => [...prev, trip]);
  };

  const handleEditTrip = (trip) => {
    setTrips(prev => prev.map(t => t.id === trip.id ? trip : t));
  };

  const handleToggleLike = (postId) => {
    setPosts(prev => prev.map(p => p.id === postId
      ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
      : p));
  };

  const TABS = [
    { key: 'home', label: '首页', icon: Home },
    { key: 'journal', label: '游记', icon: BookOpen },
    { key: 'trips', label: '行程', icon: MapPin },
    { key: 'discover', label: '发现', icon: Compass },
    { key: 'profile', label: '我的', icon: User },
  ];

  return (
    <div className="app-shell">
      <div className="app-scroll">
        {activeTab === 'home' && (
          <div className="p-4 space-y-4">
            <div className="text-center py-6">
              <h1 className="text-2xl font-bold text-youchu-text">旅游记事本</h1>
              <p className="text-xs text-youchu-text/40 mt-1">记录每一次美好的旅行</p>
            </div>
            <JournalView
              entries={journalEntries.slice(0, 3)}
              onAddEntry={handleAddJournalEntry}
              onEditEntry={handleEditJournalEntry}
              onDeleteEntry={handleDeleteJournalEntry}
            />
            <div className="bg-white rounded-2xl border border-youchu-accent/10 p-4">
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Plane className="w-4 h-4 text-youchu-text/50" />
                我的行程
              </h3>
              {trips.length === 0 ? (
                <p className="text-xs text-youchu-text/40 py-4 text-center">暂无行程</p>
              ) : (
                <div className="space-y-2">
                  {trips.slice(0, 2).map((trip) => (
                    <div key={trip.id} className="flex items-center gap-3 p-3 bg-youchu-cream/50 rounded-xl">
                      <div className="w-12 h-12 rounded-lg bg-youchu-accent/20 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-youchu-text/50" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{trip.name}</p>
                        <p className="text-[10px] text-youchu-text/40">{trip.startDate} - {trip.endDate}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {activeTab === 'journal' && (
          <div className="p-4">
            <JournalView
              entries={journalEntries}
              onAddEntry={handleAddJournalEntry}
              onEditEntry={handleEditJournalEntry}
              onDeleteEntry={handleDeleteJournalEntry}
            />
          </div>
        )}
        {activeTab === 'trips' && (
          <div className="p-4">
            <TripsView
              trips={trips}
              onAddTrip={handleAddTrip}
              onEditTrip={handleEditTrip}
              onDeleteTrip={(trip) => setTrips(prev => prev.filter(t => t.id !== trip.id))}
            />
          </div>
        )}
        {activeTab === 'discover' && (
          <div className="p-4">
            <DiscoverView posts={posts} onToggleLike={handleToggleLike} />
          </div>
        )}
        {activeTab === 'profile' && (
          <ProfileView myProfile={myProfile} posts={posts} following={following} followers={followers} />
        )}
      </div>

      <nav className="shrink-0 border-t border-youchu-accent/10 bg-white px-2 pb-safe">
        <div className="flex">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                'flex-1 flex flex-col items-center py-3 gap-1 transition-colors',
                activeTab === key ? 'text-youchu-text' : 'text-youchu-text/35'
              )}
            >
              <Icon className={cn('w-5 h-5', activeTab === key && 'stroke-[2.5]')} />
              <span className="text-[10px] font-bold">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
