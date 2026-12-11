import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutList,
  Pause,
  Play,
  SlidersHorizontal,
  Star,
} from 'lucide-preact';
import {
  fetchQuranMeta,
  fetchSurahAyahs,
  fetchSurahTajwid,
  type Ayah,
  type SurahMeta,
} from '@/lib/quran/api';
import type { TajwidSegment } from '@/lib/quran/tajwid-parser';
import {
  audioPrefs,
  currentAyah,
  isPlaying,
  playAyah,
  scrollAyahIntoView,
  togglePlay,
} from '@/stores/audio-player';
import { isSurahSaved, setLastRead, toggleSavedSurah } from '@/stores/library';
import { recordReadAyahs } from '@/stores/progress';
import { readerSettings, updateReaderSettings } from '@/stores/reader-settings';
import { parseAyatQueryParam, scrollToAyahElement } from '@/lib/quran/scroll-anchor';
import {
  createReadDwellTracker,
  DEFAULT_DWELL_MS,
  type ReadDwellTracker,
} from '@/lib/quran/read-dwell';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { AyahCard } from './AyahCard';
import { ReaderSettingsSheet } from './ReaderSettingsSheet';
import { t, locale } from '@/stores/locale';

function parseSurahIdFromUrl(fallback: number): number {
  if (typeof window === 'undefined') return fallback;
  const m = window.location.pathname.match(/^\/app\/baca\/(\d+)\/?$/);
  const n = m ? Number(m[1]) : 0;
  return n >= 1 && n <= 114 ? n : fallback;
}

function parseAyatFromUrl(): number | null {
  if (typeof window === 'undefined') return null;
  return parseAyatQueryParam(window.location.search);
}

export function SurahReaderView({ surahId: initialSurahId }: { surahId: number }) {
  const [surahId, setSurahId] = useState<number>(() => parseSurahIdFromUrl(initialSurahId));
  const [surah, setSurah] = useState<SurahMeta | null>(null);
  const [prevSurah, setPrevSurah] = useState<SurahMeta | null>(null);
  const [nextSurah, setNextSurah] = useState<SurahMeta | null>(null);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [tajwidMap, setTajwidMap] = useState<Map<number, TajwidSegment[]>>(new Map());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [targetAyah, setTargetAyah] = useState<number | null>(() => parseAyatFromUrl());
  const [jumpNonce, setJumpNonce] = useState(0);
  const [visibleCount, setVisibleCount] = useState(() => {
    const q = parseAyatFromUrl();
    return q ? Math.max(40, q + 15) : 40;
  });
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const lastScrolledAyahId = useRef<number | null>(null);
  const lastJumpedKeyRef = useRef<string | null>(null);
  const programmaticScrollUntilRef = useRef(0);
  const manualLockUntilScrollRef = useRef(false);
  const pendingAutoAyahRef = useRef<Ayah | null>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dwellTrackerRef = useRef<ReadDwellTracker>(
    createReadDwellTracker({ minDwellMs: DEFAULT_DWELL_MS })
  );

  useEffect(() => {
    const syncFromUrl = () => {
      const nextSurahId = parseSurahIdFromUrl(initialSurahId);
      const qAyat = parseAyatFromUrl();
      setSurahId(nextSurahId);
      setTargetAyah(qAyat);
      if (qAyat) {
        setVisibleCount((v) => Math.max(v, qAyat + 15));
        setJumpNonce((n) => n + 1);
      }
    };
    syncFromUrl();
    document.addEventListener('astro:after-swap', syncFromUrl);
    document.addEventListener('astro:page-load', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      document.removeEventListener('astro:after-swap', syncFromUrl);
      document.removeEventListener('astro:page-load', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [initialSurahId]);

  const settings = readerSettings.value;
  const saved = isSurahSaved(surahId);
  const activeAyah = currentAyah.value;
  const playing = isPlaying.value;
  const autoScroll = audioPrefs.value.autoScroll;
  const activeInThisSurah = activeAyah && activeAyah.surahId === surahId ? activeAyah : null;

  useEffect(() => {
    const qAyat = parseAyatFromUrl();
    setTargetAyah(qAyat);
    setVisibleCount(qAyat ? Math.max(40, qAyat + 15) : 40);
    lastJumpedKeyRef.current = null;
    dwellTrackerRef.current.resetAll();

    let alive = true;
    setLoading(true);
    setLoadError(false);
    Promise.all([fetchQuranMeta(), fetchSurahAyahs(surahId)])
      .then(([meta, list]) => {
        if (!alive) return;
        const idx = meta.surahs.findIndex((s) => s.id === surahId);
        const found = meta.surahs[idx] ?? null;
        setSurah(found);
        if (found) document.title = `${found.name} · Al-Qur'an Digital — Teras Qur'an`;
        setPrevSurah(idx > 0 ? meta.surahs[idx - 1] : null);
        setNextSurah(idx >= 0 && idx < meta.surahs.length - 1 ? meta.surahs[idx + 1] : null);
        setAyahs(list);
        setLoading(false);
      })
      .catch(() => {
        if (alive) {
          setLoadError(true);
          setLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, [surahId, reloadTick]);

  // Exact jump & multi-pass settle for ?ayat=N deep links (handles content-visibility, font swap, and Tajwid load)
  useEffect(() => {
    if (loading || !ayahs.length || !targetAyah) return;

    const clampedTarget = Math.min(targetAyah, ayahs.length);
    if (clampedTarget > visibleCount) {
      setVisibleCount((v) => Math.max(v, clampedTarget + 15));
      return;
    }

    const jumpKey = `${surahId}:${clampedTarget}:${jumpNonce}`;
    if (lastJumpedKeyRef.current === jumpKey) return;
    lastJumpedKeyRef.current = jumpKey;

    // Suppress auto-lastRead overwrites & dwell timers while programmatic jump aligns the viewport
    programmaticScrollUntilRef.current = performance.now() + 1800;
    manualLockUntilScrollRef.current = true;
    pendingAutoAyahRef.current = null;
    dwellTrackerRef.current.resetVisible();
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }

    return scrollToAyahElement(() => document.getElementById(`ayat-${clampedTarget}`), {
      headerHeight: 56,
      padding: 16,
      maxDurationMs: 1500,
      observeContainer: () => listContainerRef.current,
      onUserCancel: () => {
        programmaticScrollUntilRef.current = 0;
        manualLockUntilScrollRef.current = false;
      },
    });
  }, [loading, surahId, targetAyah, jumpNonce, ayahs.length, visibleCount]);

  useEffect(() => {
    if (!settings.tajwid) return;
    fetchSurahTajwid(surahId)
      .then((map) => setTajwidMap(map))
      .catch(() => {});
  }, [surahId, settings.tajwid]);

  // Reset tracked scroll ayah when changing surah or stopping playback
  useEffect(() => {
    if (!activeInThisSurah) {
      lastScrolledAyahId.current = null;
    }
  }, [surahId, activeInThisSurah?.i]);

  // Auto-expand rendered ayahs and smoothly scroll to the ayah currently recited by the qari
  useEffect(() => {
    if (!autoScroll || loading || !activeInThisSurah) return;

    if (activeInThisSurah.n > visibleCount) {
      setVisibleCount((v) => Math.max(v, activeInThisSurah.n + 15));
      return;
    }

    if (lastScrolledAyahId.current === activeInThisSurah.i) return;

    const rafId = window.requestAnimationFrame(() => {
      const el = document.getElementById(`ayat-${activeInThisSurah.n}`);
      if (el) {
        lastScrolledAyahId.current = activeInThisSurah.i;
        scrollAyahIntoView(el);
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [autoScroll, loading, activeInThisSurah?.i, activeInThisSurah?.n, visibleCount]);

  // Track last-read position & count daily read ayahs strictly by continuous dwell (>= 2.5s)
  useEffect(() => {
    if (loading || !ayahs.length || typeof IntersectionObserver === 'undefined') return;

    const ayahByNum = new Map<number, Ayah>(ayahs.map((a) => [a.n, a]));
    const visibleNums = new Set<number>();
    const tracker = dwellTrackerRef.current;
    let readyForAuto = false;
    let dwellTimer: ReturnType<typeof setTimeout> | null = null;

    const commitAutoLastRead = (ayah: Ayah) => {
      setLastRead(
        {
          surahId: ayah.surahId,
          ayahNumber: ayah.n,
          globalAyahId: ayah.i,
          page: ayah.page,
          juz: ayah.juz,
        },
        { silent: true }
      );
    };

    const scheduleDwellCheck = () => {
      if (dwellTimer) {
        clearTimeout(dwellTimer);
        dwellTimer = null;
      }
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = performance.now();
      const delay = tracker.nextDueDelayMs(now);
      if (delay === null) return;
      dwellTimer = setTimeout(() => {
        dwellTimer = null;
        if (typeof document !== 'undefined' && document.hidden) return;
        const qualified = tracker.collectQualified(performance.now());
        if (qualified.length) {
          recordReadAyahs(qualified);
        }
        scheduleDwellCheck();
      }, delay + 20);
    };

    const seedCurrentlyVisibleForDwell = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = performance.now();
      if (now < programmaticScrollUntilRef.current) return;
      for (const num of visibleNums) {
        const ayah = ayahByNum.get(num);
        if (ayah) tracker.setVisible(ayah.i, true, now);
      }
      scheduleDwellCheck();
    };

    const scheduleAutoSave = () => {
      if (performance.now() < programmaticScrollUntilRef.current) return;
      if (!readyForAuto || manualLockUntilScrollRef.current || !visibleNums.size) return;
      const anchor = Math.max(...visibleNums);
      const ayah = ayahByNum.get(anchor);
      if (!ayah) return;
      pendingAutoAyahRef.current = ayah;
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = setTimeout(() => {
        autoSaveTimerRef.current = null;
        if (
          performance.now() >= programmaticScrollUntilRef.current &&
          !manualLockUntilScrollRef.current &&
          pendingAutoAyahRef.current
        ) {
          commitAutoLastRead(pendingAutoAyahRef.current);
          pendingAutoAyahRef.current = null;
        }
      }, 1200);
    };

    let lastScrollHandled = 0;
    const onScroll = () => {
      if (performance.now() < programmaticScrollUntilRef.current) return;
      readyForAuto = true;
      if (manualLockUntilScrollRef.current) {
        manualLockUntilScrollRef.current = false;
      }
      const now = performance.now();
      if (now - lastScrollHandled < 180) return;
      lastScrollHandled = now;
      scheduleAutoSave();
    };

    const flushQualifiedDwell = () => {
      const qualified = tracker.collectQualified(performance.now());
      if (qualified.length) {
        recordReadAyahs(qualified);
      }
    };

    const onFlush = () => {
      flushQualifiedDwell();
      if (dwellTimer) {
        clearTimeout(dwellTimer);
        dwellTimer = null;
      }
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      if (!manualLockUntilScrollRef.current && pendingAutoAyahRef.current) {
        commitAutoLastRead(pendingAutoAyahRef.current);
        pendingAutoAyahRef.current = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        onFlush();
        tracker.resetVisible();
      } else {
        seedCurrentlyVisibleForDwell();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        const allowDwell =
          now >= programmaticScrollUntilRef.current &&
          !(typeof document !== 'undefined' && document.hidden);

        for (const entry of entries) {
          const num = Number((entry.target as HTMLElement).dataset.ayahNum || 0);
          if (!num) continue;
          const ayah = ayahByNum.get(num);
          if (entry.isIntersecting) {
            visibleNums.add(num);
            if (allowDwell && ayah) {
              tracker.setVisible(ayah.i, true, now);
            }
          } else {
            visibleNums.delete(num);
            if (ayah) {
              tracker.setVisible(ayah.i, false, now);
            }
          }
        }
        scheduleDwellCheck();
        scheduleAutoSave();
      },
      { rootMargin: '-10% 0px -18% 0px', threshold: 0.3 }
    );

    const els = document.querySelectorAll<HTMLElement>('article[data-ayah-num]');
    els.forEach((el) => observer.observe(el));

    // Allow initial jump/scroll to settle before starting dwell & auto-save timers
    const readyTimer = setTimeout(() => {
      readyForAuto = true;
      seedCurrentlyVisibleForDwell();
      scheduleAutoSave();
    }, 1850);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onFlush);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearTimeout(readyTimer);
      onFlush();
      tracker.resetVisible();
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onFlush);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [loading, surahId, ayahs, visibleCount]);

  const handleManualLastRead = useCallback((ayah: Ayah) => {
    recordReadAyahs([ayah.i]);
    dwellTrackerRef.current.markRecorded(ayah.i);
    manualLockUntilScrollRef.current = true;
    pendingAutoAyahRef.current = null;
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
  }, []);

  const firstPage = ayahs[0]?.page ?? 1;
  const displayed = ayahs.slice(0, visibleCount);

  if (loading) {
    return (
      <div class="space-y-4">
        <div class="tq-skeleton h-32 rounded-2xl" />
        <div class="tq-skeleton h-44 rounded-2xl" />
        <div class="tq-skeleton h-44 rounded-2xl" />
      </div>
    );
  }

  if (loadError) {
    return (
      <Card class="p-8 text-center">
        <p class="font-semibold">{t('reader.notCached')}</p>
        <p class="mx-auto mt-1 max-w-sm text-xs text-[var(--muted-foreground)]">
          {t('reader.notCachedDesc')}
        </p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={() => setReloadTick((t) => t + 1)}>
            {t('common.retry')}
          </Button>
          <Button href="/app/surah" size="sm" variant="outline">
            {t('lib.viewSurahs')}
          </Button>
        </div>
      </Card>
    );
  }

  if (!surah) {
    return (
      <Card class="p-8 text-center">
        <p class="font-semibold">{t('surahList.notFound')}</p>
        <Button href="/app/surah" class="mt-4" size="sm">
          {t('lib.viewSurahs')}
        </Button>
      </Card>
    );
  }

  return (
    <div class="space-y-5">
      {/* Surah Header Card */}
      <Card class="p-5 sm:p-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="primary">{t('reader.surahNo', { n: surah.id })}</Badge>
              <Badge>{locale.value === 'en' ? surah.revelationEn : surah.revelation}</Badge>
              <Badge>{surah.ayahCount} {t('common.verses')}</Badge>
            </div>
            <h1 class="text-2xl font-bold tracking-tight text-[var(--foreground)]">
              {surah.name}
            </h1>
            <p class="mt-0.5 text-sm text-[var(--muted-foreground)]">
              {locale.value === 'en' ? surah.englishMeaning : surah.meaning}
            </p>
          </div>
          <p class="quran-text text-3xl text-[var(--primary)] sm:text-right" dir="rtl" lang="ar">
            {surah.arabicName}
          </p>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
          <Button
            size="sm"
            onClick={() => {
              if (!ayahs.length) return;
              if (activeInThisSurah) {
                if (!playing && autoScroll) {
                  lastScrolledAyahId.current = activeInThisSurah.i;
                  scrollAyahIntoView(document.getElementById(`ayat-${activeInThisSurah.n}`));
                }
                togglePlay();
              } else {
                playAyah(ayahs[0], ayahs, surah.name);
              }
            }}
          >
            {activeInThisSurah && playing ? (
              <>
                <Pause class="size-3.5" />
                {t('reader.pauseAudio')}
              </>
            ) : (
              <>
                <Play class="size-3.5" />
                {activeInThisSurah ? t('reader.resumeAudio') : t('reader.playSurah')}
              </>
            )}
          </Button>

          <Button
            size="sm"
            variant={saved ? 'secondary' : 'outline'}
            onClick={() => toggleSavedSurah(surah.id)}
            aria-pressed={saved}
          >
            <Star class={`size-3.5 ${saved ? 'fill-current text-[var(--primary)]' : ''}`} />
            {saved ? t('reader.favouriteSurah') : t('reader.saveSurah')}
          </Button>

          <Button
            size="sm"
            variant="outline"
            href={`/app/halaman/${firstPage}`}
            onClick={() => updateReaderSettings({ viewMode: 'page' })}
          >
            <FileText class="size-3.5" />
            {t('mushaf.pageView')}
          </Button>

          <Button size="sm" variant="outline" onClick={() => setSettingsOpen(true)}>
            <SlidersHorizontal class="size-3.5" />
            {t('reader.displaySettings')}
          </Button>
        </div>
      </Card>

      {/* Basmalah (except Al-Fatihah & At-Taubah) */}
      {surahId !== 1 && surahId !== 9 && (
        <div class="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-5 text-center">
          <p class="quran-text text-2xl text-[var(--foreground)] sm:text-3xl" dir="rtl" lang="ar">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
        </div>
      )}

      {/* Ayah List */}
      <div ref={listContainerRef} class="space-y-3.5">
        {displayed.map((ayah) => (
          <AyahCard
            key={ayah.i}
            ayah={ayah}
            surahName={surah.name}
            queue={ayahs}
            tajwidSegments={settings.tajwid ? tajwidMap.get(ayah.n) : undefined}
            highlighted={targetAyah === ayah.n}
            onManualLastRead={handleManualLastRead}
          />
        ))}
      </div>

      {visibleCount < ayahs.length && (
        <div class="flex justify-center pt-2">
          <Button
            variant="outline"
            onClick={() => {
              setVisibleCount((v) => v + 40);
            }}
          >
            <LayoutList class="size-4" />
            {t('reader.loadMoreVerses', { count: ayahs.length - visibleCount })}
          </Button>
        </div>
      )}

      {/* Surah Footer Navigation */}
      <div class="grid grid-cols-2 gap-3 pt-4">
        {prevSurah ? (
          <a
            href={`/app/baca/${prevSurah.id}`}
            class="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 text-sm hover:border-[var(--primary)] no-underline"
          >
            <ChevronLeft class="size-4 shrink-0 text-[var(--muted-foreground)]" />
            <div class="min-w-0">
              <p class="text-[11px] text-[var(--muted-foreground)]">{t('reader.prevSurah')}</p>
              <p class="truncate font-semibold text-[var(--foreground)]">{prevSurah.name}</p>
            </div>
          </a>
        ) : (
          <div />
        )}

        {nextSurah && (
          <a
            href={`/app/baca/${nextSurah.id}`}
            class="flex items-center justify-end gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 text-right text-sm hover:border-[var(--primary)] no-underline"
          >
            <div class="min-w-0">
              <p class="text-[11px] text-[var(--muted-foreground)]">{t('reader.nextSurah')}</p>
              <p class="truncate font-semibold text-[var(--foreground)]">{nextSurah.name}</p>
            </div>
            <ChevronRight class="size-4 shrink-0 text-[var(--muted-foreground)]" />
          </a>
        )}
      </div>

      <ReaderSettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}