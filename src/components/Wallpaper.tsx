import React, { useEffect, useState, useRef } from 'react';
import { WallpaperConfig } from '../types';
import { getLocalMediaInfo } from '../utils/storage';
import { DEFAULT_LOCAL_WALLPAPER, DEFAULT_ONLINE_WALLPAPER_FALLBACK } from '../constants';

interface WallpaperProps {
  config: WallpaperConfig;
  theme: 'dark' | 'light' | 'auto';
}

const FALLBACK_CHAIN = [DEFAULT_ONLINE_WALLPAPER_FALLBACK, DEFAULT_LOCAL_WALLPAPER];

function formatCssUrl(url: string): string {
  const escaped = url.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `url("${escaped}")`;
}

export const Wallpaper: React.FC<WallpaperProps> = ({ config }) => {
  const [localMedia, setLocalMedia] = useState<{ url: string; isVideo: boolean } | null>(null);

  // 双缓冲壁纸状态：保证切换时旧图不闪烁，新图确认加载成功后才平滑交叉淡入
  const [currentOnlineUrl, setCurrentOnlineUrl] = useState<string>('');
  const currentOnlineUrlRef = useRef<string>('');
  const [nextOnlineUrl, setNextOnlineUrl] = useState<string | null>(null);
  const [nextReady, setNextReady] = useState<boolean>(false);
  const loadingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  // 本地图片/视频统一合并为本地壁纸
  useEffect(() => {
    let active = true;
    const isLocal = config.type === 'local' || config.type === 'local_image' || config.type === 'local_video';
    if (isLocal) {
      getLocalMediaInfo().then((info) => {
        if (active && info) {
          setLocalMedia({ url: info.url, isVideo: info.isVideo });
        }
      });
    } else {
      setLocalMedia(null);
    }
    return () => {
      active = false;
    };
  }, [config.type, config.customUrl]);

  // 计算目标网络/收藏壁纸 URL
  const targetOnlineUrl = React.useMemo(() => {
    if (config.type === 'local' || config.type === 'local_image' || config.type === 'local_video') {
      return '';
    }
    const raw = config.customUrl;
    if (
      raw &&
      raw !== 'idb_local_wallpaper' &&
      !raw.startsWith('blob:') &&
      (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/'))
    ) {
      return raw;
    }
    return DEFAULT_ONLINE_WALLPAPER_FALLBACK;
  }, [config.type, config.customUrl]);

  // 当目标 URL 变动时，安全预加载并交叉淡入；失败时按降级链回退，绝不覆盖为黑屏
  useEffect(() => {
    if (!targetOnlineUrl) return;

    let isCancelled = false;
    let activeImg: HTMLImageElement | null = null;
    let verifyTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      isCancelled = true;
      if (verifyTimer) {
        clearTimeout(verifyTimer);
        verifyTimer = null;
      }
      if (loadingTimerRef.current) {
        clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (activeImg) {
        activeImg.onload = null;
        activeImg.onerror = null;
        activeImg = null;
      }
    };

    const verifyUrl = (url: string, timeoutMs: number): Promise<boolean> => {
      if (url.startsWith('/')) return Promise.resolve(true);
      return new Promise((resolve) => {
        let settled = false;
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        activeImg = img;

        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          if (verifyTimer) {
            clearTimeout(verifyTimer);
            verifyTimer = null;
          }
          img.onload = null;
          img.onerror = null;
          if (activeImg === img) activeImg = null;
          resolve(ok);
        };

        verifyTimer = setTimeout(() => finish(false), timeoutMs);
        img.onload = () => finish(img.naturalWidth > 0);
        img.onerror = () => finish(false);
        img.src = url;
      });
    };

    const applyImmediate = (url: string) => {
      if (isCancelled) return;
      currentOnlineUrlRef.current = url;
      setCurrentOnlineUrl(url);
      setNextOnlineUrl(null);
      setNextReady(false);
    };

    const applyWithFade = (url: string) => {
      if (isCancelled) return;
      if (currentOnlineUrlRef.current === url) {
        setNextOnlineUrl(null);
        setNextReady(false);
        return;
      }
      setNextOnlineUrl(url);
      setNextReady(false);

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (isCancelled) return;
        setNextReady(true);
        if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = setTimeout(() => {
          if (!isCancelled) {
            currentOnlineUrlRef.current = url;
            setCurrentOnlineUrl(url);
            setNextOnlineUrl(null);
            setNextReady(false);
          }
        }, 550);
      });
    };

    const runFallbackChain = async (failedUrl: string) => {
      const candidates = FALLBACK_CHAIN.filter((u) => u !== failedUrl);
      for (const candidate of candidates) {
        if (isCancelled) return;
        const ok = await verifyUrl(candidate, 8000);
        if (isCancelled) return;
        if (ok) {
          applyImmediate(candidate);
          return;
        }
      }
      applyImmediate(DEFAULT_LOCAL_WALLPAPER);
    };

    const prev = currentOnlineUrlRef.current;

    if (!prev) {
      // 首次渲染：先立即展示目标 URL（命中缓存时零延迟），同时后台校验可达性
      applyImmediate(targetOnlineUrl);
      void (async () => {
        const ok = await verifyUrl(targetOnlineUrl, 8000);
        if (isCancelled || ok) return;
        console.warn('[Wallpaper] Initial wallpaper failed to load, falling back:', targetOnlineUrl);
        await runFallbackChain(targetOnlineUrl);
      })();
      return cleanup;
    }

    if (targetOnlineUrl === prev) {
      return cleanup;
    }

    // 后续切换：严格等待新图加载成功后才交叉淡入，失败则保留当前可用壁纸
    void (async () => {
      const ok = await verifyUrl(targetOnlineUrl, 12000);
      if (isCancelled) return;
      if (ok) {
        applyWithFade(targetOnlineUrl);
      } else {
        console.warn('[Wallpaper] Failed to load new wallpaper, keeping current:', targetOnlineUrl);
        const currentOk = await verifyUrl(prev, 4000);
        if (isCancelled || currentOk) return;
        await runFallbackChain(targetOnlineUrl);
      }
    })();

    return cleanup;
  }, [targetOnlineUrl]);

  // 背景渲染内容
  let backgroundContent: React.ReactNode = null;
  const isLocal = config.type === 'local' || config.type === 'local_image' || config.type === 'local_video';
  if (isLocal) {
    const activeLocalUrl = localMedia?.url || DEFAULT_LOCAL_WALLPAPER;
    const isVideo = localMedia?.isVideo ?? false;
    if (isVideo) {
      backgroundContent = (
        <video
          key={activeLocalUrl}
          src={activeLocalUrl}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      );
    } else {
      backgroundContent = (
        <img
          key={activeLocalUrl}
          src={activeLocalUrl}
          alt="Wallpaper"
          className="w-full h-full object-cover select-none pointer-events-none transition-opacity duration-700"
        />
      );
    }
  } else {
    // 双缓冲在线壁纸图层
    const currentUrl = currentOnlineUrl || targetOnlineUrl || DEFAULT_ONLINE_WALLPAPER_FALLBACK;
    backgroundContent = (
      <div className="relative w-full h-full overflow-hidden">
        {/* 当前图层 */}
        {currentUrl && (
          <div
            key={`curr-${currentUrl}`}
            className="absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-700 transform scale-105"
            style={{
              backgroundImage: formatCssUrl(currentUrl),
            }}
          />
        )}

        {/* 新壁纸平滑交叉淡入层 */}
        {nextOnlineUrl && (
          <div
            key={`next-${nextOnlineUrl}`}
            className={`absolute inset-0 w-full h-full bg-cover bg-center transition-opacity duration-500 ease-out transform scale-105 ${
              nextReady ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: formatCssUrl(nextOnlineUrl),
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full h-full -z-50 overflow-hidden pointer-events-none select-none">
      {/* Background layer with blur & saturation */}
      <div
        className="w-full h-full transition-all duration-500 will-change-transform"
        style={{
          filter: `blur(${config.blur}px) saturate(${config.saturation}%)`,
          transform: config.blur > 0 ? 'scale(1.08)' : 'scale(1.02)',
        }}
      >
        {backgroundContent}
      </div>

      {/* Dark mask overlay for readability */}
      <div
        className="absolute inset-0 bg-black transition-opacity duration-500 pointer-events-none"
        style={{
          opacity: config.maskDarkness / 100,
        }}
      />

      {/* Ambient subtle vignette */}
      <div className="absolute inset-0 bg-radial-[ellipse_at_center,_transparent_40%,_rgba(0,0,0,0.4)_100%] pointer-events-none" />
    </div>
  );
};
