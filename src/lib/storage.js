export const STORAGE_KEYS = {
  trips: 'travel_trips',
  journalEntries: 'travel_journal_entries',
  photos: 'travel_photos',
  profile: 'travel_profile',
  profileBg: 'travel_profile_bg',
  following: 'travel_following',
  followers: 'travel_followers',
  conversations: 'travel_conversations',
  notifications: 'travel_notifications',
  friendProfiles: 'travel_friend_profiles',
  searchHistory: 'travel_search_history',
  locations: 'travel_locations',
  wishlist: 'travel_wishlist',
  theme: 'travel_theme',
  feedMode: 'travel_feed_mode',
};

export const SEED_POSTS = [
  { id: 1001, user: '旅行者小李', userAvatar: '', content: '终于看到了日照金山，太震撼了！', likes: 328, isLiked: false, time: '2小时前', tags: ['西藏', '日照金山', '雪山'], image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80' },
  { id: 1002, user: '摄影师大鹏', userAvatar: '', content: '乌镇的清晨，雾气弥漫，宛如仙境。', likes: 215, isLiked: false, time: '4小时前', tags: ['乌镇', '古镇', '清晨'], image: 'https://images.unsplash.com/photo-1537531383496-f4749c6c3aa2?w=400&q=80' },
  { id: 1003, user: '背包客阿华', userAvatar: '', content: '沙漠星空露营，一生必去一次的体验。', likes: 456, isLiked: false, time: '昨天', tags: ['敦煌', '沙漠', '星空'], image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80' },
];

export const DEFAULT_PROFILE = {
  nickname: '旅行者',
  bio: '热爱旅行，探索世界',
  avatar: '',
  background: '',
  account: 'travel_10001',
  gender: 'secret',
  age: '',
  location: '',
  tags: ['旅行', '摄影'],
};

export const GENDER_OPTIONS = [
  { value: 'secret', label: '保密' },
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'other', label: '其他' },
];

export function getGenderLabel(gender) {
  return GENDER_OPTIONS.find((g) => g.value === gender)?.label || '保密';
}

export function normalizeProfile(raw) {
  const merged = { ...DEFAULT_PROFILE, ...(raw || {}) };
  return {
    ...merged,
    account: merged.account?.trim() || DEFAULT_PROFILE.account,
    tags: Array.isArray(merged.tags) ? merged.tags : DEFAULT_PROFILE.tags,
    age: merged.age === 0 || merged.age ? String(merged.age) : '',
  };
}

export function sanitizeProfile(draft) {
  const ageNum = draft.age === '' || draft.age == null ? '' : Math.min(120, Math.max(1, Number(draft.age) || ''));
  const tags = Array.isArray(draft.tags)
    ? draft.tags.map((t) => String(t).trim()).filter(Boolean)
    : String(draft.tags || '').split(/[,，]/).map((t) => t.trim()).filter(Boolean);
  return normalizeProfile({
    nickname: draft.nickname?.trim() || DEFAULT_PROFILE.nickname,
    bio: draft.bio?.trim() || DEFAULT_PROFILE.bio,
    avatar: draft.avatar || '',
    background: draft.background || '',
    account: draft.account?.trim() || DEFAULT_PROFILE.account,
    gender: draft.gender || 'secret',
    age: ageNum,
    location: draft.location?.trim() || '',
    tags: tags.length ? tags : DEFAULT_PROFILE.tags,
  });
}

export const OFFICIAL_CONTACT = {
  id: 'travel_official',
  name: '旅行助手',
  subtitle: '官方助手 · 随时在线',
};

export const FRIEND_PROFILE_SEEDS = {
  travel_official: {
    name: '旅行助手', account: 'travel_official', gender: 'secret', age: '', location: '北京',
    bio: '官方旅行助手，为你推荐最佳旅行目的地', avatar: '', background: '',
    tags: ['官方', '旅行', '推荐'], posts: 28, fans: 5200, following: 0,
    followingList: [], fansList: ['旅行者小李', '摄影师大鹏', '背包客阿华', ' wanderer', '旅途者'],
  },
  'friend_旅行者小李': {
    name: '旅行者小李', account: 'xiaoli_travel', gender: 'male', age: '28', location: '成都',
    bio: '川藏线自驾爱好者', avatar: '', background: '',
    tags: ['自驾', '川藏', '摄影'], posts: 45, fans: 1200, following: 86,
    followingList: ['摄影师大鹏', '背包客阿华', '旅行助手'], fansList: ['摄影师大鹏', '背包客阿华', ' wanderer'],
  },
  'friend_摄影师大鹏': {
    name: '摄影师大鹏', account: 'dapeng_photo', gender: 'male', age: '32', location: '杭州',
    bio: '专注风光摄影，分享旅途中的美景', avatar: '', background: '',
    tags: ['摄影', '风光', '后期'], posts: 67, fans: 3500, following: 120,
    followingList: ['旅行者小李', '背包客阿华'], fansList: ['旅行者小李', '背包客阿华', ' wanderer'],
  },
  'friend_背包客阿华': {
    name: '背包客阿华', account: 'ahua_backpack', gender: 'male', age: '26', location: '广州',
    bio: '穷游达人，专注小众目的地', avatar: '', background: '',
    tags: ['穷游', '背包', '小众'], posts: 38, fans: 890, following: 156,
    followingList: ['旅行者小李', '摄影师大鹏'], fansList: ['旅行者小李', '摄影师大鹏', ' wanderer'],
  },
  'friend_wanderer': {
    name: 'wanderer', account: 'wanderer_88', gender: 'female', age: '27', location: '上海',
    bio: '环球旅行中，已走过30国', avatar: '', background: '',
    tags: ['环球', '海外', '自由行'], posts: 89, fans: 2300, following: 45,
    followingList: ['旅行者小李', '摄影师大鹏'], fansList: ['旅行者小李', '背包客阿华', '旅途者'],
  },
  'friend_旅途者': {
    name: '旅途者', account: 'lutuzhe', gender: 'female', age: '30', location: '西安',
    bio: '人文历史爱好者，博物馆打卡', avatar: '', background: '',
    tags: ['人文', '历史', '博物馆'], posts: 52, fans: 670, following: 98,
    followingList: ['wanderer', '旅行者小李'], fansList: ['旅行者小李', 'wanderer'],
  },
};

export function resolveUserAvatar(name, myProfile, friendProfiles = FRIEND_PROFILE_SEEDS) {
  if (myProfile && name === myProfile.nickname) return myProfile.avatar || '';
  const seed = Object.values(friendProfiles).find((f) => f.name === name);
  return seed?.avatar || '';
}

export function getFriendDisplayName(contactId) {
  if (contactId === 'travel_official') return OFFICIAL_CONTACT.name;
  if (contactId?.startsWith('friend_')) return contactId.replace('friend_', '');
  return contactId;
}

export const DEFAULT_FOLLOWING = ['旅行者小李', '摄影师大鹏', '背包客阿华'];

export const DEFAULT_FOLLOWERS = ['wanderer', '旅途者', '旅行者小李'];

export function getContactIdByName(name, myProfile) {
  if (myProfile && name === myProfile.nickname) return 'me';
  if (name === OFFICIAL_CONTACT.name) return 'travel_official';
  const entry = Object.entries(FRIEND_PROFILE_SEEDS).find(([, v]) => v.name === name);
  if (entry) return entry[0];
  return `friend_${name}`;
}

export function getProfileSeedByName(name, friendProfiles = FRIEND_PROFILE_SEEDS) {
  const entry = Object.entries(friendProfiles).find(([, v]) => v.name === name);
  if (entry) return { id: entry[0], ...entry[1] };
  const id = `friend_${name}`;
  return friendProfiles[id] || FRIEND_PROFILE_SEEDS[id] || {
    name, bio: '旅行爱好者', avatar: '', tags: [], fans: 0, following: 0,
    followingList: [], fansList: [],
  };
}

export const TRAVEL_CATEGORIES = {
  landscape: { id: 'landscape', label: '自然风光', color: 'bg-emerald-50 text-emerald-700' },
  city: { id: 'city', label: '城市建筑', color: 'bg-blue-50 text-blue-700' },
  culture: { id: 'culture', label: '人文历史', color: 'bg-amber-50 text-amber-700' },
  food: { id: 'food', label: '美食特产', color: 'bg-orange-50 text-orange-700' },
  activity: { id: 'activity', label: '体验活动', color: 'bg-purple-50 text-purple-700' },
};

export const DEFAULT_TRIPS = [
  { id: 't1', name: '西藏环线', startDate: '2024-06-01', endDate: '2024-06-15', status: 'completed', cover: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80', locations: ['拉萨', '林芝', '纳木错', '羊卓雍错'] },
  { id: 't2', name: '云南之旅', startDate: '2024-09-10', endDate: '2024-09-20', status: 'planned', cover: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&q=80', locations: ['大理', '丽江', '香格里拉'] },
];

export const DEFAULT_JOURNAL_ENTRIES = [
  { id: 'j1', tripId: 't1', title: '拉萨初印象', date: '2024-06-02', location: '拉萨', content: '终于到达拉萨，布达拉宫的雄伟震撼人心。高原反应有些不适，但看到美景一切都值得。', photos: ['https://images.unsplash.com/photo-1589308454676-22c0253d4b00?w=400&q=80'], weather: '晴', mood: '激动' },
  { id: 'j2', tripId: 't1', title: '纳木错湖边日落', date: '2024-06-05', location: '纳木错', content: '湖水湛蓝，天空倒映其中。日落时分，整个湖面被染成金色，美得不像真实世界。', photos: ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80'], weather: '晴转多云', mood: '感动' },
];

export const POPULAR_DESTINATIONS = [
  { id: 'd1', name: '西藏', cover: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80', desc: '洗涤心灵的圣地', tags: ['高原', '雪山', '信仰'] },
  { id: 'd2', name: '云南', cover: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&q=80', desc: '彩云之南，四季如春', tags: ['古镇', '民族', '美食'] },
  { id: 'd3', name: '新疆', cover: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=400&q=80', desc: '大漠孤烟，长河落日', tags: ['沙漠', '草原', '瓜果'] },
  { id: 'd4', name: '四川', cover: 'https://images.unsplash.com/photo-1614624532983-4ce03382d63d?w=400&q=80', desc: '天府之国，山川秀美', tags: ['熊猫', '火锅', '九寨沟'] },
  { id: 'd5', name: '青海', cover: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&q=80', desc: '天空之境，茶卡盐湖', tags: ['盐湖', '草原', '油菜花'] },
  { id: 'd6', name: '甘肃', cover: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80', desc: '丝绸之路，大漠敦煌', tags: ['莫高窟', '月牙泉', '丹霞'] },
];

export const TRAVEL_TIPS = [
  { id: 'tip1', title: '高原反应预防', content: '进藏前一周开始服用红景天，避免剧烈运动，多喝水' },
  { id: 'tip2', title: '行李打包清单', content: '防晒霜、墨镜、厚外套、常用药品、充电宝' },
  { id: 'tip3', title: '省钱技巧', content: '淡季出行，提前预订机票住宿，使用当地公共交通' },
];

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function normalizeJournalEntry(raw = {}) {
  return {
    id: raw.id || `journal-${Date.now()}`,
    tripId: raw.tripId || '',
    title: raw.title || '无标题',
    date: raw.date || new Date().toISOString().split('T')[0],
    location: raw.location || '',
    content: raw.content || '',
    photos: Array.isArray(raw.photos) ? raw.photos : [],
    weather: raw.weather || '晴',
    mood: raw.mood || '平静',
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

export function normalizeTrip(raw = {}) {
  return {
    id: raw.id || `trip-${Date.now()}`,
    name: raw.name || '新旅程',
    startDate: raw.startDate || '',
    endDate: raw.endDate || '',
    status: raw.status || 'planned',
    cover: raw.cover || '',
    locations: Array.isArray(raw.locations) ? raw.locations : [],
    notes: raw.notes || '',
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}
