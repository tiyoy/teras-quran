import { useEffect, useMemo, useState } from 'preact/hooks';
import { Clock, Moon, Sun, Sunrise, Sunset } from 'lucide-preact';
import {
  computeDailyPrayerTimes,
  computeMonthlyPrayerTimes,
  formatPrayerClock,
  getNextPrayer,
  type PrayerName,
} from '@/lib/worship/prayer-times';
import { formatHijriDate, getRamadanStatus, HIJRI_OFFSETS } from '@/lib/worship/hijri';
import { DEFAULT_CITY } from '@/data/cities-id';
import { setHijriOffset, userLocation, type SavedLocation } from '@/stores/location';
import { Button, Card, PageHeader } from '@/components/ui/Primitives';
import { locale, t } from '@/stores/locale';
import { LocationBar } from './LocationBar';

const SSR_LOCATION: SavedLocation = {
  name: DEFAULT_CITY.name,
  province: DEFAULT_CITY.province,
  lat: DEFAULT_CITY.lat,
  lng: DEFAULT_CITY.lng,
  timezone: DEFAULT_CITY.timezone,
  source: 'city',
  hijriOffset: 0,
};

const PRAYER_META: Array<{ key: PrayerName; labelKey: string; icon: typeof Sun }> = [
  { key: 'imsak', labelKey: 'prayer.imsak', icon: Moon },
  { key: 'fajr', labelKey: 'prayer.fajr', icon: Sunrise },
  { key: 'sunrise', labelKey: 'prayer.sunrise', icon: Sun },
  { key: 'dhuhr', labelKey: 'prayer.dhuhr', icon: Sun },
  { key: 'asr', labelKey: 'prayer.asr', icon: Sun },
  { key: 'maghrib', labelKey: 'prayer.maghrib', icon: Sunset },
  { key: 'isha', labelKey: 'prayer.isha', icon: Moon },
];

const DAY_SHORT_KEYS = ['day.sun', 'day.mon', 'day.tue', 'day.wed', 'day.thu', 'day.fri', 'day.sat'] as const;

function formatCountdown(ms: number): string {
  const totalMin = Math.max(0, Math.floor(ms / 60_000));
  if (totalMin < 1) return t('prayer.lessThanMinute');
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return t('prayer.minutes', { m });
  if (m === 0) return t('prayer.hours', { h });
  return t('prayer.hoursMinutes', { h, m });
}

export function PrayerTimesView() {
  const numLocale = locale.value === 'en' ? 'en-US' : 'id-ID';
  const [now, setNow] = useState(() => new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  const loc = mounted ? userLocation.value : SSR_LOCATION;
  const today = useMemo(
    () => (mounted ? computeDailyPrayerTimes(now, loc.lat, loc.lng) : null),
    [mounted, now.toDateString(), loc.lat, loc.lng]
  );
  const next = mounted ? getNextPrayer(now, loc.lat, loc.lng) : null;
  const monthRows = useMemo(
    () => (mounted ? computeMonthlyPrayerTimes(now.getFullYear(), now.getMonth(), loc.lat, loc.lng) : []),
    [mounted, now.getFullYear(), now.getMonth(), loc.lat, loc.lng]
  );

  const hijriToday = mounted ? formatHijriDate(now, loc.hijriOffset, 'id', loc.timezone, 'long') : '—';
  const ramadan = mounted ? getRamadanStatus(now, loc.hijriOffset, loc.timezone) : null;
  const nextLabelKey = PRAYER_META.find((p) => p.key === next?.name)?.labelKey;
  const nextLabel = nextLabelKey ? t(nextLabelKey) : (next?.name ?? '—');
  const todayNum = mounted ? now.getDate() : -1;

  return (
    <div class="space-y-5">
      <PageHeader
        title={t('page.prayer.title')}
        description={t('page.prayer.desc')}
      />

      <LocationBar />

      {/* Next Prayer + Hijri Date */}
      <div class="grid gap-4 sm:grid-cols-2">
        <Card class="p-5">
          <div class="flex items-center justify-between">
            <p class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              {t('prayer.nextPrayer')}
            </p>
            <Clock class="size-4 text-[var(--primary)]" />
          </div>
          <p class="mt-2 text-3xl font-bold tracking-tight tabular-nums">
            {next ? `${nextLabel} · ${formatPrayerClock(next.time, loc.timezone)}` : '— · --:--'}
          </p>
          <p class="mt-1 text-xs text-[var(--muted-foreground)]">
            {next
              ? t('prayer.countdown', { label: next.isTomorrow ? t('prayer.tomorrowPrefix', { label: nextLabel }) : nextLabel, time: formatCountdown(next.diffMs) })
              : t('prayer.calculating')}
          </p>
        </Card>

        <Card class="p-5">
          <p class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            {t('prayer.hijriDate')}
          </p>
          <p class="mt-2 text-xl font-bold tracking-tight">{hijriToday}</p>
          {ramadan && (
            <p class="mt-1 text-xs font-medium text-[var(--gold-ink)] dark:text-[var(--gold)]">
              {ramadan.kind === 'during'
                ? t('prayer.ramadanDay', { day: ramadan.day, year: ramadan.year })
                : ramadan.days === 1
                  ? t('prayer.ramadanTomorrow', { year: ramadan.year })
                  : t('prayer.ramadanCountdown', { days: ramadan.days, year: ramadan.year })}
            </p>
          )}
          <div class="mt-3 flex flex-wrap items-center gap-1">
            <span class="mr-1 text-[11px] text-[var(--muted-foreground)]">{t('prayer.hijriCorrection')}</span>
            {HIJRI_OFFSETS.map((off) => (
              <Button
                key={off}
                size="sm"
                variant={loc.hijriOffset === off ? 'primary' : 'outline'}
                class="h-6 px-2 text-[11px] tabular-nums"
                onClick={() => setHijriOffset(off)}
              >
                {off > 0 ? `+${off}` : off}
              </Button>
            ))}
          </div>
        </Card>
      </div>

      {/* Today's 7 Times */}
      <Card class="p-5">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <h2 class="text-sm font-semibold">{t('prayer.todaySchedule')}</h2>
          <span class="text-xs text-[var(--muted-foreground)]">
            {mounted ? new Intl.DateTimeFormat(numLocale, { dateStyle: 'full' }).format(now) : '—'}
          </span>
        </div>
        <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {PRAYER_META.map((item) => {
            const Icon = item.icon;
            const isNext = Boolean(next && !next.isTomorrow && next.name === item.key);
            return (
              <div
                key={item.key}
                class={`flex min-w-0 flex-col justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 ${
                  isNext
                    ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                    : 'border-[var(--border)] bg-[var(--background)]'
                }`}
              >
                {isNext && (
                  <span class="inline-flex w-fit items-center rounded bg-[var(--primary)]/15 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[var(--primary)]">
                    Berikutnya
                  </span>
                )}
                <div class="flex min-w-0 items-center justify-between gap-2">
                  <div class="flex min-w-0 items-center gap-2.5">
                    <Icon
                      class={`size-4 shrink-0 ${
                        isNext ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'
                      }`}
                    />
                    <p class="truncate text-sm font-medium leading-tight">{t(item.labelKey)}</p>
                  </div>
                  <span class="shrink-0 text-sm font-bold tabular-nums">
                    {today ? formatPrayerClock(today[item.key], loc.timezone) : '--:--'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Monthly Table */}
      <Card class="overflow-hidden">
        <div class="border-b border-[var(--border)] px-5 py-4">
          <h2 class="text-sm font-semibold">
            {t('prayer.monthSchedule', { month: mounted ? new Intl.DateTimeFormat(numLocale, { month: 'long', year: 'numeric' }).format(now) : '' })}
          </h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[640px] table-fixed text-xs">
            <colgroup>
              <col class="w-[16%]" />
              <col class="w-[12%]" />
              <col class="w-[12%]" />
              <col class="w-[12%]" />
              <col class="w-[12%]" />
              <col class="w-[12%]" />
              <col class="w-[12%]" />
              <col class="w-[12%]" />
            </colgroup>
            <thead class="border-b border-[var(--border)] bg-[var(--muted)]/60 text-[var(--muted-foreground)]">
              <tr>
                <th class="py-2.5 pl-5 pr-3 text-left font-semibold">{t('prayer.colDate')}</th>
                <th class="px-2 py-2.5 text-center font-semibold">{t('prayer.imsak')}</th>
                <th class="px-2 py-2.5 text-center font-semibold">{t('prayer.fajr')}</th>
                <th class="px-2 py-2.5 text-center font-semibold">{t('prayer.sunrise')}</th>
                <th class="px-2 py-2.5 text-center font-semibold">{t('prayer.dhuhr')}</th>
                <th class="px-2 py-2.5 text-center font-semibold">{t('prayer.asr')}</th>
                <th class="px-2 py-2.5 text-center font-semibold">{t('prayer.maghrib')}</th>
                <th class="py-2.5 pl-2 pr-5 text-center font-semibold">{t('prayer.isha')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              {monthRows.map((row) => {
                const dayNum = row.date.getDate();
                const isToday = dayNum === todayNum;
                return (
                  <tr
                    key={row.date.toISOString()}
                    class={
                      isToday
                        ? 'bg-[var(--accent)] font-semibold text-[var(--accent-foreground)]'
                        : 'transition-colors hover:bg-[var(--muted)]/40'
                    }
                  >
                    <td class="whitespace-nowrap py-2.5 pl-5 pr-3 text-left">
                      <span class="inline-flex items-center gap-2">
                        <span class="inline-block w-5 font-mono font-medium tabular-nums">
                          {String(dayNum).padStart(2, '0')}
                        </span>
                        <span
                          class={
                            isToday
                              ? 'text-[var(--accent-foreground)]'
                              : 'text-[var(--muted-foreground)]'
                          }
                        >
                          {t(DAY_SHORT_KEYS[row.date.getDay()])}
                        </span>
                      </span>
                    </td>
                    <td class="whitespace-nowrap px-2 py-2.5 text-center font-mono tabular-nums tracking-tight">
                      {formatPrayerClock(row.imsak, loc.timezone)}
                    </td>
                    <td class="whitespace-nowrap px-2 py-2.5 text-center font-mono tabular-nums tracking-tight">
                      {formatPrayerClock(row.fajr, loc.timezone)}
                    </td>
                    <td class="whitespace-nowrap px-2 py-2.5 text-center font-mono tabular-nums tracking-tight">
                      {formatPrayerClock(row.sunrise, loc.timezone)}
                    </td>
                    <td class="whitespace-nowrap px-2 py-2.5 text-center font-mono tabular-nums tracking-tight">
                      {formatPrayerClock(row.dhuhr, loc.timezone)}
                    </td>
                    <td class="whitespace-nowrap px-2 py-2.5 text-center font-mono tabular-nums tracking-tight">
                      {formatPrayerClock(row.asr, loc.timezone)}
                    </td>
                    <td class="whitespace-nowrap px-2 py-2.5 text-center font-mono tabular-nums tracking-tight">
                      {formatPrayerClock(row.maghrib, loc.timezone)}
                    </td>
                    <td class="whitespace-nowrap py-2.5 pl-2 pr-5 text-center font-mono tabular-nums tracking-tight">
                      {formatPrayerClock(row.isha, loc.timezone)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <p class="text-xs leading-relaxed text-[var(--muted-foreground)]">
        {t('prayer.methodNote')}
      </p>
    </div>
  );
}
