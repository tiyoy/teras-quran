import { useEffect, useState } from 'preact/hooks';
import {
  ArrowRight,
  BookHeart,
  BookOpen,
  Bookmark,
  CircleDot,
  Clock,
  Flame,
  Heart,
  Layers,
  NotebookPen,
  Play,
  Search,
  Speech,
  Star,
  TrendingUp,
} from 'lucide-preact';
import {
  fetchAyahsByGlobalIds,
  fetchQuranMeta,
  getDailyAyahGlobalId,
  type Ayah,
  type SurahMeta,
} from '@/lib/quran/api';
import { addDaysToDateKey, formatDateKey, getSurahAyahCount } from '@/lib/quran/meta';
import { formatPrayerClock, getNextPrayer, type PrayerName } from '@/lib/worship/prayer-times';
import { authUser, initAuthListener, userProfile } from '@/stores/auth';
import { favorites, isFavoriteAyah, lastRead, notes, savedSurahs, toggleFavoriteAyah } from '@/stores/library';
import { currentStreak, longestStreak, readingDays, todayLog, todayTargetAyahs } from '@/stores/progress';
import { dueHifzItems, hifzTotals } from '@/stores/hifz';
import { DEFAULT_CITY } from '@/data/cities-id';
import { userLocation, type SavedLocation } from '@/stores/location';
import { activeTasbihCounter, activeTasbihPreset, todayTasbihCount } from '@/stores/tasbih';
import { playAyah } from '@/stores/audio-player';
import { getTranslationText } from '@/stores/reader-settings';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { CountUp, ProgressBar, ProgressRing } from '@/components/ui/motion';
import { GettingStartedCard } from './GettingStartedCard';
import { locale, t } from '@/stores/locale';

const SSR_LOCATION: SavedLocation = {
  name: DEFAULT_CITY.name,
  province: DEFAULT_CITY.province,
  lat: DEFAULT_CITY.lat,
  lng: DEFAULT_CITY.lng,
  timezone: DEFAULT_CITY.timezone,
  source: 'city',
  hijriOffset: 0,
};

const PRAYER_LABEL_KEYS: Record<PrayerName, string> = {
  imsak: 'prayer.imsak',
  fajr: 'prayer.fajr',
  sunrise: 'prayer.sunrise',
  dhuhr: 'prayer.dhuhr',
  asr: 'prayer.asr',
  maghrib: 'prayer.maghrib',
  isha: 'prayer.isha',
};

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 11) return t('greeting.morning');
  if (h < 15) return t('greeting.midday');
  if (h < 18) return t('greeting.afternoon');
  return t('greeting.evening');
}

function formatCountdown(ms: number): string {
  const mins = Math.max(0, Math.floor(ms / 60_000));
  if (mins < 1) return t('dash.lessThanMinute');
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return t('dash.minutes', { m });
  if (m === 0) return t('dash.hours', { h });
  return t('dash.hoursMinutes', { h, m });
}

export function DashboardView() {
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [dailyAyah, setDailyAyah] = useState<Ayah | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    initAuthListener();
    const timer = setInterval(() => setNow(new Date()), 30_000);
    fetchQuranMeta().then((m) => setSurahs(m.surahs)).catch(() => {});
    const dailyId = getDailyAyahGlobalId();
    fetchAyahsByGlobalIds([dailyId])
      .then((list) => setDailyAyah(list[0] ?? null))
      .catch(() => {});
    return () => clearInterval(timer);
  }, []);

  const name = mounted
    ? userProfile.value?.displayName || authUser.value?.displayName || ''
    : '';
  const lr = mounted ? lastRead.value : null;
  const lrSurah = lr ? surahs.find((s) => s.id === lr.surahId) : null;
  const lrTotalAyahs = lr ? (lrSurah?.ayahCount ?? getSurahAyahCount(lr.surahId)) : 0;
  const dailySurah = dailyAyah ? surahs.find((s) => s.id === dailyAyah.surahId) : null;

  const loc = mounted ? userLocation.value : SSR_LOCATION;
  const nextPrayer = mounted ? getNextPrayer(now, loc.lat, loc.lng) : null;

  // Hydration-safe personal stats (match SSR on first pass, populate on mount)
  const todayCount = mounted ? todayLog.value.ayahCount : 0;
  const todayGoalMet = mounted ? todayLog.value.goalMet : false;
  const targetAyahs = mounted ? todayTargetAyahs.value : 0;
  const streakVal = mounted ? currentStreak.value : 0;
  const bestStreakVal = mounted ? longestStreak.value : 0;
  const dueHifzCount = mounted ? dueHifzItems.value.length : 0;
  const hifzAyahTotal = mounted ? hifzTotals.value.ayahs : 0;
  const favCount = mounted ? favorites.value.length : 0;
  const notesCount = mounted ? notes.value.length : 0;
  const savedSurahsCount = mounted ? savedSurahs.value.length : 0;
  const tasbihToday = mounted ? todayTasbihCount.value : 0;
  const tasbihPreset = mounted
    ? activeTasbihPreset.value
    : { id: 'subhanallah', title: 'Subhanallah', arabic: 'سُبْحَانَ اللّٰهِ', target: 33 };
  const tasbihCount = mounted ? activeTasbihCounter.value.count : 0;

  // 7-day reading chart data
  const todayKey = mounted ? formatDateKey(now) : '';
  const last7 = mounted
    ? Array.from({ length: 7 }, (_, i) => {
        const key = addDaysToDateKey(todayKey, i - 6);
        const [y, m, d] = key.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const dayLabel = new Intl.DateTimeFormat(locale.value === 'en' ? 'en-US' : 'id-ID', {
          weekday: 'short',
        }).format(dt);
        const log = readingDays.value[key];
        return { key, dayLabel, count: log?.ayahCount ?? 0, met: log?.goalMet ?? false, isToday: i === 6 };
      })
    : Array.from({ length: 7 }, (_, i) => ({
        key: `slot-${i}`,
        dayLabel: '—',
        count: 0,
        met: false,
        isToday: i === 6,
      }));
  const max7 = Math.max(10, ...last7.map((d) => d.count));
  const sum7 = last7.reduce((acc, d) => acc + d.count, 0);

  return (
    <div class="space-y-6" data-stagger>
      {/* Header Greeting */}
      <div>
        <h1 class="text-2xl font-bold tracking-tight">
          {mounted ? getGreeting() : t('dash.assalam')}
          {name ? `, ${name}` : ''}
        </h1>
        <p class="mt-0.5 text-sm text-[var(--muted-foreground)]">
          {t('dash.blessing')}
        </p>
      </div>

      {/* Onboarding Checklist above Continue / Start Reading */}
      <GettingStartedCard />

      {/* Continue Reading / Quick Start */}
      {lr ? (
        <Card key="dash-continue" class="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div class="flex items-start gap-3.5">
            <div class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
              <Bookmark class="size-5" />
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                {t('dash.continue')}
              </p>
              <p class="mt-0.5 text-lg font-bold tabular-nums text-[var(--foreground)]">
                {t('dash.surahVerse', {
                  surah: lrSurah?.name ?? t('common.surah', { number: lr.surahId }),
                  ayah: lr.ayahNumber,
                })}
                {lrTotalAyahs > 0 ? ` ${t('dash.ofTotal', { total: lrTotalAyahs })}` : ''}
              </p>
              <p class="text-xs text-[var(--muted-foreground)] tabular-nums">
                {t('dash.juzPage', { juz: lr.juz, page: lr.page })}
              </p>
            </div>
          </div>
          <Button href={`/app/baca/${lr.surahId}?ayat=${lr.ayahNumber}`} size="sm">
            {t('dash.continueHere')}
            <ArrowRight class="size-3.5" />
          </Button>
        </Card>
      ) : (
        <Card key="dash-start" class="p-5">
          <p class="text-sm font-semibold">{t('common.startReading')}</p>
          <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
            {t('dash.startHint')}
          </p>
          <div class="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" href="/app/baca/1">Al-Fatihah</Button>
            <Button size="sm" variant="secondary" href="/app/baca/36">Yasin</Button>
            <Button size="sm" variant="secondary" href="/app/baca/67">Al-Mulk</Button>
            <Button size="sm" variant="secondary" href="/app/baca/78">Juz 30</Button>
            <Button size="sm" variant="outline" href="/app/surah">{t('dash.allSurahs')}</Button>
          </div>
        </Card>
      )}

      {/* 4 Today Summary Cards */}
      <div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <a href="/app/progres" class="no-underline">
          <Card interactive class="h-full p-4 hover:border-[var(--primary)]">
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>{t('dash.todayReading')}</span>
              <TrendingUp class="size-4 text-[var(--primary)]" />
            </div>
            <p class="mt-2 text-2xl font-bold tabular-nums text-[var(--foreground)]">
              <CountUp value={todayCount} />
              <span class="ml-1 text-xs font-normal text-[var(--muted-foreground)]">
                {targetAyahs > 0 ? t('dash.ofTargetAyat', { target: targetAyahs }) : t('dash.ayatWord')}
              </span>
            </p>
            <p class="mt-1 text-xs text-[var(--muted-foreground)]">
              {todayGoalMet
                ? t('dash.goalMet')
                : targetAyahs > 0
                  ? t('dash.remaining', { count: Math.max(0, targetAyahs - todayCount) })
                  : t('dash.noTarget')}
            </p>
            {targetAyahs > 0 && (
              <ProgressBar
                class="mt-2.5"
                value={todayCount}
                max={targetAyahs}
                trackClass="h-1.5 rounded-full bg-[var(--muted)]"
                fillClass={todayGoalMet ? 'bg-[var(--success)]' : 'bg-[var(--primary)]'}
                label={t('dash.todayProgress')}
              />
            )}
          </Card>
        </a>

        <a href="/app/progres" class="no-underline">
          <Card interactive class="h-full p-4 hover:border-[var(--primary)]">
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>{t('dash.streak')}</span>
              <Flame class="size-4 text-[var(--primary)]" />
            </div>
            <p class="mt-2 text-2xl font-bold tabular-nums text-[var(--foreground)]">
              <CountUp value={streakVal} />
              <span class="ml-1 text-xs font-normal text-[var(--muted-foreground)]">{t('dash.dayUnit')}</span>
            </p>
            <p class="mt-1 text-xs text-[var(--muted-foreground)]">
              {t('dash.longest', { count: bestStreakVal })}
            </p>
          </Card>
        </a>

        <a href="/app/hafalan" class="no-underline">
          <Card interactive class="h-full p-4 hover:border-[var(--primary)]">
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>{dueHifzCount > 0 ? t('dash.reviewToday') : t('dash.hifzTitle')}</span>
              <BookHeart class="size-4 text-[var(--primary)]" />
            </div>
            <p class="mt-2 text-2xl font-bold tabular-nums text-[var(--foreground)]">
              <CountUp value={dueHifzCount > 0 ? dueHifzCount : hifzAyahTotal} />
              <span class="ml-1 text-xs font-normal text-[var(--muted-foreground)]">
                {dueHifzCount > 0 ? t('dash.due') : t('dash.ayahMemorized')}
              </span>
            </p>
            <p class="mt-1 text-xs text-[var(--muted-foreground)]">
              {dueHifzCount > 0
                ? t('dash.readyReview')
                : hifzAyahTotal > 0
                  ? t('dash.noReview')
                  : t('dash.markMemorized')}
            </p>
          </Card>
        </a>

        <a href="/app/sholat" class="no-underline">
          <Card interactive class="h-full p-4 hover:border-[var(--primary)]">
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>{t('dash.nextPrayer')}</span>
              <Clock class="size-4 text-[var(--primary)]" />
            </div>
            <p class="mt-2 flex flex-wrap items-baseline gap-x-1.5 text-2xl font-bold tabular-nums text-[var(--foreground)]">
              <span>{nextPrayer ? t(PRAYER_LABEL_KEYS[nextPrayer.name]) : '—'}</span>
              <span class="text-base font-semibold text-[var(--primary)]">
                {nextPrayer ? formatPrayerClock(nextPrayer.time, loc.timezone) : '--:--'}
              </span>
            </p>
            <p class="mt-1 truncate text-xs text-[var(--muted-foreground)]">
              {nextPrayer ? (
                <>
                  <span key={formatCountdown(nextPrayer.diffMs)} class="tq-tick inline-block">
                    {t('dash.within', { time: formatCountdown(nextPrayer.diffMs) })}
                  </span>
                  { ` · ${loc.name}` }
                </>
              ) : (
                loc.name
              )}
            </p>
          </Card>
        </a>
      </div>

      {/* 7-Day Activity + Tasbih Quick Card */}
      <div class="grid gap-4 lg:grid-cols-12">
        <Card class="p-5 lg:col-span-7">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-sm font-semibold">{t('dash.thisWeek')}</h2>
              <p class="text-xs text-[var(--muted-foreground)]">
                {sum7 > 0 ? t('dash.weekSum', { count: sum7 }) : t('dash.weekEmpty')}
              </p>
            </div>
            <a href="/app/progres" class="text-xs font-semibold text-[var(--primary)] hover:underline">
              {t('dash.detail')}
            </a>
          </div>
          <div class="grid h-28 grid-cols-7 items-end gap-2">
            {last7.map((d, idx) => {
              const pct = Math.max(8, Math.round((d.count / max7) * 100));
              return (
                <div key={idx} class="flex h-full flex-col items-center justify-end gap-1.5">
                  <div class="flex w-full flex-1 items-end">
                    <div
                      title={t('dash.barTitle', { day: d.dayLabel, count: d.count })}
                      style={{ height: d.count > 0 ? `${pct}%` : '6px', animationDelay: `${idx * 45}ms` }}
                      class={`tq-bar w-full rounded-t-md ${
                        d.met
                          ? 'bg-[var(--primary)]'
                          : d.count > 0
                            ? 'bg-[var(--primary)]/45'
                            : 'bg-[var(--muted)]'
                      }`}
                    />
                  </div>
                  <span
                    class={`text-[11px] ${
                      d.isToday
                        ? 'font-bold text-[var(--primary)]'
                        : 'text-[var(--muted-foreground)]'
                    }`}
                  >
                    {d.dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card class="flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div class="flex items-center justify-between">
              <Badge variant="primary">
                <CircleDot class="size-3" />
                {t('dash.tasbihBadge')}
              </Badge>
              <span class="text-xs text-[var(--muted-foreground)] tabular-nums">
                {t('dash.tasbihToday')} <CountUp value={tasbihToday} />×
              </span>
            </div>
            <p class="mt-3 text-base font-bold text-[var(--foreground)]">
              {tasbihPreset.title}
            </p>
            {tasbihPreset.arabic && (
              <p class="quran-text mt-1 text-right text-xl text-[var(--primary)]" dir="rtl" lang="ar">
                {tasbihPreset.arabic}
              </p>
            )}
            <div class="mt-3 flex items-center gap-3">
              <ProgressRing
                value={tasbihCount}
                max={tasbihPreset.target > 0 ? tasbihPreset.target : Math.max(tasbihCount, 1)}
                size={38}
                stroke={3.5}
                label={t('dash.ringLabel')}
              />
              <p class="min-w-0 text-xs text-[var(--muted-foreground)] tabular-nums">
                {t('dash.activeCount')} <CountUp value={tasbihCount} />
                {tasbihPreset.target > 0 ? ` / ${tasbihPreset.target}` : ` ${t('dash.noLimit')}`}
              </p>
            </div>
          </div>
          <Button href="/app/tasbih" size="sm" variant="secondary" class="mt-4 w-full">
            {t('dash.continueDhikr')}
            <ArrowRight class="size-3.5" />
          </Button>
        </Card>
      </div>

      {/* Daily Ayah */}
      {dailyAyah && dailySurah && (
        <Card class="p-5 sm:p-6">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                {t('dash.dailyAyah')}
              </p>
              <p class="text-xs text-[var(--muted-foreground)]">
                {t('dash.surahVerse', { surah: dailySurah.name, ayah: dailyAyah.n })}
              </p>
            </div>
            <div class="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() => playAyah(dailyAyah, [dailyAyah], dailySurah.name)}
              >
                <Play class="size-3.5" />
                {t('dash.play')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toggleFavoriteAyah(dailyAyah.i, dailyAyah.surahId, dailyAyah.n)}
                aria-label={
                  isFavoriteAyah(dailyAyah.i) ? t('ayah.unfavorite') : t('ayah.favorite')
                }
                title={isFavoriteAyah(dailyAyah.i) ? t('ayah.unfavorite') : t('ayah.favorite')}
                aria-pressed={isFavoriteAyah(dailyAyah.i)}
              >
                <Heart
                  class={`size-3.5 ${
                    isFavoriteAyah(dailyAyah.i) ? 'fill-current text-[var(--destructive)]' : ''
                  }`}
                />
              </Button>
              <Button size="sm" href={`/app/baca/${dailyAyah.surahId}?ayat=${dailyAyah.n}`}>
                {t('dash.open')}
              </Button>
            </div>
          </div>
          <p class="quran-text text-right text-2xl text-[var(--foreground)] sm:text-3xl" dir="rtl" lang="ar">
            {dailyAyah.ar}
          </p>
          <p class="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
            {getTranslationText(dailyAyah)}
          </p>
        </Card>
      )}

      {/* Personal & Explore Quick Links */}
      <div class="grid gap-4 sm:grid-cols-2">
        <Card class="p-5">
          <h2 class="mb-3 text-sm font-semibold">{t('dash.mine')}</h2>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <a
              href="/app/favorit"
              class="tq-lift tq-press flex items-center justify-between rounded-xl border border-[var(--border)] p-3 text-[var(--foreground)] hover:border-[var(--primary)] no-underline"
            >
              <span class="flex items-center gap-2 font-medium">
                <Heart class="size-4 text-[var(--primary)]" /> {t('dash.favorites')}
              </span>
              <span class="font-semibold tabular-nums text-[var(--muted-foreground)]">
                <CountUp value={favCount} />
              </span>
            </a>
            <a
              href="/app/catatan"
              class="tq-lift tq-press flex items-center justify-between rounded-xl border border-[var(--border)] p-3 text-[var(--foreground)] hover:border-[var(--primary)] no-underline"
            >
              <span class="flex items-center gap-2 font-medium">
                <NotebookPen class="size-4 text-[var(--primary)]" /> {t('nav.notes')}
              </span>
              <span class="font-semibold tabular-nums text-[var(--muted-foreground)]">
                <CountUp value={notesCount} />
              </span>
            </a>
            <a
              href="/app/surah-pilihan"
              class="tq-lift tq-press flex items-center justify-between rounded-xl border border-[var(--border)] p-3 text-[var(--foreground)] hover:border-[var(--primary)] no-underline"
            >
              <span class="flex items-center gap-2 font-medium">
                <Star class="size-4 text-[var(--primary)]" /> {t('nav.savedSurahs')}
              </span>
              <span class="font-semibold tabular-nums text-[var(--muted-foreground)]">
                <CountUp value={savedSurahsCount} />
              </span>
            </a>
            <a
              href="/app/hafalan"
              class="tq-lift tq-press flex items-center justify-between rounded-xl border border-[var(--border)] p-3 text-[var(--foreground)] hover:border-[var(--primary)] no-underline"
            >
              <span class="flex items-center gap-2 font-medium">
                <BookHeart class="size-4 text-[var(--primary)]" /> {t('nav.hifz')}
              </span>
              <span class="font-semibold tabular-nums text-[var(--muted-foreground)]">
                <CountUp value={hifzAyahTotal} />
              </span>
            </a>
          </div>
        </Card>

        <Card class="p-5">
          <h2 class="mb-3 text-sm font-semibold">{t('dash.explore')}</h2>
          <div class="grid grid-cols-2 gap-2 text-xs">
            {[
              { href: '/app/surah', label: t('dash.card114'), icon: BookOpen },
              { href: '/app/juz', label: t('dash.cardJuz'), icon: Layers },
              { href: '/app/tajwid', label: t('dash.cardTajwid'), icon: Speech },
              { href: '/app/cari', label: t('dash.cardSearch'), icon: Search },
            ].map((it) => {
              const Icon = it.icon;
              return (
                <a
                  key={it.href}
                  href={it.href}
                  class="tq-lift tq-press flex items-center gap-2 rounded-xl border border-[var(--border)] p-3 font-medium text-[var(--foreground)] hover:border-[var(--primary)] no-underline"
                >
                  <Icon class="size-4 text-[var(--primary)]" />
                  {it.label}
                </a>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
