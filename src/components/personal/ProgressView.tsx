import { useEffect, useState } from 'preact/hooks';
import { BookOpen, Flame, History, LogIn, RefreshCw, Target } from 'lucide-preact';
import {
  activeKhatam,
  currentStreak,
  khatamJuzProgress,
  khatamPercent,
  longestStreak,
  readingDays,
  readingGoal,
  setReadingGoal,
  startNewKhatam,
  todayLog,
  todayTargetAyahs,
  type ReadingGoal,
} from '@/stores/progress';
import { useAuthGate } from '@/components/auth/LoginRequired';
import { lastRead } from '@/stores/library';
import { addDaysToDateKey, formatDateKey, TOTAL_AYAHS } from '@/lib/quran/meta';
import { Button, Card, Modal, PageHeader } from '@/components/ui/Primitives';
import { locale, t } from '@/stores/locale';
import { ProgressBar } from '@/components/ui/motion';

const DAY_SHORT_ID = ['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'] as const;

export function ProgressView() {
  const numLocale = locale.value === 'en' ? 'en-US' : 'id-ID';
  const [goalOpen, setGoalOpen] = useState(false);
  const [unit, setUnit] = useState<ReadingGoal['unit']>(readingGoal.value?.unit ?? 'ayah');
  const [amount, setAmount] = useState(readingGoal.value?.amount ?? 20);
  const [targetDate, setTargetDate] = useState(readingGoal.value?.targetDate ?? '');
  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const authGate = useAuthGate();
  const loggedIn = authGate === 'authenticated';
  const today = mounted
    ? todayLog.value
    : { date: '', ayahIds: [] as number[], ayahCount: 0, goalMet: false, updatedAt: 0 };
  const targetAyahs = mounted ? todayTargetAyahs.value : 0;
  const lr = mounted ? lastRead.value : null;
  const juzCov = khatamJuzProgress.value;
  const khatam = activeKhatam.value;
  const streak = mounted ? currentStreak.value : 0;
  const bestStreak = mounted ? longestStreak.value : 0;

  const todayKey = mounted ? formatDateKey() : '';
  const weekDays = mounted
    ? Array.from({ length: 7 }, (_, i) => {
        const key = addDaysToDateKey(todayKey, i - 6);
        const [y, m, d] = key.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const short = DAY_SHORT_ID[dt.getDay()];
        const log = readingDays.value[key];
        return {
          key,
          dayNum: String(d),
          short,
          count: log?.ayahCount ?? 0,
          met: log?.goalMet ?? false,
          isToday: i === 6,
        };
      })
    : Array.from({ length: 7 }, (_, i) => ({
        key: `slot-${i}`,
        dayNum: '—',
        short: '—',
        count: 0,
        met: false,
        isToday: i === 6,
      }));

  const history30 = mounted
    ? Object.values(readingDays.value)
        .filter((d) => d.ayahCount > 0)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 30)
    : [];

  return (
    <div class="space-y-5" data-stagger>
      <PageHeader
        title={t('page.progress.title')}
        description={t('page.progress.desc')}
      />

      {/* Hari Ini Card */}
      <Card class="p-5 sm:p-6">
        <div class="mb-4 flex items-center justify-between gap-2">
          <h2 class="text-sm font-semibold">{t('progress.today')}</h2>
          <span
            class={`inline-flex items-center gap-1 text-xs tabular-nums ${
              streak > 0
                ? 'font-semibold text-[var(--primary)]'
                : 'font-medium text-[var(--muted-foreground)]'
            }`}
          >
            <Flame class="size-3.5 text-[var(--primary)]" />
            {streak > 0 ? t('progress.streakDays', { count: streak }) : t('progress.noStreak')}
          </span>
        </div>

        <div class="flex items-center gap-4">
          <div class="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--primary)]">
            <BookOpen class="size-6" />
          </div>
          <div>
            <p class="text-lg font-bold tabular-nums">
              {t('progress.readToday', { count: today.ayahCount })}
            </p>
            <p class="text-xs text-[var(--muted-foreground)]">
              {targetAyahs > 0
                ? today.goalMet
                  ? t('progress.targetMet', { target: targetAyahs })
                  : t('progress.targetProgress', { count: today.ayahCount, target: targetAyahs })
                : t('progress.noTarget')}
            </p>
          </div>
        </div>

        <div class="mt-5 border-t border-[var(--border)] pt-4">
          <div class="flex flex-wrap gap-2">
            <Button
              size="sm"
              href={lr ? `/app/baca/${lr.surahId}?ayat=${lr.ayahNumber}` : '/app/surah'}
            >
              <BookOpen class="size-3.5" />
              {t('progress.continue')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setUnit(readingGoal.value?.unit ?? 'ayah');
                setAmount(readingGoal.value?.amount ?? 20);
                setTargetDate(readingGoal.value?.targetDate ?? '');
                setGoalOpen(true);
              }}
            >
              <Target class="size-3.5" />
              {mounted && readingGoal.value ? t('onboard.editTarget') : t('onboard.setTarget')}
            </Button>
          </div>

          {authGate === 'guest' && (
            <p class="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted-foreground)]">
              <span>{t('progress.deviceOnly')}</span>
              <a
                href="/auth/login?redirect=%2Fapp%2Fprogres"
                class="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline no-underline"
              >
                <LogIn class="size-3.5" />
                {t('auth.signInTitle')}
              </a>
            </p>
          )}
        </div>
      </Card>

      {/* 7 Hari Terakhir */}
      <Card class="p-5 sm:p-6">
        <div class="mb-4">
          <h2 class="text-sm font-semibold">{t('progress.last7')}</h2>
          {bestStreak > 0 && (
            <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
              {t('progress.longest', { count: bestStreak })}
            </p>
          )}
        </div>
        <div class="grid grid-cols-7 gap-2 text-center">
          {weekDays.map((d, idx) => (
            <div key={idx} class="flex flex-col items-center gap-1.5">
              <span class="text-[11px] text-[var(--muted-foreground)]">{d.short}</span>
              <div
                title={t('dash.barTitle', { day: d.key, count: d.count })}
                class={`flex size-10 items-center justify-center rounded-full text-xs tabular-nums ${
                  d.met
                    ? 'border-2 border-[var(--primary)] bg-[var(--primary)] font-semibold text-[var(--primary-foreground)]'
                    : d.count > 0
                      ? 'border-2 border-[var(--primary)] bg-[var(--accent)] font-semibold text-[var(--accent-foreground)]'
                      : d.isToday
                        ? 'border-2 border-[var(--primary)] bg-[var(--background)] font-semibold text-[var(--foreground)]'
                        : 'border border-[var(--border)] bg-[var(--background)] font-medium text-[var(--foreground)]'
                }`}
              >
                {d.dayNum}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Khatam 30 Juz (Hydration-safe loading / Guest prompt / Authenticated tracker) */}
      {authGate === 'loading' ? (
        <div
          key="khatam-loading"
          role="status"
          aria-busy="true"
          aria-label={t('progress.loadingKhatam')}
          class="tq-skeleton h-36 rounded-2xl"
        />
      ) : !loggedIn ? (
        <Card key="khatam-guest" class="p-5 sm:p-6">
          <h2 class="text-sm font-semibold">{t('progress.khatam')}</h2>
          <p class="mt-2 text-sm text-[var(--muted-foreground)]">
            {t('progress.khatamGuest')}
          </p>
          <div class="mt-3.5">
            <Button href="/auth/login?redirect=%2Fapp%2Fprogres" size="sm" variant="outline">
              <LogIn class="size-3.5" />
              {t('auth.signInTitle')}
            </Button>
          </div>
        </Card>
      ) : (
        <Card key="khatam-auth" class="p-5 sm:p-6">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-sm font-semibold">{t('progress.khatam')}</h2>
            <Button size="sm" variant="outline" onClick={() => setConfirmNewOpen(true)}>
              <RefreshCw class="size-3.5" />
              {t('progress.startNewKhatam')}
            </Button>
          </div>

          <div class="flex items-baseline justify-between">
            <p class="text-3xl font-bold tabular-nums text-[var(--foreground)]">
              {khatamPercent.value}%
            </p>
            <p class="text-xs text-[var(--muted-foreground)] tabular-nums">
              {t('progress.khatamCount', { read: khatam.readCount.toLocaleString(numLocale), total: TOTAL_AYAHS.toLocaleString(numLocale) })}
            </p>
          </div>

          <ProgressBar
            class="mt-2 h-2"
            value={khatamPercent.value}
            label={t('progress.khatamProgress')}
          />

          <p class="mt-2.5 text-xs text-[var(--muted-foreground)]">
            {khatam.completedAt ? t('progress.khatamDone') : t('progress.khatamStarted')}
          </p>

          <div class="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {juzCov.map((cov, idx) => {
              const state = cov >= 1 ? 'complete' : cov > 0 ? 'partial' : 'empty';
              return (
                <a
                  key={idx + 1}
                  href="/app/juz"
                  title={t('progress.juzPct', { juz: idx + 1, pct: Math.round(cov * 100) })}
                  class={`flex h-11 items-center justify-center rounded-xl border text-xs font-semibold tabular-nums no-underline ${
                    state === 'complete'
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : state === 'partial'
                        ? 'border-[var(--primary)]/50 bg-[var(--accent)] text-[var(--accent-foreground)]'
                        : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]'
                  }`}
                >
                  {idx + 1}
                </a>
              );
            })}
          </div>

          <div class="mt-3 flex flex-wrap gap-4 text-[11px] text-[var(--muted-foreground)]">
            <span class="inline-flex items-center gap-1.5">
              <span class="size-2.5 rounded-full border border-[var(--border)] bg-[var(--background)]" />
              {t('progress.legendEmpty')}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="size-2.5 rounded-full bg-[var(--accent)] border border-[var(--primary)]/50" />
              {t('progress.legendPartial')}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="size-2.5 rounded-full bg-[var(--primary)]" />
              {t('progress.legendDone')}
            </span>
          </div>
        </Card>
      )}

      {/* Riwayat 30 Hari */}
      <div>
        <h2 class="mb-3 text-sm font-semibold">{t('progress.history30')}</h2>
        {!mounted ? (
          <div
            key="history-loading"
            role="status"
            aria-busy="true"
            aria-label={t('progress.loadingHistory')}
            class="tq-skeleton h-28 rounded-2xl"
          />
        ) : history30.length === 0 ? (
          <section
            key="history-empty"
            class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-10 text-center"
          >
            <div class="mb-3 flex size-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)]">
              <History class="size-4" />
            </div>
            <p class="max-w-xs text-sm font-medium text-[var(--foreground)]">
              {t('progress.historyEmpty')}
            </p>
          </section>
        ) : (
          <Card key="history-list" class="overflow-hidden">
            <ul class="divide-y divide-[var(--border)]">
              {history30.map((d) => {
                const [y, m, day] = d.date.split('-').map(Number);
                const label = new Intl.DateTimeFormat(numLocale, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }).format(new Date(y, m - 1, day));
                return (
                  <li
                    key={d.date}
                    class="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-3 text-center text-sm"
                  >
                    <span class="text-[var(--foreground)]">{label}</span>
                    <span class="text-[var(--muted-foreground)]" aria-hidden="true">·</span>
                    <span class="whitespace-nowrap font-semibold tabular-nums text-[var(--primary)]">
                      {t('progress.ayahsRead', { count: d.ayahCount.toLocaleString(numLocale) })}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </div>

      {/* Goal Modal */}
      <Modal
        open={goalOpen}
        onClose={() => setGoalOpen(false)}
        title={t('onboard.goalTitle')}
        description={t('onboard.goalDesc')}
      >
        <div class="space-y-4 text-sm">
          <div>
            <p class="mb-1.5 text-xs font-medium text-[var(--muted-foreground)]">{t('onboard.quickPick')}</p>
            <div class="flex flex-wrap gap-1.5">
              {[
                { label: t('onboard.quick10Ayah'), u: 'ayah' as const, a: 10 },
                { label: t('onboard.quick2Page'), u: 'page' as const, a: 2 },
                { label: t('progress.quick4Page'), u: 'page' as const, a: 4 },
                { label: t('onboard.quick1Juz'), u: 'juz' as const, a: 1 },
              ].map((p) => (
                <Button
                  key={p.label}
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setUnit(p.u);
                    setAmount(p.a);
                  }}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <label class="text-xs font-medium text-[var(--muted-foreground)]">
              {t('onboard.unit')}
              <select
                id="progress-goal-unit"
                name="goalUnit"
                value={unit}
                onChange={(e) => setUnit((e.target as HTMLSelectElement).value as ReadingGoal['unit'])}
                class="mt-1 h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-2.5 text-sm text-[var(--foreground)]"
              >
                <option value="ayah">{t('onboard.unitAyah')}</option>
                <option value="page">{t('onboard.unitPage')}</option>
                <option value="juz">Juz</option>
              </select>
            </label>
            <label class="text-xs font-medium text-[var(--muted-foreground)]">
              {t('onboard.amount')}
              <input
                id="progress-goal-amount"
                name="goalAmount"
                type="number"
                min={1}
                value={amount}
                onInput={(e) => setAmount(Math.max(1, Number((e.target as HTMLInputElement).value)))}
                class="mt-1 h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] tabular-nums"
              />
            </label>
          </div>

          <label class="block text-xs font-medium text-[var(--muted-foreground)]">
            {t('onboard.targetDate')}
            <input
              id="progress-goal-date"
              name="goalTargetDate"
              type="date"
              value={targetDate}
              onInput={(e) => setTargetDate((e.target as HTMLInputElement).value)}
              class="mt-1 h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)]"
            />
          </label>

          <div class="flex justify-between pt-2">
            {readingGoal.value ? (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setReadingGoal(null);
                  setGoalOpen(false);
                }}
              >
                {t('onboard.deleteGoal')}
              </Button>
            ) : (
              <div />
            )}
            <div class="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setGoalOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setReadingGoal({ unit, amount: Math.max(1, amount), targetDate: targetDate || null });
                  setGoalOpen(false);
                }}
              >
                {t('onboard.saveGoal')}
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Confirm New Khatam */}
      <Modal
        open={confirmNewOpen}
        onClose={() => setConfirmNewOpen(false)}
        title={t('progress.confirmNewTitle')}
        description={t('progress.confirmNewDesc')}
      >
        <div class="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => setConfirmNewOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              startNewKhatam();
              setConfirmNewOpen(false);
            }}
          >
            {t('progress.confirmYes')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
