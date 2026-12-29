import React, { useState, useEffect } from 'react';
import {
  IconBook,
  IconHistory,
  IconReload,
  IconSettings,
} from '@tabler/icons-react';
import { ConfigProvider, Tooltip, message } from 'antd';
import { AppSettings, SiteShortcut, SearchEngineId, CountdownItem, HomeContentMode } from './types';
import { 
  loadSettings, 
  saveSettings, 
  loadShortcuts, 
  saveShortcuts, 
  loadSearchHistory, 
  saveSearchHistory,
  loadCountdownsFromStorage,
  saveCountdownsToStorage,
  isStorageHydrationDegraded,
  markStorageHydrated,
  isAuthoritativeStorageReadable,
  deprecatedHomeContentMirror,
  SETTINGS_KEY,
  SHORTCUTS_KEY,
  SEARCH_HISTORY_KEY
} from './utils/storage';
import { getDefaultCountdowns } from './utils/countdown';
import { getAntdTheme } from './theme';
import { syncViewportHeightClasses } from './utils/viewport';
import { SEARCH_ENGINES, RANDOM_WALLPAPER_POOL } from './constants';
import { fetchFromOnlineSource, ONLINE_WALLPAPER_SOURCES } from './utils/wallpaperSources';
import { 
  checkLatestVersion, 
  AUTO_CHECK_UPDATE_INTERVAL, 
  LAST_AUTO_CHECK_KEY,
  getCachedReleaseInfo,
  isUpdateDismissed,
  dismissUpdate,
  ReleaseInfo
} from './utils/versionCheck';
import { Wallpaper } from './components/Wallpaper';
import { Clock } from './components/Clock';
import { SearchBox } from './components/SearchBox';
import { Shortcuts } from './components/Shortcuts';
import { HomeStageBar } from './components/HomeStageBar';
import { useHomeStageWidth } from './utils/homeStage';
import { TopBookmarkBar } from './components/TopBookmarkBar';
import { Weather } from './components/Weather';
import { SettingsModal } from './components/SettingsModal';
import { BrowserHistoryDrawer } from './components/BrowserHistoryDrawer';
import { UtilityDrawer } from './components/UtilityDrawer';
import { RecentCards } from './components/RecentCards';
import { UpdateNotification } from './components/UpdateNotification';
import { BrowserHistoryItem } from './types';
import {
  loadWebDavConfig,
  runSync,
  scheduleAutoUpload,
  touchLocalData,
} from './utils/webdavSync';

// 防抖设置持久化：避免滑块滑动高频触发 chrome.storage 写入与跨标签页广播风暴
let saveSettingsTimer: ReturnType<typeof setTimeout> | null = null;
const debouncedSaveSettings = (s: AppSettings) => {
  if (saveSettingsTimer) clearTimeout(saveSettingsTimer);
  saveSettingsTimer = setTimeout(() => {
    saveSettings(s);
    // 记住本地确实改过（同步用它判定「谁更新」），再调度远端上传
    touchLocalData();
    scheduleAutoUpload();
  }, 150);
};

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [shortcuts, setShortcuts] = useState<SiteShortcut[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [countdowns, setCountdowns] = useState<CountdownItem[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [refreshingWallpaper, setRefreshingWallpaper] = useState(false);
  const refreshWallpaperRef = React.useRef<(silent?: boolean) => Promise<void>>(async () => {});
  const [initialized, setInitialized] = useState(false);
  // 递增即触发一次全量重新水合（用于存储降级后的自愈与跨标签页恢复）
  const [rehydrateTick, setRehydrateTick] = useState(0);
  const [settingsInitialTab, setSettingsInitialTab] = useState<string>('wallpaper');
  const [availableUpdate, setAvailableUpdate] = useState<ReleaseInfo | null>(() => {
    const cached = getCachedReleaseInfo();
    return cached?.hasUpdate ? cached : null;
  });
  const [isUpdateBannerDismissed, setIsUpdateBannerDismissed] = useState<boolean>(() => {
    const cached = getCachedReleaseInfo();
    return cached?.version ? isUpdateDismissed(cached.version) : false;
  });

  const handleDismissUpdate = () => {
    if (availableUpdate?.version) {
      dismissUpdate(availableUpdate.version);
    }
    setIsUpdateBannerDismissed(true);
  };

  /**
   * WebDAV 从远端拉取数据后，重新把本地数据读回内存。
   * 远端写入的是同一套存储键，因此只需重读，不必手工合并。
   */
  const handleSyncApplied = () => {
    void (async () => {
      const [s2, sc2, cd2] = await Promise.all([
        loadSettings(),
        loadShortcuts(),
        loadCountdownsFromStorage<CountdownItem>(),
      ]);
      setSettings(s2);
      setShortcuts(sc2);
      if (cd2 !== null) setCountdowns(cd2);
    })();
  };

  const handleOpenUpdateDetails = () => {
    setSettingsInitialTab('about');
    setSettingsOpen(true);
  };

  // Initialize data
  useEffect(() => {
    async function initData() {
      const [s, sc, sh, cd] = await Promise.all([
        loadSettings(),
        loadShortcuts(),
        loadSearchHistory(),
        loadCountdownsFromStorage<CountdownItem>(),
      ]);
      setSettings(s);
      setShortcuts(sc);
      setSearchHistory(sh);
      setCountdowns(cd !== null ? cd : getDefaultCountdowns(s.language));
      setInitialized(true);
    }
    initData();
  }, []);

  /**
   * 启动时拉取远端数据（WebDAV 自动同步）。
   *
   * 只在「远端比本地新」时才应用，避免刚打开页面就把本地改动冲掉。
   * 拉取期间不阻塞首屏渲染：先渲染本地数据，远端更新到位后再整体替换，
   * 这样即使同步慢或失败，用户看到的也始终是可用的界面。
   */
  useEffect(() => {
    if (!initialized) return;
    let cancelled = false;

    const pullOnStartup = async () => {
      try {
        const cfg = await loadWebDavConfig();
        // 未启用、未配置，或存储处于降级状态时不要参与，避免污染真实数据
        if (!cfg.enabled || !cfg.url.trim()) return;
        if (cancelled) return;
        if (isStorageHydrationDegraded()) return;

        const res = await runSync({ direction: 'auto' });
        if (cancelled || !res.ok) return;
        if (res.action !== 'downloaded') return;

        // 远端数据已写入本地存储，重新读回内存
        const [s2, sc2, sh2, cd2] = await Promise.all([
          loadSettings(),
          loadShortcuts(),
          loadSearchHistory(),
          loadCountdownsFromStorage<CountdownItem>(),
        ]);
        if (cancelled) return;
        setSettings(s2);
        setShortcuts(sc2);
        setSearchHistory(sh2);
        if (cd2 !== null) setCountdowns(cd2);
        console.info('[WebDAV] 已应用远端数据。');
      } catch (err) {
        // 同步失败不能影响主页可用性，仅记录
        console.warn('[WebDAV] 启动同步失败:', err);
      }
    };

    void pullOnStartup();
    return () => {
      cancelled = true;
    };
  }, [initialized]);

  /**
   * 存储降级自愈。
   *
   * 扩展重新加载 / 升级的瞬间 chrome.storage 可能短暂不可读。此时首屏只能用默认值，
   * 且 storage 层会暂停一切写回以免覆盖用户数据。这里做后台重试：一旦权威介质恢复
   * 可读，就用真实数据替换内存中的默认值，并解除写回封锁。
   */
  useEffect(() => {
    if (!initialized || !isStorageHydrationDegraded()) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;

    const rehydrate = async () => {
      if (cancelled) return;
      attempt += 1;
      try {
        // 先确认权威介质确实恢复可读，再断言「读取成功」——
        // 降级标记是单调累积的，不能只凭 loadX 未抛错就认为已经恢复。
        const readable = await isAuthoritativeStorageReadable();
        if (cancelled) return;

        if (readable) {
          markStorageHydrated();
          const [s, sc, sh, cd] = await Promise.all([
            loadSettings(),
            loadShortcuts(),
            loadSearchHistory(),
            loadCountdownsFromStorage<CountdownItem>(),
          ]);
          if (cancelled) return;
          // 用真实数据替换首屏的默认值
          setSettings(s);
          setShortcuts(sc);
          setSearchHistory(sh);
          if (cd !== null) setCountdowns(cd);
          console.info('[Storage] 已从存储成功重新水合用户数据。');
          return;
        }
      } catch {
        // 继续退避重试
      }

      if (cancelled) return;
      if (attempt < 8) {
        // 指数退避，最长约 60 秒，覆盖扩展升级/重载后的恢复窗口
        timer = setTimeout(rehydrate, Math.min(1000 * 2 ** (attempt - 1), 30000));
      }
    };

    timer = setTimeout(rehydrate, 800);

    return () => {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
    };
  }, [initialized, rehydrateTick]);

  const handleUpdateCountdowns = (newCountdowns: CountdownItem[]) => {
    setCountdowns(newCountdowns);
    void saveCountdownsToStorage(newCountdowns).then(() => {
      touchLocalData();
      scheduleAutoUpload();
    });
  };

  // 全局界面缩放响应（根据设置中的 uiScale 动态调整，默认 100% 保持原生精致尺寸）
  // 关键：zoom 挂在 <html> 上时，vw/vh 与 CSS 媒体查询仍按「未缩放的物理视口」求值，
  // 因此必须同步暴露 --ui-scale（供根节点定尺与 --viewport-* 计算），
  // 并由 JS 依据真实布局视口高度打分级 class，否则高缩放下矮屏收缩规则不触发、
  // 内容溢出后被 overflow:hidden 裁掉且无法滚动到。
  useEffect(() => {
    const scale = settings?.uiScale ?? 100;
    const normalized = scale >= 80 && scale <= 140 ? scale : 100;
    const root = document.documentElement;
    root.style.setProperty('--ui-scale', String(normalized / 100));
    // 仅在非 100% 时写 zoom，避免留下内联样式干扰后续精确测量
    root.style.zoom = normalized === 100 ? '' : `${normalized}%`;
    syncViewportHeightClasses();
  }, [settings?.uiScale, initialized]);

  // 视口尺寸变化时同步刷新高度分级（窗口拖拽、系统缩放变更等）
  useEffect(() => {
    const handleResize = () => syncViewportHeightClasses();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 监听多标签页同步：当用户在其他标签页修改设置、快捷方式或搜索历史时实时同步，避免多标签页陈旧数据互相覆盖
  useEffect(() => {
    if (!initialized) return;

    const handleStorageChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      if (areaName !== 'local') return;

      // 能收到其它标签页的写入事件，说明权威存储此刻是可用的。
      // 但本次事件只携带了「被改动的那几个 key」，其余 key 在本标签页内存里
      // 仍是降级启动时的默认值。此时绝不能直接解除写回封锁 —— 否则用户的下一次
      // 操作会把默认值当作真实数据写回去。正确做法是请求一次全量重新水合。
      const hasUsableChange =
        !!changes[SETTINGS_KEY]?.newValue ||
        !!changes[SHORTCUTS_KEY]?.newValue ||
        !!changes[SEARCH_HISTORY_KEY]?.newValue ||
        !!changes['crab_utility_countdowns_v1']?.newValue;
      if (hasUsableChange && isStorageHydrationDegraded()) {
        setRehydrateTick((t) => t + 1);
      }

      if (changes[SETTINGS_KEY]?.newValue) {
        const nextVal = changes[SETTINGS_KEY].newValue as AppSettings;
        setSettings((prev) => {
          if (!prev) return nextVal;
          if (JSON.stringify(prev) === JSON.stringify(nextVal)) return prev;
          return nextVal;
        });
      }
      if (changes[SHORTCUTS_KEY]?.newValue) {
        const nextShortcuts = changes[SHORTCUTS_KEY].newValue as SiteShortcut[];
        setShortcuts((prev) => {
          if (JSON.stringify(prev) === JSON.stringify(nextShortcuts)) return prev;
          return nextShortcuts;
        });
      }
      if (changes[SEARCH_HISTORY_KEY]?.newValue) {
        const nextHistory = changes[SEARCH_HISTORY_KEY].newValue as string[];
        setSearchHistory((prev) => {
          if (JSON.stringify(prev) === JSON.stringify(nextHistory)) return prev;
          return nextHistory;
        });
      }
      if (changes['crab_utility_countdowns_v1']?.newValue) {
        const nextCds = changes['crab_utility_countdowns_v1'].newValue as CountdownItem[];
        setCountdowns((prev) => {
          if (JSON.stringify(prev) === JSON.stringify(nextCds)) return prev;
          return nextCds;
        });
      }
    };

    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      chrome.storage.onChanged.addListener(handleStorageChange);
      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      };
    }
  }, [initialized]);

  // 壁纸定时自动轮换调度 (每次打开新标签页 / 每小时 / 每天)
  useEffect(() => {
    if (!initialized || !settings || settings.wallpaper.type !== 'online') return;
    const mode = settings.wallpaper.autoRefresh || 'off';
    if (mode === 'off') return;

    const checkAndTrigger = () => {
      const lastRefreshStr = localStorage.getItem('crab_home_wallpaper_last_refresh');
      const now = Date.now();

      if (mode === 'every-open') {
        // 打开新标签页时更换（本次会话仅执行一次）
        if (!sessionStorage.getItem('crab_home_tab_refreshed_wallpaper')) {
          sessionStorage.setItem('crab_home_tab_refreshed_wallpaper', 'true');
          void refreshWallpaperRef.current(true);
        }
        return;
      }

      if (!lastRefreshStr) {
        // 初次无记录时标记当前时间
        localStorage.setItem('crab_home_wallpaper_last_refresh', String(now));
        return;
      }

      const last = parseInt(lastRefreshStr, 10);
      const diff = now - last;

      if (mode === '1h' && diff >= 60 * 60 * 1000) {
        void refreshWallpaperRef.current(true);
      } else if (mode === '1d' && diff >= 24 * 60 * 60 * 1000) {
        void refreshWallpaperRef.current(true);
      }
    };

    // 挂载时立即检测
    checkAndTrigger();

    // 运行定期轮询检测（每 60 秒检查一次是否到达 1h 或 1d）
    const intervalTimer = setInterval(checkAndTrigger, 60 * 1000);
    return () => clearInterval(intervalTimer);
  }, [initialized, settings?.wallpaper.type, settings?.wallpaper.autoRefresh]);

  // 用户进入页面后的自动检测更新（默认开启，距上次检测至少间隔 6 小时）
  useEffect(() => {
    if (!initialized || !settings || settings.autoCheckUpdate === false) return;

    const checkOnEnter = async () => {
      try {
        const lastCheckStr = localStorage.getItem(LAST_AUTO_CHECK_KEY);
        const lastCheckTime = lastCheckStr ? parseInt(lastCheckStr, 10) : 0;
        const now = Date.now();

        // 距上次检测至少间隔 6 小时才发起网络请求
        if (now - lastCheckTime >= AUTO_CHECK_UPDATE_INTERVAL) {
          localStorage.setItem(LAST_AUTO_CHECK_KEY, now.toString());
          const info = await checkLatestVersion(true);
          if (info?.hasUpdate) {
            setAvailableUpdate(info);
            setIsUpdateBannerDismissed(isUpdateDismissed(info.version));
          }
        } else {
          // 间隔时间内同步本地缓存状态
          const cached = getCachedReleaseInfo();
          if (cached?.hasUpdate) {
            setAvailableUpdate(cached);
            setIsUpdateBannerDismissed(isUpdateDismissed(cached.version));
          }
        }
      } catch {
        // 静默捕获，不阻塞用户
      }
    };

    // 页面渲染就绪 3 秒后执行检测，避免干扰首屏关键加载
    const enterTimer = setTimeout(checkOnEnter, 3000);

    return () => {
      clearTimeout(enterTimer);
    };
  }, [initialized, settings?.autoCheckUpdate]);

  // Sync dark class to html document root for all Portals (Modal, Drawer, Popover)
  useEffect(() => {
    if (!settings) return;
    const isDark =
      settings.theme === 'dark' ||
      (settings.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings?.theme]);


  // Update Settings
  const handleUpdateSettings = (newPartial: Partial<AppSettings>) => {
    setSettings((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...newPartial };
      debouncedSaveSettings(updated);
      return updated;
    });
  };

  // Search Action
  const handleSearch = (keyword: string) => {
    if (!keyword.trim() || !settings) return;
    const engine = SEARCH_ENGINES.find((e) => e.id === settings.searchEngine) || SEARCH_ENGINES[0];
    const targetUrl = engine.url.replace('%s', encodeURIComponent(keyword));

    // Save Search History (limit 20)
    const updatedHistory = [keyword, ...searchHistory.filter((k) => k !== keyword)].slice(0, 20);
    setSearchHistory(updatedHistory);
    saveSearchHistory(updatedHistory);

    if (settings.openInNewTab) {
      window.open(targetUrl, '_blank');
    } else {
      window.location.href = targetUrl;
    }
  };

  const handleSelectEngine = (engineId: SearchEngineId) => {
    handleUpdateSettings({ searchEngine: engineId });
  };

  const handleRemoveHistoryItem = (item: string) => {
    const updated = searchHistory.filter((k) => k !== item);
    setSearchHistory(updated);
    saveSearchHistory(updated);
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
    saveSearchHistory([]);
  };

  // Refresh Online Wallpaper with smooth transition & real dynamic online API
  const handleRefreshWallpaper = async (silent = false) => {
    if (!settings || refreshingWallpaper) return;
    setRefreshingWallpaper(true);

    const currentSource = settings.wallpaper.source;
    const currentUrl = settings.wallpaper.customUrl || '';
    const language = settings.language;

    try {
      // 优先从当前选中的在线源获取，若无则从支持动态获取的在线源列表中随机选一个
      const validSources = ONLINE_WALLPAPER_SOURCES.map((s) => s.id);
      const targetSourceId = (currentSource && validSources.includes(currentSource))
        ? currentSource
        : validSources[Math.floor(Math.random() * validSources.length)];

      const res = await fetchFromOnlineSource(targetSourceId, currentUrl);
      const nextUrl = res.url;

      // 记录刷新时间戳
      localStorage.setItem('crab_home_wallpaper_last_refresh', String(Date.now()));

      // 使用函数式更新，避免加载期间覆盖用户对模糊度/遮罩等其它设置的修改
      setSettings((prev) => {
        if (!prev) return prev;
        const updated: AppSettings = {
          ...prev,
          wallpaper: {
            ...prev.wallpaper,
            type: 'online',
            source: targetSourceId,
            customUrl: nextUrl,
          },
        };
        debouncedSaveSettings(updated);
        return updated;
      });

      if (!silent) {
        if (res.fallback) {
          message.warning(
            language === 'zh'
              ? '当前壁纸源暂时不可用，已自动切换至备用壁纸'
              : 'Wallpaper source unavailable, switched to fallback wallpaper'
          );
        } else {
          const sourceMeta = ONLINE_WALLPAPER_SOURCES.find((s) => s.id === targetSourceId);
          const name = language === 'zh' ? sourceMeta?.nameZh : sourceMeta?.nameEn;
          if (name) {
            message.success(
              language === 'zh'
                ? `已从「${name}」获取新壁纸`
                : `New wallpaper fetched from ${name}`
            );
          }
        }
      }
      setTimeout(() => setRefreshingWallpaper(false), 400);
    } catch (err) {
      console.error('Failed to fetch from live online wallpaper source:', err);
      // Fallback 到随机池
      const filtered = RANDOM_WALLPAPER_POOL.filter((url) => url !== currentUrl);
      const nextUrl = filtered[Math.floor(Math.random() * filtered.length)] || RANDOM_WALLPAPER_POOL[0];
      setSettings((prev) => {
        if (!prev) return prev;
        const updated: AppSettings = {
          ...prev,
          wallpaper: {
            ...prev.wallpaper,
            type: 'online',
            customUrl: nextUrl,
          },
        };
        debouncedSaveSettings(updated);
        return updated;
      });
      if (!silent) {
        message.warning(
          language === 'zh'
            ? '当前壁纸源暂时不可用，已自动切换至备用壁纸'
            : 'Wallpaper source unavailable, switched to fallback wallpaper'
        );
      }
      setRefreshingWallpaper(false);
    }
  };
  refreshWallpaperRef.current = handleRefreshWallpaper;

  // Shortcuts Operations
  const handleAddShortcut = (shortcut: SiteShortcut) => {
    setShortcuts((prev) => {
      const next = [...prev, shortcut];
      void saveShortcuts(next).then(() => {
        touchLocalData();
        scheduleAutoUpload();
      });
      return next;
    });
  };

  const handleEditShortcut = (updated: SiteShortcut) => {
    setShortcuts((prev) => {
      const next = prev.map((s) => (s.id === updated.id ? updated : s));
      void saveShortcuts(next).then(() => {
        touchLocalData();
        scheduleAutoUpload();
      });
      return next;
    });
  };

  const handleReorderShortcuts = (reordered: SiteShortcut[]) => {
    setShortcuts(reordered);
    void saveShortcuts(reordered).then(() => {
      touchLocalData();
      scheduleAutoUpload();
    });
  };

  const handleUpdateClockStyle = (newStyle: Partial<AppSettings['clockStyle']>) => {
    setSettings((prev) => {
      if (!prev) return prev;
      const updated: AppSettings = {
        ...prev,
        clockStyle: {
          ...prev.clockStyle,
          ...newStyle,
        },
      };
      debouncedSaveSettings(updated);
      return updated;
    });
  };

  const handleTogglePinRecent = (item: BrowserHistoryItem) => {
    if (!settings) return;
    const currentPinned = settings.pinnedRecentUrls || [];
    const isPinned = currentPinned.includes(item.url);
    const nextPinned = isPinned
      ? currentPinned.filter((u) => u !== item.url)
      : [item.url, ...currentPinned];
    handleUpdateSettings({ pinnedRecentUrls: nextPinned });
  };

  /**
   * 主屏内容三态切换的唯一写入口。
   *
   * 三个状态（关闭 / 快捷方式 / 最近访问）的入口分散在共用工具条与设置面板，
   * 但都必须连同两个废弃字段一起写回：归一化会读取它们来识别「这份配置是否出自
   * 新版」，只改 homeContentMode 而留下上一轮的旧值，会让归一化把用户的选择
   * 判成旧数据并压回原状（表现为「切过去又自己跳回来」）。
   */
  const handleUpdateHomeContentMode = (homeContentMode: HomeContentMode) => {
    handleUpdateSettings(deprecatedHomeContentMirror(homeContentMode));
  };

  /**
   * 主屏中央舞台宽度：全页唯一来源（= 搜索框宽度）。
   *
   * 快捷方式与最近访问共用这块区域，宽度必须同源，否则切换状态时左右边界会跳变。
   * `enabled` 要等配置水合完成：首帧 App 返回 null，此刻量不到搜索框，只能拿到
   * 视口回退值；用它去推导网格会把错误宽度固化进布局。
   */
  const homeStageRef = React.useRef<HTMLDivElement | null>(null);
  const { width: homeStageWidth, measured: homeStageMeasured } = useHomeStageWidth(
    homeStageRef,
    initialized && !!settings
  );

  if (!initialized || !settings) return null;

  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <ConfigProvider theme={getAntdTheme(settings.theme)}>
      {/* Root Container strictly constrained to screen dimensions (no horizontal overflow)
          定尺使用百分比链（100%）而非 w-screen/h-screen：vw/vh 在 zoom 缩放下不会剔除放大倍数，
          会撑出比真实视口更大的画布，导致右侧与底部内容被裁切。 */}
      <div
        className={`relative w-full h-full overflow-hidden flex flex-col justify-between select-none ${
          isDark ? 'dark text-white' : 'text-gray-900'
        }`}
      >
        {/* Dynamic Multi-source Wallpaper */}
        <Wallpaper config={settings.wallpaper} theme={settings.theme} />

        {/* Top Navigation Bar: 天气（左） + 书签栏（居中） + 操作按钮（右）- 整合于同一行 */}
        <header
          className="header-bar-responsive relative z-30 w-full px-4 sm:px-6 py-3.5 flex items-center justify-between pointer-events-auto transition-all"
        >
          {/* 1. Left: Weather Widget */}
          <div className="shrink-0 flex items-center z-10 min-w-0">
            {settings.showWeather && (
              <Weather
                language={settings.language}
                theme={settings.theme}
                glassStyle={settings.glassStyle}
              />
            )}
          </div>

          {/* 2. Center: Bookmark Bar (绝对居中于顶部，确保与页面垂直中心轴严格对齐) */}
          {(settings.showBookmarkBar ?? true) && (
            <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex justify-center items-center pointer-events-none z-20 w-fit max-w-[calc(100%-18rem)] sm:max-w-[calc(100%-23rem)] md:max-w-[calc(100%-27rem)] min-w-0">
              <div className="pointer-events-auto max-w-full flex justify-center min-w-0">
                <TopBookmarkBar
                  language={settings.language}
                  theme={settings.theme}
                  glassStyle={settings.glassStyle}
                  openInNewTab={settings.openInNewTab}
                />
              </div>
            </div>
          )}

          {/* 3. Right: Quick Action Buttons (统一胶囊形态与毛玻璃材质) */}
          <div className="shrink-0 flex items-center z-10 min-w-0 ml-auto">
            <div
              className={`h-9 px-1.5 rounded-full border flex items-center gap-1 shadow-sm transition-all duration-200 select-none ${
                isDark
                  ? 'bg-black/35 hover:bg-black/45 border-white/12 text-white/90 shadow-black/20'
                  : 'bg-white/65 hover:bg-white/80 border-black/8 text-gray-800 shadow-black/5'
              }`}
              style={{
                backdropFilter: `blur(${settings.glassStyle.blur}px)`,
              }}
            >
              {/* Refresh Wallpaper */}
              <Tooltip title={settings.language === 'zh' ? '换一张壁纸' : 'New Wallpaper'} placement="bottom">
                <button
                  type="button"
                  onClick={() => handleRefreshWallpaper(false)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    isDark
                      ? 'hover:bg-white/15 text-white/85 hover:text-white active:bg-white/20'
                      : 'hover:bg-black/8 text-gray-700 hover:text-gray-950 active:bg-black/12'
                  }`}
                >
                  <IconReload size={16} className={`text-xs transition-transform duration-700 ${refreshingWallpaper ? "animate-spin text-blue-400" : ""}`} />
                </button>
              </Tooltip>

              {/* Browser Bookmarks Bar Toggle Button */}
              <Tooltip
                title={
                  (settings.showBookmarkBar ?? true)
                    ? (settings.language === 'zh' ? '隐藏浏览器书签栏' : 'Hide Bookmarks Bar')
                    : (settings.language === 'zh' ? '显示浏览器书签栏' : 'Show Bookmarks Bar')
                }
                placement="bottom"
              >
                <button
                  type="button"
                  onClick={() => handleUpdateSettings({ showBookmarkBar: !(settings.showBookmarkBar ?? true) })}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    (settings.showBookmarkBar ?? true)
                      ? isDark
                        ? 'bg-white/15 text-emerald-400 font-semibold shadow-inner'
                        : 'bg-black/10 text-emerald-600 font-semibold shadow-inner'
                      : isDark
                        ? 'hover:bg-white/15 text-white/85 hover:text-white active:bg-white/20 opacity-50 hover:opacity-100'
                        : 'hover:bg-black/8 text-gray-700 hover:text-gray-950 active:bg-black/12 opacity-50 hover:opacity-100'
                  }`}
                  aria-label="切换浏览器书签栏"
                >
                  <IconBook size={16} className="text-xs" />
                </button>
              </Tooltip>

              {/* Browser History Drawer Toggle Button */}
              <Tooltip title={settings.language === 'zh' ? '浏览历史记录' : 'Browser History'} placement="bottom">
                <button
                  type="button"
                  onClick={() => setHistoryDrawerOpen(true)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    isDark
                      ? 'hover:bg-white/15 text-white/85 hover:text-white active:bg-white/20'
                      : 'hover:bg-black/8 text-gray-700 hover:text-gray-950 active:bg-black/12'
                  }`}
                >
                  <IconHistory size={16} className="text-xs" />
                </button>
              </Tooltip>

              {/* Settings Modal Toggle Button */}
              <Tooltip
                title={
                  availableUpdate?.hasUpdate
                    ? (settings.language === 'zh'
                        ? `设置（发现新版本 v${availableUpdate.version}）`
                        : `Settings (New version v${availableUpdate.version} available)`)
                    : (settings.language === 'zh' ? '设置' : 'Settings')
                }
                placement="bottom"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (availableUpdate?.hasUpdate) {
                      setSettingsInitialTab('about');
                    } else {
                      setSettingsInitialTab('wallpaper');
                    }
                    setSettingsOpen(true);
                  }}
                  className={`relative w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    isDark
                      ? 'hover:bg-white/15 text-white/85 hover:text-white active:bg-white/20'
                      : 'hover:bg-black/8 text-gray-700 hover:text-gray-950 active:bg-black/12'
                  }`}
                >
                  <IconSettings size={16} className="text-xs" />
                  {availableUpdate?.hasUpdate && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-blue-500 ring-2 ring-white dark:ring-[#181a20] animate-pulse" />
                  )}
                </button>
              </Tooltip>
            </div>
          </div>
        </header>

        {/* Central Core Layout: Clock, Search Box & Shortcuts - 基于页面顶部定位 */}
        <main className="main-layout-responsive relative z-10 w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-4 flex-1 flex flex-col items-center justify-start pointer-events-auto min-h-0 pt-3 sm:pt-4 md:pt-6 pb-6">
          {/* Digital Clock with Interactive Popover - 固定高度插槽与底部锚定，确保时间参数修改绝不引起下方搜索框位置变动 */}
          <div className="clock-slot-responsive w-full flex items-end justify-center h-[140px] sm:h-[156px] mb-4 sm:mb-6 flex-shrink-0 select-none">
            <Clock
              language={settings.language}
              theme={settings.theme}
              showSeconds={settings.showSeconds}
              timeFormat24={settings.timeFormat24}
              showGreeting={settings.showGreeting}
              hitokotoTypes={settings.hitokotoTypes}
              clockStyle={settings.clockStyle}
              onUpdateClockStyle={handleUpdateClockStyle}
            />
          </div>

          {/* Frosted Glass Search Bar */}
          <div
            className="searchbox-slot-responsive w-full flex justify-center mb-6 sm:mb-8 flex-shrink-0 relative z-20"
            style={{
              transform: `translateY(${settings.searchVerticalOffset || 0}px)`,
              transition: 'transform 0.25s cubic-bezier(0.2, 0, 0, 1)',
            }}
          >
            <SearchBox
              currentEngineId={settings.searchEngine}
              suggestionEngine={settings.suggestionEngine}
              searchHistory={searchHistory}
              searchBookmarks={settings.searchBookmarks ?? true}
              searchHistoryEnabled={settings.searchHistory ?? true}
              verticalOffset={settings.searchVerticalOffset || 0}
              openInNewTab={settings.openInNewTab}
              language={settings.language}
              theme={settings.theme}
              glassStyle={settings.glassStyle}
              onSearch={handleSearch}
              onSelectEngine={handleSelectEngine}
              onRemoveHistoryItem={handleRemoveHistoryItem}
              onClearHistory={handleClearHistory}
              onToggleSearchBookmarks={(enabled) => handleUpdateSettings({ searchBookmarks: enabled })}
              onToggleSearchHistory={(enabled) => handleUpdateSettings({ searchHistory: enabled })}
              onUpdateVerticalOffset={(val) => handleUpdateSettings({ searchVerticalOffset: val })}
              onOpenUrl={(url) => {
                if (settings.openInNewTab) {
                  window.open(url, '_blank');
                } else {
                  window.location.href = url;
                }
              }}
            />
          </div>

          {/* Main Content Area - 快捷方式 / 最近访问 共用同一舞台（宽度同源 = 搜索框，随搜索框垂直位移联动下推） */}
          <div
            ref={homeStageRef}
            className="home-stage-slot w-full flex justify-center flex-shrink-0"
            style={{
              ...(homeStageMeasured && homeStageWidth > 0
                ? { '--home-stage-width': `${homeStageWidth}px` }
                : {}),
              transform: `translateY(${settings.searchVerticalOffset || 0}px)`,
              transition: 'transform 0.25s cubic-bezier(0.2, 0, 0, 1)',
            }}
          >
            {(settings.homeContentMode ?? 'shortcuts') === 'shortcuts' && (
              <Shortcuts
                shortcuts={shortcuts}
                language={settings.language}
                openInNewTab={settings.openInNewTab}
                theme={settings.theme}
                glassStyle={settings.glassStyle}
                onAddShortcut={handleAddShortcut}
                onEditShortcut={handleEditShortcut}
                onReorderShortcuts={handleReorderShortcuts}
                autoFill={settings.shortcutAutoFill === true}
                onToggleAutoFill={(autoFill) => handleUpdateSettings({ shortcutAutoFill: autoFill })}
                desktopPageCount={settings.desktopPageCount || 1}
                onUpdatePageCount={(count) => handleUpdateSettings({ desktopPageCount: count })}
                homeContentMode="shortcuts"
                onUpdateHomeContentMode={handleUpdateHomeContentMode}
                stageWidth={homeStageWidth}
                stageMeasured={homeStageMeasured}
              />
            )}

            {(settings.homeContentMode ?? 'shortcuts') === 'recent' && (
              <RecentCards
                language={settings.language}
                theme={settings.theme}
                glassStyle={settings.glassStyle}
                openInNewTab={settings.openInNewTab}
                pinnedUrls={settings.pinnedRecentUrls || []}
                verticalOffset={settings.recentVerticalOffset || 0}
                onUpdateVerticalOffset={(val) => handleUpdateSettings({ recentVerticalOffset: val })}
                onTogglePin={handleTogglePinRecent}
                homeContentMode="recent"
                onUpdateHomeContentMode={handleUpdateHomeContentMode}
              />
            )}

            {(settings.homeContentMode ?? 'shortcuts') === 'off' && (
              <HomeStageBar
                language={settings.language}
                theme={settings.theme}
                blur={settings.glassStyle.blur}
                homeContentMode="off"
                onUpdateHomeContentMode={handleUpdateHomeContentMode}
                ghost
              />
            )}
          </div>
        </main>

        <UtilityDrawer
          language={settings.language}
          theme={settings.theme}
          glassStyle={settings.glassStyle}
          countdowns={countdowns}
          onUpdateCountdowns={handleUpdateCountdowns}
        />

        {/* Ant Design Settings Modal */}
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onRefreshWallpaper={handleRefreshWallpaper}
          onSyncApplied={handleSyncApplied}
          initialTab={settingsInitialTab}
        />

        {/* 顶部常驻新版本提示组件 */}
        {availableUpdate?.hasUpdate && !isUpdateBannerDismissed && (
          <UpdateNotification
            updateInfo={availableUpdate}
            onOpenDetails={handleOpenUpdateDetails}
            onDismiss={handleDismissUpdate}
            language={settings.language}
            theme={settings.theme}
            glassStyle={settings.glassStyle}
          />
        )}

        {/* Ant Design History Drawer */}
        <BrowserHistoryDrawer
          open={historyDrawerOpen}
          onClose={() => setHistoryDrawerOpen(false)}
          language={settings.language}
          theme={settings.theme}
          glassStyle={settings.glassStyle}
        />
      </div>
    </ConfigProvider>
  );
};
