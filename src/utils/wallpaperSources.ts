import { OnlineWallpaperSourceItem, WallpaperProviderId } from '../types';
import { isWallpaperBlocked } from './wallpaperStorage';
import { DEFAULT_LOCAL_WALLPAPER, RANDOM_WALLPAPER_POOL } from '../constants';

export interface WallpaperProviderInfo {
  id: WallpaperProviderId;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
}

export const WALLPAPER_PROVIDERS: WallpaperProviderInfo[] = [
  {
    id: 'birdpaper',
    nameZh: '小鸟壁纸',
    nameEn: 'Birdpaper',
    descZh: 'UPX8 同源官方直连，国内高速稳定',
    descEn: 'Direct high-speed HD wallpaper library',
  },
  {
    id: 'wallhaven',
    nameZh: 'Wallhaven',
    nameEn: 'Wallhaven',
    descZh: '全球顶级 4K/动漫/极简壁纸（建议海外网络）',
    descEn: 'Global 4K, anime & minimalist wallpapers',
  },
  {
    id: 'unsplash',
    nameZh: '摄影精选',
    nameEn: 'Photography',
    descZh: 'Unsplash 质感实拍与极简风景',
    descEn: 'Curated Unsplash & landscape photography',
  },
  {
    id: 'yumus',
    nameZh: '必应 / 360',
    nameEn: 'Bing & 360',
    descZh: '微软必应 4K 每日/历史库与 360 图库',
    descEn: 'Microsoft Bing 4K & 360 repository',
  },
  {
    id: 'upx8',
    nameZh: 'UPX8 壁纸',
    nameEn: 'UPX8',
    descZh: '多分类聚合壁纸源（故障自动降级）',
    descEn: 'Multi-category wallpapers with auto-fallback',
  },
];

// 小鸟壁纸直连源（UPX8 的官方上游图库，国内直连稳定且分类更全）
export const BIRDPAPER_SOURCES: OnlineWallpaperSourceItem[] = [
  {
    id: 'birdpaper_4k',
    provider: 'birdpaper',
    nameZh: '4K 专区',
    nameEn: '4K Ultra HD',
    descZh: '极致超清大屏壁纸',
    descEn: 'Ultra HD 4K wallpapers',
    badgeZh: '4K 专区',
    badgeEn: '4K UHD',
    type: 'api',
    preview: 'https://cn.bing.com/th?id=OHR.BeechEngland_ZH-CN1807343872_UHD.jpg&rf=LaDigue_UHD.jpg&w=1000&c=8&rs=1',
  },
  {
    id: 'birdpaper_newest',
    provider: 'birdpaper',
    nameZh: '最新精选',
    nameEn: 'Newest',
    descZh: '小鸟壁纸近期上新精选',
    descEn: 'Latest curated wallpapers',
    badgeZh: '最新精选',
    badgeEn: 'Newest',
    type: 'api',
    preview: 'https://cn.bing.com/th?id=OHR.BeechEngland_ZH-CN1807343872_UHD.jpg&rf=LaDigue_UHD.jpg&w=1000&c=8&rs=1',
  },
  {
    id: 'birdpaper_landscape',
    provider: 'birdpaper',
    nameZh: '风景大片',
    nameEn: 'Landscape',
    descZh: '壮丽山川与自然风光',
    descEn: 'Mountains & nature scenery',
    badgeZh: '风景大片',
    badgeEn: 'Landscape',
    type: 'api',
    preview: 'https://p6.qhimg.com/bdr/__100/t018ce9fad0ce711cdd.jpg',
  },
  {
    id: 'birdpaper_anime',
    provider: 'birdpaper',
    nameZh: '动漫卡通',
    nameEn: 'Anime',
    descZh: '精美动漫与二次元插画',
    descEn: 'Anime & illustrations',
    badgeZh: '动漫卡通',
    badgeEn: 'Anime',
    type: 'api',
    preview: 'https://p18.qhimg.com/bdr/__100/d/_open360/20140317PCyushangxian/179.jpg',
  },
  {
    id: 'birdpaper_game',
    provider: 'birdpaper',
    nameZh: '游戏壁纸',
    nameEn: 'Gaming',
    descZh: '热门主机与网游原画',
    descEn: 'Top video game wallpapers',
    badgeZh: '游戏壁纸',
    badgeEn: 'Gaming',
    type: 'api',
    preview: 'https://p17.qhimg.com/bdr/__100/t01cb1f7eb0c88b4963.jpg',
  },
  {
    id: 'birdpaper_fresh',
    provider: 'birdpaper',
    nameZh: '小清新',
    nameEn: 'Fresh',
    descZh: '护眼极简治愈系色调',
    descEn: 'Fresh & calming aesthetic',
    badgeZh: '小清新',
    badgeEn: 'Fresh',
    type: 'api',
    preview: 'https://p16.qhimg.com/bdr/__100/d/_open360/xqx0730/5.jpg',
  },
  {
    id: 'birdpaper_cool',
    provider: 'birdpaper',
    nameZh: '炫酷时尚',
    nameEn: 'Cool & Art',
    descZh: '质感设计与流光视效',
    descEn: 'Visual design & 3D art',
    badgeZh: '炫酷时尚',
    badgeEn: 'Cool & Art',
    type: 'api',
    preview: 'https://p17.qhimg.com/bdr/__100/d/_open360/cy0708/10.jpg',
  },
  {
    id: 'birdpaper_pets',
    provider: 'birdpaper',
    nameZh: '萌宠动物',
    nameEn: 'Animals',
    descZh: '治愈系可爱萌宠与生灵',
    descEn: 'Cute animals and pets',
    badgeZh: '萌宠动物',
    badgeEn: 'Animals',
    type: 'api',
    preview: 'https://p18.qhimg.com/bdr/__100/d/_open360/20140707daifabu/567.jpg',
  },
  {
    id: 'birdpaper_auto',
    provider: 'birdpaper',
    nameZh: '汽车天下',
    nameEn: 'Supercars',
    descZh: '超级跑车与工业美学',
    descEn: 'Sports cars & automotive',
    badgeZh: '汽车天下',
    badgeEn: 'Supercars',
    type: 'api',
    preview: 'https://p15.qhimg.com/bdr/__100/d/_open360/xx0821/25.jpg',
  },
  {
    id: 'birdpaper_movie',
    provider: 'birdpaper',
    nameZh: '影视剧照',
    nameEn: 'Cinema',
    descZh: '大片剧照与经典场景',
    descEn: 'Movie scenes and stills',
    badgeZh: '影视剧照',
    badgeEn: 'Cinema',
    type: 'api',
    preview: 'https://p15.qhimg.com/bdr/__100/t017036980c7f7efdc9.jpg',
  },
];

// Wallhaven 源（免 Key SFW 模式，建议海外网络或代理环境下使用）
export const WALLHAVEN_SOURCES: OnlineWallpaperSourceItem[] = [
  {
    id: 'wallhaven_toplist',
    provider: 'wallhaven',
    nameZh: '热门榜',
    nameEn: 'Toplist',
    descZh: 'Wallhaven 全站高赞横屏壁纸',
    descEn: 'Top-rated widescreen wallpapers',
    badgeZh: '热门榜',
    badgeEn: 'Toplist',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'wallhaven_general',
    provider: 'wallhaven',
    nameZh: '综合精选',
    nameEn: 'General',
    descZh: '高质量摄影、概念图与 CG',
    descEn: 'Curated photography & digital art',
    badgeZh: '综合精选',
    badgeEn: 'General',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'wallhaven_anime',
    provider: 'wallhaven',
    nameZh: '二次元',
    nameEn: 'Anime',
    descZh: '精选高清动漫与插画作品',
    descEn: 'High-res anime & artwork',
    badgeZh: '二次元',
    badgeEn: 'Anime',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'wallhaven_landscape',
    provider: 'wallhaven',
    nameZh: '自然风光',
    nameEn: 'Landscape',
    descZh: '超宽屏山川湖海与四季风景',
    descEn: 'Widescreen nature & landscapes',
    badgeZh: '自然风光',
    badgeEn: 'Landscape',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'wallhaven_minimal',
    provider: 'wallhaven',
    nameZh: '极简美学',
    nameEn: 'Minimalist',
    descZh: '克制耐看，绝配毛玻璃起始页',
    descEn: 'Clean minimalist aesthetic',
    badgeZh: '极简美学',
    badgeEn: 'Minimalist',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'wallhaven_cyberpunk',
    provider: 'wallhaven',
    nameZh: '赛博霓虹',
    nameEn: 'Cyberpunk',
    descZh: '未来都市、霓虹光影与暗调视觉',
    descEn: 'Neon lights & futuristic cities',
    badgeZh: '赛博霓虹',
    badgeEn: 'Cyberpunk',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'wallhaven_space',
    provider: 'wallhaven',
    nameZh: '深空宇宙',
    nameEn: 'Space',
    descZh: '璀璨星云、银河与航天视觉',
    descEn: 'Galaxies, nebulae & deep space',
    badgeZh: '深空宇宙',
    badgeEn: 'Space',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=1000&q=80',
  },
];

// 摄影精选源（Unsplash 精选实拍 + Picsum 动态横屏摄影）
export const UNSPLASH_SOURCES: OnlineWallpaperSourceItem[] = [
  {
    id: 'unsplash_random',
    provider: 'unsplash',
    nameZh: '动态实拍',
    nameEn: 'Random Photo',
    descZh: 'Picsum 实时拉取高分辨率横屏摄影',
    descEn: 'Live landscape photography via Picsum',
    badgeZh: '动态实拍',
    badgeEn: 'Random Photo',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'unsplash_nature',
    provider: 'unsplash',
    nameZh: '自然山海',
    nameEn: 'Nature',
    descZh: 'Unsplash 精选山川、森林与海洋',
    descEn: 'Mountains, forests & ocean',
    badgeZh: '自然山海',
    badgeEn: 'Nature',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'unsplash_minimal',
    provider: 'unsplash',
    nameZh: '极简暗调',
    nameEn: 'Minimal Dark',
    descZh: '柔和渐变与深色质感，适合毛玻璃主题',
    descEn: 'Dark tones & minimalist gradients',
    badgeZh: '极简暗调',
    badgeEn: 'Minimal Dark',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'unsplash_city',
    provider: 'unsplash',
    nameZh: '城市建筑',
    nameEn: 'City & Arch',
    descZh: '都会天际线、街道与建筑光影',
    descEn: 'Skylines & architectural views',
    badgeZh: '城市建筑',
    badgeEn: 'City & Arch',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'unsplash_curated',
    provider: 'unsplash',
    nameZh: '综合精选',
    nameEn: 'Curated',
    descZh: '全题材高质量实拍轮播',
    descEn: 'Best of all photography sets',
    badgeZh: '综合精选',
    badgeEn: 'Curated',
    type: 'api',
    preview: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1000&q=80',
  },
];

// 必应 / 360 壁纸源（含必应 4K 每日/历史库与 360 官方直连 API 分类）
export const YUMUS_SOURCES: OnlineWallpaperSourceItem[] = [
  {
    id: 'bing_uhd',
    provider: 'yumus',
    nameZh: '必应 4K 超清',
    nameEn: 'Bing 4K UHD',
    descZh: '微软每日官方 4K 超清',
    descEn: 'Bing daily 4K wallpaper',
    badgeZh: '必应 4K',
    badgeEn: 'Bing 4K',
    type: 'daily',
    preview: 'https://cn.bing.com/th?id=OHR.BeechEngland_ZH-CN1807343872_UHD.jpg&rf=LaDigue_UHD.jpg&w=1000&c=8&rs=1',
  },
  {
    id: 'bing_archive',
    provider: 'yumus',
    nameZh: '必应历史 4K',
    nameEn: 'Bing Archive 4K',
    descZh: '随机抽取 1700+ 张必应历年精选 4K 壁纸',
    descEn: '1,700+ historical Bing 4K wallpapers',
    badgeZh: '必应历史 4K',
    badgeEn: 'Bing Archive',
    type: 'api',
    preview: 'https://cn.bing.com/th?id=OHR.BeechEngland_ZH-CN1807343872_UHD.jpg&rf=LaDigue_UHD.jpg&w=1000&c=8&rs=1',
  },
  {
    id: 'bing_random',
    provider: 'yumus',
    nameZh: '必应每日精选',
    nameEn: 'Bing Daily PC',
    descZh: '微软经典壁纸精选轮播',
    descEn: 'Bing featured wallpapers',
    badgeZh: '精选',
    badgeEn: 'Featured',
    type: 'api',
    preview: 'https://cn.bing.com/th?id=OHR.BeechEngland_ZH-CN1807343872_UHD.jpg&rf=LaDigue_UHD.jpg&w=1000&c=8&rs=1',
  },
  {
    id: '360_4k',
    provider: 'yumus',
    nameZh: '360 4K 专区',
    nameEn: '360 4K Selection',
    descZh: '极致超清大屏壁纸',
    descEn: 'Ultra HD 4K wallpapers',
    badgeZh: '4K',
    badgeEn: '4K',
    type: 'api',
    preview: 'https://p15.qhimg.com/bdr/__100/t01df91b8a88983ca86.jpg',
  },
  {
    id: '360_landscape',
    provider: 'yumus',
    nameZh: '自然风光',
    nameEn: 'Nature & Scenery',
    descZh: '壮丽山川与自然风光',
    descEn: 'Mountains and landscape',
    badgeZh: '风光',
    badgeEn: 'Nature',
    type: 'api',
    preview: 'https://p6.qhimg.com/bdr/__100/t018ce9fad0ce711cdd.jpg',
  },
  {
    id: '360_anime',
    provider: 'yumus',
    nameZh: '唯美二次元',
    nameEn: 'Anime Art',
    descZh: '动漫同人与精美插画',
    descEn: 'Anime and illustrations',
    badgeZh: '动漫',
    badgeEn: 'Anime',
    type: 'api',
    preview: 'https://p18.qhimg.com/bdr/__100/d/_open360/20140317PCyushangxian/179.jpg',
  },
  {
    id: '360_cool',
    provider: 'yumus',
    nameZh: '炫酷视觉',
    nameEn: 'Cool & Dynamic',
    descZh: '质感设计与流光视效',
    descEn: 'Visual design & 3D art',
    badgeZh: '炫酷',
    badgeEn: 'Cool',
    type: 'api',
    preview: 'https://p17.qhimg.com/bdr/__100/d/_open360/cy0708/10.jpg',
  },
  {
    id: '360_game',
    provider: 'yumus',
    nameZh: '游戏精选',
    nameEn: 'Gaming World',
    descZh: '热门主机与电竞壁纸',
    descEn: 'Epic gaming wallpapers',
    badgeZh: '游戏',
    badgeEn: 'Game',
    type: 'api',
    preview: 'https://p17.qhimg.com/bdr/__100/t01cb1f7eb0c88b4963.jpg',
  },
  {
    id: '360_pets',
    provider: 'yumus',
    nameZh: '萌宠动物',
    nameEn: 'Cute Animals',
    descZh: '治愈系可爱生灵',
    descEn: 'Cute animals and pets',
    badgeZh: '萌宠',
    badgeEn: 'Animals',
    type: 'api',
    preview: 'https://p18.qhimg.com/bdr/__100/d/_open360/20140707daifabu/567.jpg',
  },
  {
    id: '360_movie',
    provider: 'yumus',
    nameZh: '影视剧照',
    nameEn: 'Cinema & Movie',
    descZh: '大片剧照与电影场景',
    descEn: 'Movie scenes and stills',
    badgeZh: '影视',
    badgeEn: 'Cinema',
    type: 'api',
    preview: 'https://p15.qhimg.com/bdr/__100/t017036980c7f7efdc9.jpg',
  },
  {
    id: '360_auto',
    provider: 'yumus',
    nameZh: '汽车机械',
    nameEn: 'Supercars & Auto',
    descZh: '超级跑车与工业机械',
    descEn: 'Sports cars & automotive',
    badgeZh: '汽车',
    badgeEn: 'Cars',
    type: 'api',
    preview: 'https://p15.qhimg.com/bdr/__100/d/_open360/xx0821/25.jpg',
  },
  {
    id: '360_fresh',
    provider: 'yumus',
    nameZh: '清新唯美',
    nameEn: 'Fresh & Aesthetic',
    descZh: '治愈极简小清新色彩',
    descEn: 'Fresh & warm aesthetic',
    badgeZh: '清新',
    badgeEn: 'Fresh',
    type: 'api',
    preview: 'https://p16.qhimg.com/bdr/__100/d/_open360/xqx0730/5.jpg',
  },
  {
    id: '360_text',
    provider: 'yumus',
    nameZh: '品味文字',
    nameEn: 'Typography',
    descZh: '排版灵感与极简语录',
    descEn: 'Typography and quotes',
    badgeZh: '文字',
    badgeEn: 'Text',
    type: 'api',
    preview: 'https://p16.qhimg.com/bdr/__100/t01aacb1f6046327740.jpg',
  },
];

// UPX8 壁纸源（对应 https://wp.upx8.com/#quickstart 的 10 大分类）
export const UPX8_SOURCES: OnlineWallpaperSourceItem[] = [
  {
    id: 'upx8_nature',
    provider: 'upx8',
    nameZh: '自然风光',
    nameEn: 'Nature',
    descZh: '广袤原野与壮丽风景',
    descEn: 'Beautiful natural landscapes',
    badgeZh: '风光',
    badgeEn: 'Nature',
    type: 'api',
    preview: 'https://cdn-hsyq-static.shanhutech.cn/bizhi/staticwp/202604/ad5e13374346ddece09e8a7a63848e6e--1018377470.jpg',
  },
  {
    id: 'upx8_anime',
    provider: 'upx8',
    nameZh: '动漫二次元',
    nameEn: 'Anime',
    descZh: '精选动漫插画二次元',
    descEn: 'Anime & manga illustrations',
    badgeZh: '动漫',
    badgeEn: 'Anime',
    type: 'api',
    preview: 'https://cdn-hsyq-static.shanhutech.cn/bizhi/staticwp/202511/ee90bd2cdb522b707f5f00a2fd279299--3224552551.jpg',
  },
  {
    id: 'upx8_game',
    provider: 'upx8',
    nameZh: '游戏世界',
    nameEn: 'Game',
    descZh: '高清热门游戏壁纸',
    descEn: 'Top video game wallpapers',
    badgeZh: '游戏',
    badgeEn: 'Game',
    type: 'api',
    preview: 'https://cdn-hsyq-static.shanhutech.cn/bizhi/staticwp/202602/0f9accc75326a16178a4562c4587b3af--2235169116.jpg',
  },
  {
    id: 'upx8_animal',
    provider: 'upx8',
    nameZh: '萌宠动物',
    nameEn: 'Animal',
    descZh: '灵动生灵与可爱萌宠',
    descEn: 'Cute wildlife & pets',
    badgeZh: '动物',
    badgeEn: 'Animal',
    type: 'api',
    preview: 'https://cdn-hsyq-static.shanhutech.cn/bizhi/staticwp/202401/948c977abf37ef2ee3331dcb402c18fd--583152779.jpg',
  },
  {
    id: 'upx8_city',
    provider: 'upx8',
    nameZh: '城市建筑',
    nameEn: 'City & Architecture',
    descZh: '现代摩登都会与天际线',
    descEn: 'City skylines & architecture',
    badgeZh: '城市',
    badgeEn: 'City',
    type: 'api',
    preview: 'https://cdn-hsyq-static.shanhutech.cn/bizhi/staticwp/202210/9fafd3ee9b12a24a3871c45797bdd11d--3064459498.jpg',
  },
  {
    id: 'upx8_abstract',
    provider: 'upx8',
    nameZh: '抽象艺术',
    nameEn: 'Abstract',
    descZh: '几何色块与视觉艺术',
    descEn: 'Abstract visuals & 3D renders',
    badgeZh: '抽象',
    badgeEn: 'Abstract',
    type: 'api',
    preview: 'https://cdn-hsyq-static-bak.shanhutech.cn/bizhi/staticwp/201211/t016043bf0927b9ca1c.jpg',
  },
  {
    id: 'upx8_space',
    provider: 'upx8',
    nameZh: '星空宇宙',
    nameEn: 'Space & Galaxy',
    descZh: '深空星云与银河夜空',
    descEn: 'Deep galaxy & nebula stars',
    badgeZh: '宇宙',
    badgeEn: 'Space',
    type: 'api',
    preview: 'https://cdn-hsyq-static-bak.shanhutech.cn/bizhi/staticwp/201903/3c6a2111dbc1c413ec7acf83dba1bfa0.jpg',
  },
  {
    id: 'upx8_car',
    provider: 'upx8',
    nameZh: '豪车超跑',
    nameEn: 'Supercars',
    descZh: '跑车机车与速度美学',
    descEn: 'Sports cars and speed',
    badgeZh: '汽车',
    badgeEn: 'Car',
    type: 'api',
    preview: 'https://cdn-hsyq-static.shanhutech.cn/bizhi/staticwp/202206/9083bdb9189200cfe23f837689c9ce4c--3876374305.jpg',
  },
  {
    id: 'upx8_girl',
    provider: 'upx8',
    nameZh: '唯美人像',
    nameEn: 'Portrait',
    descZh: '清纯人像与时尚写真',
    descEn: 'Portraits & photography',
    badgeZh: '人像',
    badgeEn: 'Portrait',
    type: 'api',
    preview: 'https://cdn-hsyq-static.shanhutech.cn/bizhi/staticwp/202106/b30fc828be42ec4b9106ec8e2e8fba68--3093898920.jpg',
  },
  {
    id: 'upx8_sport',
    provider: 'upx8',
    nameZh: '竞技运动',
    nameEn: 'Sports',
    descZh: '极限运动与赛场瞬间',
    descEn: 'Sports action & athletics',
    badgeZh: '运动',
    badgeEn: 'Sport',
    type: 'api',
    preview: 'https://cdn-hsyq-static-bak.shanhutech.cn/bizhi/staticwp/201406/70cf2d5921ba1e75ffd262cb76ef73558.jpg',
  },
];

// 合并所有在线壁纸源（小鸟壁纸直连为默认首选源）
export const ONLINE_WALLPAPER_SOURCES: OnlineWallpaperSourceItem[] = [
  ...BIRDPAPER_SOURCES,
  ...WALLHAVEN_SOURCES,
  ...UNSPLASH_SOURCES,
  ...YUMUS_SOURCES,
  ...UPX8_SOURCES,
];

// 小鸟壁纸分类 ID 映射
const BIRDPAPER_CID_MAP: Record<string, number> = {
  birdpaper_4k: 36,
  birdpaper_landscape: 9,
  birdpaper_anime: 26,
  birdpaper_game: 5,
  birdpaper_fresh: 15,
  birdpaper_cool: 10,
  birdpaper_pets: 14,
  birdpaper_auto: 12,
  birdpaper_movie: 7,
};

// Wallhaven 分类查询参数映射
const WALLHAVEN_QUERY_MAP: Record<string, Record<string, string>> = {
  wallhaven_toplist: { categories: '111', sorting: 'toplist', topRange: '1M' },
  wallhaven_general: { categories: '100', sorting: 'toplist', topRange: '6M' },
  wallhaven_anime: { categories: '010', sorting: 'toplist', topRange: '1M' },
  wallhaven_landscape: { categories: '100', sorting: 'toplist', topRange: '1y', q: 'landscape nature' },
  wallhaven_minimal: { categories: '111', sorting: 'toplist', topRange: '1y', q: 'minimalist' },
  wallhaven_cyberpunk: { categories: '111', sorting: 'toplist', topRange: '1y', q: 'cyberpunk neon' },
  wallhaven_space: { categories: '100', sorting: 'toplist', topRange: '1y', q: 'space galaxy nebula' },
};

// Unsplash 精选高分辨率摄影池（全部经实测 HTTP 200）
const UNSPLASH_NATURE_IDS = [
  'photo-1506744038136-46273834b3fb',
  'photo-1470071459604-3b5ec3a7fe05',
  'photo-1441974231531-c6227db76b6e',
  'photo-1469474968028-56623f02e42e',
  'photo-1501785888041-af3ef285b470',
  'photo-1472214103451-9374bd1c798e',
  'photo-1433086966358-54859d0ed716',
  'photo-1507525428034-b723cf961d3e',
];

const UNSPLASH_MINIMAL_IDS = [
  'photo-1519681393784-d120267933ba',
  'photo-1509198397868-475647b2a1e5',
  'photo-1534796636912-3b95b3ab5986',
  'photo-1518837695005-2083093ee35b',
  'photo-1557683316-973673baf926',
  'photo-1579546929518-9e396f3cc809',
  'photo-1464822759023-fed622ff2c3b',
  'photo-1475924156734-496f6cac6ec1',
];

const UNSPLASH_CITY_IDS = [
  'photo-1477959858617-67f85cf4f1df',
  'photo-1519501025264-65ba15a82390',
  'photo-1480714378408-67cf0d13bc1b',
  'photo-1514565131-fce0801e5785',
  'photo-1449824913935-59a10b8d2000',
  'photo-1513635269975-59663e0ac1ad',
  'photo-1502602898657-3e91760cbb34',
  'photo-1493976040374-85c8e12f0c0e',
];

const BING_ARCHIVE_INDEX_URL =
  'https://cdn.jsdelivr.net/gh/zkeq/Bing-Wallpaper-Action@main/data/zh-CN_all.json';

// 必应历史壁纸索引内存缓存，避免重复下载约 1.5MB 的归档 JSON
let bingArchiveCache: string[] | null = null;

// 360 官方 API 分类 ID 映射
const THREE_SIXTY_CID_MAP: Record<string, number> = {
  '360_4k': 36,
  '360_landscape': 9,
  '360_anime': 26,
  '360_cool': 10,
  '360_game': 5,
  '360_pets': 14,
  '360_movie': 7,
  '360_auto': 12,
  '360_fresh': 15,
  '360_text': 35,
};

// UPX8 分类 Key 映射
const UPX8_CATEGORY_MAP: Record<string, string> = {
  upx8_nature: 'nature',
  upx8_anime: 'anime',
  upx8_game: 'game',
  upx8_animal: 'animal',
  upx8_city: 'city',
  upx8_abstract: 'abstract',
  upx8_space: 'space',
  upx8_car: 'car',
  upx8_girl: 'girl',
  upx8_sport: 'sport',
};

// UPX8 不可用时优先映射到同图库的小鸟壁纸直连分类（保持画风完全一致）
const UPX8_TO_BIRDPAPER_FALLBACK: Record<string, string> = {
  upx8_nature: 'birdpaper_landscape',
  upx8_anime: 'birdpaper_anime',
  upx8_game: 'birdpaper_game',
  upx8_animal: 'birdpaper_pets',
  upx8_city: 'birdpaper_4k',
  upx8_abstract: 'birdpaper_cool',
  upx8_space: 'birdpaper_4k',
  upx8_car: 'birdpaper_auto',
  upx8_girl: 'birdpaper_fresh',
  upx8_sport: 'birdpaper_cool',
};

// 小鸟壁纸不可用时按分类映射到最接近的 360 分类
const BIRDPAPER_TO_360_FALLBACK: Record<string, string> = {
  birdpaper_4k: '360_4k',
  birdpaper_newest: '360_4k',
  birdpaper_landscape: '360_landscape',
  birdpaper_anime: '360_anime',
  birdpaper_game: '360_game',
  birdpaper_fresh: '360_fresh',
  birdpaper_cool: '360_cool',
  birdpaper_pets: '360_pets',
  birdpaper_auto: '360_auto',
  birdpaper_movie: '360_movie',
};

// Wallhaven 不可用时按题材映射到小鸟壁纸直连分类
const WALLHAVEN_TO_BIRDPAPER_FALLBACK: Record<string, string> = {
  wallhaven_toplist: 'birdpaper_4k',
  wallhaven_general: 'birdpaper_4k',
  wallhaven_anime: 'birdpaper_anime',
  wallhaven_landscape: 'birdpaper_landscape',
  wallhaven_minimal: 'birdpaper_fresh',
  wallhaven_cyberpunk: 'birdpaper_cool',
  wallhaven_space: 'birdpaper_4k',
};

export interface OnlineWallpaperResult {
  url: string;
  title: string;
  fallback?: boolean;
  actualSourceId?: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeHttpUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://')) {
    return `https://${trimmed.slice('http://'.length)}`;
  }
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  return '';
}

/**
 * 带超时控制的 JSON 请求，防止接口挂起拖慢或卡死壁纸切换
 */
async function fetchJsonWithTimeout<T = any>(url: string, timeoutMs = 6000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP error ${res.status} for ${url}`);
    const text = await res.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error(`Invalid JSON response from ${url}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 预加载校验图片是否真正可用，避免返回失效链接导致黑屏
 */
export function preloadImage(url: string, timeoutMs = 8000): Promise<boolean> {
  if (!url) return Promise.resolve(false);
  if (url.startsWith('/')) return Promise.resolve(true);
  if (typeof Image === 'undefined') return Promise.resolve(true);

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };

    const timer = setTimeout(() => finish(false), timeoutMs);
    img.onload = () => finish(img.naturalWidth > 0);
    img.onerror = () => finish(false);
    img.src = url;
  });
}

/**
 * 从微软必应官方接口批量拉取候选壁纸
 */
async function fetchBingCandidates(isUhd = true): Promise<string[]> {
  const api = 'https://cn.bing.com/HPImageArchive.aspx?format=js&idx=0&n=8&mkt=zh-CN';
  const data = await fetchJsonWithTimeout<{ images?: Array<{ urlbase?: string }> }>(api, 6000);
  const images = Array.isArray(data?.images) ? data.images : [];
  const urls = images
    .map((item) => item?.urlbase)
    .filter((urlbase): urlbase is string => typeof urlbase === 'string' && urlbase.length > 0)
    .map((urlbase) => {
      const baseId = urlbase.replace('/th?id=', '');
      if (isUhd) {
        return `https://cn.bing.com/th?id=${baseId}_UHD.jpg&rf=LaDigue_UHD.jpg&w=3840&h=2160&c=8&rs=1&o=3&r=0`;
      }
      return `https://cn.bing.com/th?id=${baseId}_1920x1080.jpg&rf=LaDigue_UHD.jpg&w=1920&h=1080&c=8&rs=1&o=3&r=0`;
    });

  return shuffleArray(Array.from(new Set(urls)));
}

/**
 * 直接从 360 官方接口拉取候选 JSON 列表，绕过 301 重定向与跨域限制
 */
async function fetch360Candidates(sourceId: string): Promise<string[]> {
  const cid = THREE_SIXTY_CID_MAP[sourceId] || 36;
  const maxStart = cid === 36 ? 1200 : cid === 35 ? 400 : 3000;
  const start = Math.floor(Math.random() * maxStart);
  const count = 15;

  const request = (offset: number) => {
    const api = `http://wallpaper.apc.360.cn/index.php?c=WallPaper&a=getAppsByCategory&cid=${cid}&start=${offset}&count=${count}&from=360chrome`;
    return fetchJsonWithTimeout<{ data?: Array<{ url_mid?: string; url?: string }> }>(api, 6000);
  };

  let data = await request(start);
  let list = Array.isArray(data?.data) ? data.data : [];
  if (!list.length && start > 0) {
    data = await request(0);
    list = Array.isArray(data?.data) ? data.data : [];
  }
  if (!list.length) throw new Error('No 360 images found');

  const urls = list
    .map((item) => normalizeHttpUrl(item?.url_mid || item?.url || ''))
    .filter(Boolean)
    .map((u) => u.replace('/bdr/__85/', '/bdr/__100/').replace('/bdr/__70/', '/bdr/__100/'));

  return shuffleArray(Array.from(new Set(urls)));
}

/**
 * 从 UPX8 接口单次批量拉取最多 5 张候选壁纸 (format=json)
 */
async function fetchUpx8Candidates(sourceId: string): Promise<string[]> {
  const category = UPX8_CATEGORY_MAP[sourceId] || 'nature';
  const api = `https://wp.upx8.com/api.php?format=json&category=${category}&count=5`;
  const json = await fetchJsonWithTimeout<{
    code?: number;
    data?: { url?: string } | Array<{ url?: string }>;
  }>(api, 5000);

  if (json && json.code !== undefined && json.code !== 200) {
    throw new Error(`UPX8 API returned code ${json.code}`);
  }

  const rawItems = Array.isArray(json?.data)
    ? json.data
    : json?.data && typeof json.data === 'object'
      ? [json.data]
      : [];

  const urls = rawItems
    .map((item) => normalizeHttpUrl(item?.url))
    .filter(Boolean);

  return shuffleArray(Array.from(new Set(urls)));
}

/**
 * 从小鸟壁纸官方直连接口批量拉取候选壁纸（UPX8 同源图库）
 */
async function fetchBirdpaperCandidates(sourceId: string): Promise<string[]> {
  const isNewest = sourceId === 'birdpaper_newest';
  const cid = BIRDPAPER_CID_MAP[sourceId] || 36;
  const maxPage = isNewest ? 8 : 30;
  const page = Math.floor(Math.random() * maxPage) + 1;

  const request = (pageno: number) => {
    const api = isNewest
      ? `http://wp.birdpaper.com.cn/intf/newestList?pageno=${pageno}&count=20`
      : `http://wp.birdpaper.com.cn/intf/GetListByCategory?cids=${cid}&pageno=${pageno}&count=20`;
    return fetchJsonWithTimeout<{
      errno?: number;
      data?: { list?: Array<{ url?: string }> };
    }>(api, 6000);
  };

  let json = await request(page);
  let list = json?.errno === 0 && Array.isArray(json?.data?.list) ? json.data.list : [];
  if (!list.length && page > 1) {
    json = await request(1);
    list = json?.errno === 0 && Array.isArray(json?.data?.list) ? json.data.list : [];
  }
  if (!list.length) throw new Error(`No Birdpaper images found for ${sourceId}`);

  const urls = list.map((item) => normalizeHttpUrl(item?.url)).filter(Boolean);
  return shuffleArray(Array.from(new Set(urls)));
}

/**
 * 从 Wallhaven 官方 API 批量拉取候选壁纸（免 Key SFW 横屏模式）
 */
async function fetchWallhavenCandidates(sourceId: string): Promise<string[]> {
  const baseParams = WALLHAVEN_QUERY_MAP[sourceId] || WALLHAVEN_QUERY_MAP.wallhaven_toplist;
  const page = Math.floor(Math.random() * 3) + 1;
  const params = new URLSearchParams({
    ...baseParams,
    purity: '100',
    atleast: '1920x1080',
    ratios: '16x9,16x10,21x9',
    page: String(page),
  });

  const api = `https://wallhaven.cc/api/v1/search?${params.toString()}`;
  const json = await fetchJsonWithTimeout<{ data?: Array<{ path?: string }> }>(api, 5500);
  const list = Array.isArray(json?.data) ? json.data : [];
  if (!list.length) throw new Error(`No Wallhaven images found for ${sourceId}`);

  const urls = list.map((item) => normalizeHttpUrl(item?.path)).filter(Boolean);
  return shuffleArray(Array.from(new Set(urls)));
}

/**
 * 从必应历史 4K 归档库（1700+ 张）随机抽取候选壁纸，归档索引做内存缓存
 */
async function fetchBingArchiveCandidates(): Promise<string[]> {
  if (!bingArchiveCache || !bingArchiveCache.length) {
    const json = await fetchJsonWithTimeout<{
      data?: Array<{ urlbase?: string }>;
    }>(BING_ARCHIVE_INDEX_URL, 8000);
    const items = Array.isArray(json?.data) ? json.data : [];
    const baseIds = items
      .map((item) => item?.urlbase)
      .filter((u): u is string => typeof u === 'string' && u.length > 0)
      .map((u) => u.replace('/th?id=', ''));
    if (!baseIds.length) throw new Error('Empty Bing archive index');
    bingArchiveCache = Array.from(new Set(baseIds));
  }

  const picked = shuffleArray(bingArchiveCache).slice(0, 12);
  return picked.map(
    (baseId) =>
      `https://cn.bing.com/th?id=${baseId}_UHD.jpg&rf=LaDigue_UHD.jpg&w=3840&h=2160&c=8&rs=1&o=3&r=0`
  );
}

/**
 * 从摄影精选源（Picsum 动态 API / Unsplash 精选池）拉取候选壁纸
 */
async function fetchUnsplashCandidates(sourceId: string): Promise<string[]> {
  if (sourceId === 'unsplash_random') {
    const page = Math.floor(Math.random() * 30) + 1;
    const api = `https://picsum.photos/v2/list?page=${page}&limit=30`;
    const list = await fetchJsonWithTimeout<Array<{ id?: string; width?: number; height?: number }>>(
      api,
      6000
    );
    const landscapeIds = (Array.isArray(list) ? list : [])
      .filter(
        (item) =>
          item?.id !== undefined &&
          typeof item.width === 'number' &&
          typeof item.height === 'number' &&
          item.width > item.height
      )
      .map((item) => `https://picsum.photos/id/${item.id}/2560/1440`);

    if (!landscapeIds.length) throw new Error('No landscape Picsum photos found');
    return shuffleArray(Array.from(new Set(landscapeIds)));
  }

  let pool: string[];
  if (sourceId === 'unsplash_nature') {
    pool = UNSPLASH_NATURE_IDS;
  } else if (sourceId === 'unsplash_minimal') {
    pool = UNSPLASH_MINIMAL_IDS;
  } else if (sourceId === 'unsplash_city') {
    pool = UNSPLASH_CITY_IDS;
  } else {
    pool = [...UNSPLASH_NATURE_IDS, ...UNSPLASH_MINIMAL_IDS, ...UNSPLASH_CITY_IDS];
  }

  return shuffleArray(
    pool.map((id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=2560&q=85`)
  );
}

async function fetchCandidatesForSource(sourceId: string): Promise<string[]> {
  if (sourceId.startsWith('birdpaper_')) {
    return fetchBirdpaperCandidates(sourceId);
  }
  if (sourceId.startsWith('wallhaven_')) {
    return fetchWallhavenCandidates(sourceId);
  }
  if (sourceId.startsWith('unsplash_')) {
    return fetchUnsplashCandidates(sourceId);
  }
  if (sourceId === 'bing_archive') {
    return fetchBingArchiveCandidates();
  }
  if (sourceId.startsWith('upx8_')) {
    return fetchUpx8Candidates(sourceId);
  }
  if (sourceId === 'bing_uhd') {
    return fetchBingCandidates(true);
  }
  if (sourceId === 'bing_random') {
    return fetchBingCandidates(false);
  }
  if (sourceId.startsWith('360_')) {
    return fetch360Candidates(sourceId);
  }
  return [];
}

/**
 * 从候选列表中剔除屏蔽/重复项，并逐一验证真实可加载性（最多尝试 3 张）
 */
async function pickLoadableCandidate(
  candidates: string[],
  excludeUrl?: string,
  maxChecks = 3
): Promise<string | null> {
  const unblocked = candidates.filter((u) => u && !isWallpaperBlocked(u));
  if (!unblocked.length) return null;

  const preferred = excludeUrl ? unblocked.filter((u) => u !== excludeUrl) : unblocked;
  const ordered = preferred.length ? preferred : unblocked;

  const toTest = ordered.slice(0, maxChecks);
  for (const url of toTest) {
    const ok = await preloadImage(url, 7000);
    if (ok) {
      return url;
    }
    console.warn('[Wallpaper] Candidate image failed to load:', url);
  }
  return null;
}

function buildFallbackSources(sourceId: string): string[] {
  if (sourceId.startsWith('upx8_')) {
    const mappedBirdpaper = UPX8_TO_BIRDPAPER_FALLBACK[sourceId] || 'birdpaper_4k';
    return [mappedBirdpaper, 'bing_uhd'];
  }
  if (sourceId.startsWith('birdpaper_')) {
    const mapped360 = BIRDPAPER_TO_360_FALLBACK[sourceId] || '360_4k';
    return [mapped360, 'bing_uhd'];
  }
  if (sourceId.startsWith('wallhaven_')) {
    const mappedBirdpaper = WALLHAVEN_TO_BIRDPAPER_FALLBACK[sourceId] || 'birdpaper_4k';
    return [mappedBirdpaper, 'bing_uhd'];
  }
  if (sourceId.startsWith('unsplash_')) {
    return ['bing_archive', 'bing_uhd'];
  }
  if (sourceId === 'bing_archive') {
    return ['bing_uhd', 'birdpaper_4k'];
  }
  if (sourceId.startsWith('360_')) {
    return ['birdpaper_4k', 'bing_uhd'];
  }
  if (sourceId.startsWith('bing_')) {
    return ['birdpaper_4k'];
  }
  return ['birdpaper_4k', 'bing_uhd'];
}

/**
 * 获取指定壁纸源的高清图片（带超时、可达性校验与多级自动降级）
 */
export async function fetchFromOnlineSource(
  sourceId: string,
  excludeUrl?: string
): Promise<OnlineWallpaperResult> {
  const requestedMeta = ONLINE_WALLPAPER_SOURCES.find((s) => s.id === sourceId);

  // Tier 1: 优先尝试用户请求的源
  try {
    const candidates = await fetchCandidatesForSource(sourceId);
    const picked = await pickLoadableCandidate(candidates, excludeUrl, 3);
    if (picked) {
      return {
        url: picked,
        title: requestedMeta?.nameZh || '高清壁纸',
        fallback: false,
        actualSourceId: sourceId,
      };
    }
  } catch (err) {
    console.warn(`[Wallpaper] Primary source "${sourceId}" failed:`, err);
  }

  // Tier 2: 跨源自动降级（例如 UPX8 -> 对应 360 分类 -> Bing 4K）
  for (const fallbackSourceId of buildFallbackSources(sourceId)) {
    try {
      const candidates = await fetchCandidatesForSource(fallbackSourceId);
      const picked = await pickLoadableCandidate(candidates, excludeUrl, 3);
      if (picked) {
        const meta = ONLINE_WALLPAPER_SOURCES.find((s) => s.id === fallbackSourceId);
        console.info(`[Wallpaper] Fallback succeeded via "${fallbackSourceId}" for "${sourceId}"`);
        return {
          url: picked,
          title: meta?.nameZh || requestedMeta?.nameZh || '高清壁纸',
          fallback: true,
          actualSourceId: fallbackSourceId,
        };
      }
    } catch (err) {
      console.warn(`[Wallpaper] Fallback source "${fallbackSourceId}" failed:`, err);
    }
  }

  // Tier 3: 随机内置在线备用池
  const poolPicked = await pickLoadableCandidate(shuffleArray(RANDOM_WALLPAPER_POOL), excludeUrl, 3);
  if (poolPicked) {
    return {
      url: poolPicked,
      title: requestedMeta?.nameZh || '精选壁纸',
      fallback: true,
    };
  }

  // Tier 4: 完全离线兜底，使用内置本地壁纸
  return {
    url: DEFAULT_LOCAL_WALLPAPER,
    title: '默认本地壁纸',
    fallback: true,
  };
}

/**
 * 兼容旧组件的调用签名
 */
export async function fetchWallpaperFromSource(sourceId: string, excludeUrl?: string): Promise<string> {
  const res = await fetchFromOnlineSource(sourceId, excludeUrl);
  return res.url;
}
