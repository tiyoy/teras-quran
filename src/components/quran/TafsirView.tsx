import { useEffect, useState } from 'preact/hooks';
import { ArrowLeft, ChevronLeft, ChevronRight, Play } from 'lucide-preact';
import {
  fetchQuranMeta,
  fetchSurahAyahs,
  fetchSurahTafsir,
  type Ayah,
  type SurahMeta,
  type TafsirItem,
} from '@/lib/quran/api';
import { getTranslationText } from '@/stores/reader-settings';
import { playAyah } from '@/stores/audio-player';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { Segmented } from '@/components/ui/motion';
import { t } from '@/stores/locale';

export function TafsirView() {
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [surahId, setSurahId] = useState(1);
  const [ayahNum, setAyahNum] = useState(1);
  const [ayah, setAyah] = useState<Ayah | null>(null);
  const [tafsir, setTafsir] = useState<TafsirItem | null>(null);
  const [tab, setTab] = useState<'short' | 'long'>('short');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const s = Math.max(1, Math.min(114, Number(p.get('surah') || 1)));
    const a = Math.max(1, Number(p.get('ayat') || 1));
    setSurahId(s);
    setAyahNum(a);
    fetchQuranMeta().then((m) => setSurahs(m.surahs)).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      fetchSurahAyahs(surahId).catch(() => [] as Ayah[]),
      fetchSurahTafsir(surahId).catch(() => [] as TafsirItem[]),
    ])
      .then(([ayahList, tafsirList]) => {
        if (!alive) return;
        const clamped = Math.min(ayahNum, ayahList.length || 1);
        setAyah(ayahList.find((x) => x.n === clamped) ?? ayahList[0] ?? null);
        setTafsir(tafsirList.find((x) => x.n === clamped) ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [surahId, ayahNum]);

  function navigateTo(s: number, a: number) {
    setSurahId(s);
    setAyahNum(a);
    const url = `/app/tafsir?surah=${s}&ayat=${a}`;
    window.history.replaceState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const surahMeta = surahs.find((s) => s.id === surahId);
  const maxAyat = surahMeta?.ayahCount ?? 7;

  return (
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <a
            href={`/app/baca/${surahId}?ayat=${ayahNum}`}
            class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
          >
            <ArrowLeft class="size-3.5" />
            {t('tafsir.backToReading', { name: surahMeta?.name ?? `${t('common.surah')} ${surahId}` })}
          </a>
          <h1 class="text-2xl font-bold tracking-tight">
            {t('tafsir.heading', {
              surah: surahMeta?.name ?? `${t('common.surah')} ${surahId}`,
              ayah: ayahNum,
            })}
          </h1>
          <p class="text-xs text-[var(--muted-foreground)]">
            {t('tafsir.verseOf', { n: ayahNum, total: maxAyat })}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <select
            id="tafsir-surah-select"
            name="surah"
            aria-label={t('tafsir.pickSurah')}
            value={surahId}
            onChange={(e) => navigateTo(Number((e.target as HTMLSelectElement).value), 1)}
            class="h-9 rounded-lg border border-[var(--input)] bg-[var(--card)] px-2.5 text-sm text-[var(--foreground)]"
          >
            {surahs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}. {s.name}
              </option>
            ))}
          </select>

          <select
            id="tafsir-ayat-select"
            name="ayat"
            aria-label={t('tafsir.pickAyah')}
            value={ayahNum}
            onChange={(e) => navigateTo(surahId, Number((e.target as HTMLSelectElement).value))}
            class="h-9 rounded-lg border border-[var(--input)] bg-[var(--card)] px-2.5 text-sm text-[var(--foreground)] tabular-nums"
          >
            {Array.from({ length: maxAyat }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {t('tafsir.optionAyah', { n })}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div class="tq-skeleton h-64 rounded-2xl" />
      ) : (
        <>
          {ayah && (
            <Card class="p-5 sm:p-6">
              <div class="mb-3 flex items-center justify-between">
                <Badge variant="primary">
                  QS. {surahMeta?.name} {surahId}:{ayah.n}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => playAyah(ayah, [ayah], surahMeta?.name ?? '')}
                >
                  <Play class="size-3.5" />
                  {t('tafsir.playVerse')}
                </Button>
              </div>
              <p class="quran-text text-right text-3xl text-[var(--foreground)]" dir="rtl" lang="ar">
                {ayah.ar}
              </p>
              <p class="mt-3 text-sm italic text-[var(--muted-foreground)]">{ayah.tr}</p>
              <p class="mt-2 text-sm leading-relaxed text-[var(--foreground)]">
                {getTranslationText(ayah)}
              </p>
            </Card>
          )}

          {/* Tafsir Tabs */}
          <Card class="p-5 sm:p-6">
            <Segmented
              class="mb-4"
              ariaLabel={t('tafsir.kindAria')}
              value={tab}
              onChange={(next) => setTab(next)}
              items={[
                { id: 'short', label: t('tafsir.shortTab') },
                { id: 'long', label: t('tafsir.longTab') },
              ]}
            />

            {tafsir ? (
              <div class="space-y-3 text-sm leading-relaxed text-[var(--foreground)] whitespace-pre-line">
                {tab === 'short' ? tafsir.short : tafsir.long}
              </div>
            ) : (
              <p class="text-sm text-[var(--muted-foreground)]">
                {t('tafsir.notAvailableOffline')}
              </p>
            )}
          </Card>

          <div class="flex items-center justify-between">
            <Button
              size="sm"
              variant="outline"
              disabled={ayahNum <= 1}
              onClick={() => navigateTo(surahId, ayahNum - 1)}
            >
              <ChevronLeft class="size-4" />
              {t('tafsir.prevVerse')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={ayahNum >= maxAyat}
              onClick={() => navigateTo(surahId, ayahNum + 1)}
            >
              {t('tafsir.nextVerse')}
              <ChevronRight class="size-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}