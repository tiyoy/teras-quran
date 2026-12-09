import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  BookHeart,
  BookOpen,
  Eye,
  Layers,
  Play,
  Repeat,
  Trash2,
} from 'lucide-preact';
import {
  dueHifzItems,
  hifzItems,
  hifzJuzProgress,
  hifzSurahProgress,
  hifzTotals,
  importBulkHifz,
  removeHifzItem,
  reviewHifzItem,
  weakHifzItems,
} from '@/stores/hifz';
import { getHifzStrength, type HifzItem, type HifzRating } from '@/lib/hifz/sm2';
import { fetchQuranMeta, fetchSurahAyahs, type Ayah, type SurahMeta } from '@/lib/quran/api';
import { playAyah } from '@/stores/audio-player';
import { showToast } from '@/stores/toast';
import { AuthGateSkeleton, LoginRequired, useAuthGate } from '@/components/auth/LoginRequired';
import { Badge, Button, Card, EmptyState, Modal, PageHeader } from '@/components/ui/Primitives';
import { t } from '@/stores/locale';
import { Segmented } from '@/components/ui/motion';

const STRENGTH_META = {
  weak: { label: 'Lemah', variant: 'destructive' as const },
  fair: { label: 'Cukup', variant: 'gold' as const },
  strong: { label: 'Kuat', variant: 'success' as const },
};

export function HifzView() {
  const gate = useAuthGate();
  const loggedIn = gate === 'authenticated';
  const [tab, setTab] = useState<'today' | 'all' | 'progress'>('today');
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [weakOnly, setWeakOnly] = useState(false);

  // Bulk import dialog
  const [importOpen, setImportOpen] = useState(false);
  const [importKind, setImportKind] = useState<'surah' | 'juz'>('surah');
  const [importId, setImportId] = useState(114);

  // Murajaah review modal
  const [reviewQueue, setReviewQueue] = useState<HifzItem[]>([]);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewAyahs, setReviewAyahs] = useState<Ayah[]>([]);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!loggedIn) return;
    fetchQuranMeta().then((m) => setSurahs(m.surahs)).catch(() => {});
  }, [loggedIn]);

  const surahMap = useMemo(() => new Map(surahs.map((s) => [s.id, s])), [surahs]);
  const activeReview = reviewQueue[reviewIdx] ?? null;

  useEffect(() => {
    if (!activeReview) {
      setReviewAyahs([]);
      return;
    }
    setRevealed(false);
    fetchSurahAyahs(activeReview.surahId)
      .then((list) =>
        setReviewAyahs(
          list.filter((a) => a.n >= activeReview.fromAyah && a.n <= activeReview.toAyah)
        )
      )
      .catch(() => setReviewAyahs([]));
  }, [activeReview?.id]);

  function startReviewSession(items: HifzItem[]) {
    if (!items.length) return;
    setReviewQueue(items);
    setReviewIdx(0);
  }

  function submitRating(rating: HifzRating) {
    if (!activeReview) return;
    const updated = reviewHifzItem(activeReview.id, rating);
    const sName = surahMap.get(activeReview.surahId)?.name ?? t('common.surah', { number: activeReview.surahId });
    if (updated) {
      showToast(`${sName} ${updated.fromAyah}–${updated.toAyah}: murajaah berikutnya ${updated.dueDate}.`);
    }
    if (reviewIdx + 1 < reviewQueue.length) {
      setReviewIdx((i) => i + 1);
    } else {
      setReviewQueue([]);
      showToast(t('hifz.reviewDone'), { variant: 'success' });
    }
  }

  const allItems = weakOnly ? weakHifzItems.value : hifzItems.value;
  const due = dueHifzItems.value;
  const totals = hifzTotals.value;

  if (gate !== 'authenticated') {
    return (
      <div>
        <PageHeader
          title={t('page.hifz.title')}
          description={t('page.hifz.desc')}
          actions={
            <Button size="sm" variant="outline" href="/app/sambung-ayat">
              <Repeat class="size-3.5" />
              {t('hifz.practiceSambung')}
            </Button>
          }
        />
        {gate === 'loading' ? (
          <AuthGateSkeleton />
        ) : (
          <LoginRequired description={t('hifz.loginHint')} />
        )}
      </div>
    );
  }

  return (
    <div data-stagger>
      <PageHeader
        title={t('page.hifz.title')}
        description={t('page.hifz.desc')}
        actions={
          <>
            <Button size="sm" variant="outline" href="/app/sambung-ayat">
              <Repeat class="size-3.5" />
              {t('hifz.practiceSambung')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setImportOpen(true)}>
              <Layers class="size-3.5" />
              {t('hifz.markSurahJuz')}
            </Button>
          </>
        }
      />

      {/* 3 Tabs */}
      <Segmented
        class="mb-6"
        variant="fill"
        ariaLabel={t('hifz.filterAria')}
        value={tab}
        onChange={(next) => setTab(next)}
        items={[
          { id: 'today', label: t('hifz.tabToday', { count: due.length }) },
          { id: 'all', label: t('hifz.tabAll', { count: hifzItems.value.length }) },
          { id: 'progress', label: t('hifz.tabProgress') },
        ]}
      />

      {/* TAB: HARI INI */}
      {tab === 'today' &&
        (hifzItems.value.length === 0 ? (
          <EmptyState
            icon={<BookHeart class="size-5" />}
            title={t('hifz.emptyTitle')}
            description={t('hifz.emptyDesc')}
            action={
              <>
                <Button href="/app/surah" size="sm">
                  <BookOpen class="size-4" />
                  {t('hifz.openQuran')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setImportOpen(true)}>
                  <Layers class="size-4" />
                  {t('hifz.markSurahJuz')}
                </Button>
              </>
            }
          />
        ) : due.length === 0 ? (
          <EmptyState
            icon={<BookHeart class="size-5" />}
            title={t('hifz.noReviewTitle')}
            description={t('hifz.noReviewDesc')}
          />
        ) : (
          <div class="space-y-4">
            <Card class="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p class="text-sm font-semibold">{t('hifz.dueToday', { count: due.length })}</p>
                <p class="text-xs text-[var(--muted-foreground)]">
                  {t('hifz.dueTodayHint')}
                </p>
              </div>
              <Button size="sm" onClick={() => startReviewSession(due)}>
                {t('hifz.startReview')}
              </Button>
            </Card>

            <div class="space-y-2.5">
              {due.map((it) => {
                const sName = surahMap.get(it.surahId)?.name ?? t('common.surah', { number: it.surahId });
                const st = STRENGTH_META[getHifzStrength(it)];
                return (
                  <Card key={it.id} class="flex items-center justify-between gap-3 p-4">
                    <div>
                      <div class="flex flex-wrap items-center gap-2">
                        <p class="text-sm font-semibold">
                          {sName} · {t('hifz.verse')} {it.fromAyah}
                          {it.toAyah > it.fromAyah ? `–${it.toAyah}` : ''}
                        </p>
                        <Badge variant={st.variant}>{st.label}</Badge>
                      </div>
                      <p class="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                        {t('hifz.itemMeta', { count: it.ayahCount, date: it.dueDate })}
                      </p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => startReviewSession([it])}>
                      Murajaah
                    </Button>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}

      {/* TAB: SEMUA */}
      {tab === 'all' && (
        <div class="space-y-4">
          <label for="hifz-weak-only" class="inline-flex items-center gap-2 text-xs font-medium text-[var(--foreground)] cursor-pointer">
            <input
              id="hifz-weak-only"
              name="weakOnly"
              type="checkbox"
              checked={weakOnly}
              onChange={(e) => setWeakOnly((e.target as HTMLInputElement).checked)}
            />
            {t('hifz.weakOnly')}
          </label>

          {allItems.length === 0 ? (
            <EmptyState
              icon={<BookHeart class="size-5" />}
              title={weakOnly ? t('hifz.weakEmpty') : t('hifz.emptyTitle')}
              description={
                weakOnly ? t('hifz.weakEmptyDesc') : t('hifz.allEmptyDesc')
              }
            />
          ) : (
            <div class="space-y-2.5">
              {allItems.map((it) => {
                const sName = surahMap.get(it.surahId)?.name ?? t('common.surah', { number: it.surahId });
                const st = STRENGTH_META[getHifzStrength(it)];
                return (
                  <Card key={it.id} class="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <div class="flex items-center gap-2">
                        <p class="text-sm font-semibold">
                          {sName} · {t('hifz.verse')} {it.fromAyah}
                          {it.toAyah > it.fromAyah ? `–${it.toAyah}` : ''}
                        </p>
                        <Badge variant={st.variant}>{st.label}</Badge>
                      </div>
                      <p class="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                        {it.ayahCount} ayat · Murajaah berikutnya {it.dueDate} · Interval {it.interval} hari
                      </p>
                    </div>
                    <div class="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => startReviewSession([it])}>
                        {t('hifz.review')}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={t('hifz.deleteAria')}
                        onClick={() => removeHifzItem(it.id)}
                      >
                        <Trash2 class="size-4 text-[var(--destructive)]" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: PROGRES */}
      {tab === 'progress' && (
        <div class="space-y-5">
          <div class="grid grid-cols-3 gap-3">
            <Card class="p-4 text-center">
              <p class="text-2xl font-bold tabular-nums text-[var(--primary)]">{totals.ayahs}</p>
              <p class="text-xs text-[var(--muted-foreground)]">{t('hifz.statAyahs')}</p>
            </Card>
            <Card class="p-4 text-center">
              <p class="text-2xl font-bold tabular-nums text-[var(--primary)]">{totals.surahs}</p>
              <p class="text-xs text-[var(--muted-foreground)]">{t('hifz.statSurahs')}</p>
            </Card>
            <Card class="p-4 text-center">
              <p class="text-2xl font-bold tabular-nums text-[var(--primary)]">{totals.juz}</p>
              <p class="text-xs text-[var(--muted-foreground)]">{t('hifz.statJuz')}</p>
            </Card>
          </div>

          <Card class="p-5">
            <h3 class="mb-3 text-sm font-semibold">{t('hifz.progressPerJuz')}</h3>
            <div class="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {hifzJuzProgress.value.map((cov, idx) => (
                <div
                  key={idx + 1}
                  title={`Juz ${idx + 1}: ${Math.round(cov * 100)}%`}
                  class={`flex h-10 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums ${
                    cov >= 1
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : cov > 0
                        ? 'border-[var(--primary)]/40 bg-[var(--accent)] text-[var(--accent-foreground)]'
                        : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]'
                  }`}
                >
                  {idx + 1}
                </div>
              ))}
            </div>
          </Card>

          <Card class="p-5">
            <h3 class="mb-3 text-sm font-semibold">{t('hifz.progressSurahs')}</h3>
            <div class="space-y-2">
              {hifzSurahProgress.value
                .filter((sp) => sp.memorized > 0)
                .map((sp) => {
                  const s = surahMap.get(sp.surahId);
                  const pct = Math.round((sp.memorized / sp.total) * 100);
                  return (
                    <div key={sp.surahId} class="space-y-1">
                      <div class="flex justify-between text-xs">
                        <span class="font-medium">{s?.name ?? t('common.surah', { number: sp.surahId })}</span>
                        <span class="tabular-nums text-[var(--muted-foreground)]">
                          {sp.memorized}/{sp.total} ({pct}%)
                        </span>
                      </div>
                      <div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                        <div
                          class="h-full w-full origin-left rounded-full bg-[var(--primary)] transition-transform duration-700 ease-[var(--tq-ease-out)]"
                          style={{ transform: `scaleX(${Math.min(100, Math.max(0, pct)) / 100})` }}
                        />
                      </div>
                    </div>
                  );
                })}
              {hifzSurahProgress.value.every((sp) => sp.memorized === 0) && (
                <p class="text-xs text-[var(--muted-foreground)]">{t('hifz.noSurahProgress')}</p>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Bulk Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={t('hifz.importTitle')}
        description={t('hifz.importDesc')}
      >
        <div class="space-y-4 text-sm">
          <Segmented
            variant="fill"
            size="sm"
            ariaLabel={t('hifz.importUnitAria')}
            value={importKind}
            onChange={(next) => {
              setImportKind(next);
              setImportId(next === 'surah' ? 114 : 30);
            }}
            items={[
              { id: 'surah', label: t('hifz.importSurah') },
              { id: 'juz', label: t('hifz.importJuz') },
            ]}
          />

          {importKind === 'surah' ? (
            <select
              id="hifz-import-surah"
              name="importSurah"
              aria-label={t('hifz.importPickSurah')}
              value={importId}
              onChange={(e) => setImportId(Number((e.target as HTMLSelectElement).value))}
              class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
            >
              {surahs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}. {s.name} ({t('common.ayahCount', { count: s.ayahCount })})

                </option>
              ))}
            </select>
          ) : (
            <select
              id="hifz-import-juz"
              name="importJuz"
              aria-label={t('hifz.importPickJuz')}
              value={importId}
              onChange={(e) => setImportId(Number((e.target as HTMLSelectElement).value))}
              class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                <option key={j} value={j}>
                  {t('hifz.importJuzN', { j })}
                </option>
              ))}
            </select>
          )}

          <div class="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setImportOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                importBulkHifz(importKind, importId);
                setImportOpen(false);
              }}
            >
              {t('hifz.markMemorized')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Murajaah Session Modal */}
      {activeReview && (
        <Modal
          open={Boolean(activeReview)}
          onClose={() => setReviewQueue([])}
          title={t('hifz.reviewSession', { current: reviewIdx + 1, total: reviewQueue.length })}
          description={`${surahMap.get(activeReview.surahId)?.name ?? t('common.surah', { number: activeReview.surahId })} · ${t('hifz.verse')} ${activeReview.fromAyah}–${activeReview.toAyah}`}
          maxWidth="max-w-xl"
        >
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setRevealed((r) => !r)}
              >
                <Eye class="size-3.5" />
                {revealed ? t('hifz.hideText') : t('hifz.showText')}
              </Button>
              {reviewAyahs.length > 0 && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    playAyah(
                      reviewAyahs[0],
                      reviewAyahs,
                      surahMap.get(activeReview.surahId)?.name ?? ''
                    )
                  }
                >
                  <Play class="size-3.5" />
                  {t('hifz.playAudio')}
                </Button>
              )}
            </div>

            <div class="max-h-72 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              {revealed ? (
                <div class="space-y-3">
                  {reviewAyahs.map((a) => (
                    <p key={a.i} class="quran-text text-right text-2xl text-[var(--foreground)]" dir="rtl" lang="ar">
                      {a.ar}{' '}
                      <span class="font-sans text-xs font-semibold text-[var(--primary)]">({a.n})</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p class="py-10 text-center text-sm text-[var(--muted-foreground)]">
                  {t('hifz.hiddenText')}
                </p>
              )}
            </div>

            <div>
              <p class="mb-2 text-xs font-semibold text-[var(--muted-foreground)]">
                {t('hifz.howWasIt')}
              </p>
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Button size="sm" variant="destructive" onClick={() => submitRating(1)}>
                  {t('hifz.grade1')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => submitRating(3)}>
                  {t('hifz.grade3')}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => submitRating(4)}>
                  {t('hifz.grade4')}
                </Button>
                <Button size="sm" onClick={() => submitRating(5)}>
                  {t('hifz.grade5')}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}