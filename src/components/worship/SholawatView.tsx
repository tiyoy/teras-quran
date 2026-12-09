import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  Check,
  CheckCircle2,
  CircleDot,
  Copy,
  Plus,
  Quote,
  RotateCcw,
  Search,
  SearchX,
  Share2,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-preact';
import { SHOLAWAT_CATEGORIES, SHOLAWAT_NABI, type SholawatItem } from '@/data/sholawat-nabi';
import {
  filterWorshipItems,
  formatWorshipCopyText,
  toggleSavedId,
} from '@/lib/worship/worship-collections';
import { readStorage, writeStorage } from '@/lib/storage';
import { upsertCustomTasbihPreset } from '@/stores/tasbih';
import { showToast } from '@/stores/toast';
import { Rosette } from '@/components/ui/Rosette';
import { Badge, Button, Card, EmptyState, Modal, PageHeader, Switch } from '@/components/ui/Primitives';

const SAVED_KEY = 'tq:sholawat:saved';
const COUNTS_KEY = 'tq:sholawat:counts';
const DISPLAY_KEY = 'tq:worship:display';

const ARABIC_LIMITS = { min: 20, max: 40, step: 2, default: 26 } as const;
const LATIN_LIMITS = { min: 12, max: 24, step: 1, default: 14 } as const;
const TRANSLATION_LIMITS = { min: 12, max: 24, step: 1, default: 14 } as const;

interface WorshipDisplayPrefs {
  showLatin: boolean;
  showTranslation: boolean;
  arabicSize: number;
  latinSize: number;
  translationSize: number;
}

const DEFAULT_DISPLAY: WorshipDisplayPrefs = {
  showLatin: true,
  showTranslation: true,
  arabicSize: ARABIC_LIMITS.default,
  latinSize: LATIN_LIMITS.default,
  translationSize: TRANSLATION_LIMITS.default,
};

function clampSize(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function SholawatView() {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [display, setDisplay] = useState<WorshipDisplayPrefs>(DEFAULT_DISPLAY);
  const [displayModalOpen, setDisplayModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSavedIds(readStorage<string[]>(SAVED_KEY, []));
    setCounts(readStorage<Record<string, number>>(COUNTS_KEY, {}));
    const stored = readStorage<Partial<WorshipDisplayPrefs>>(DISPLAY_KEY, {});
    setDisplay({
      showLatin: stored.showLatin ?? DEFAULT_DISPLAY.showLatin,
      showTranslation: stored.showTranslation ?? DEFAULT_DISPLAY.showTranslation,
      arabicSize: clampSize(stored.arabicSize, ARABIC_LIMITS.min, ARABIC_LIMITS.max, DEFAULT_DISPLAY.arabicSize),
      latinSize: clampSize(stored.latinSize, LATIN_LIMITS.min, LATIN_LIMITS.max, DEFAULT_DISPLAY.latinSize),
      translationSize: clampSize(
        stored.translationSize,
        TRANSLATION_LIMITS.min,
        TRANSLATION_LIMITS.max,
        DEFAULT_DISPLAY.translationSize
      ),
    });
    setMounted(true);
  }, []);

  const activeSaved = mounted ? savedIds : [];
  const savedSet = useMemo(() => new Set(activeSaved), [activeSaved]);
  const activeCounts = mounted ? counts : {};
  const activeDisplay = mounted ? display : DEFAULT_DISPLAY;

  function updateDisplay(patch: Partial<WorshipDisplayPrefs>) {
    setDisplay((prev) => {
      const next = { ...prev, ...patch };
      writeStorage(DISPLAY_KEY, next);
      return next;
    });
  }

  function handleToggleSave(id: string) {
    setSavedIds((prev) => {
      const next = toggleSavedId(prev, id);
      writeStorage(SAVED_KEY, next);
      return next;
    });
  }

  function handleIncrement(item: SholawatItem) {
    setCounts((prev) => {
      const nextCount = (prev[item.id] ?? 0) + 1;
      const next = { ...prev, [item.id]: nextCount };
      writeStorage(COUNTS_KEY, next);
      if (nextCount === item.recommendedCount) {
        showToast(`Alhamdulillah, ${item.title} mencapai ${item.recommendedCount}×.`, {
          variant: 'success',
        });
      }
      return next;
    });
  }

  function handleResetCount(id: string) {
    setCounts((prev) => {
      const next = { ...prev };
      delete next[id];
      writeStorage(COUNTS_KEY, next);
      return next;
    });
  }

  function handleOpenInTasbih(item: SholawatItem) {
    upsertCustomTasbihPreset({
      id: item.id,
      title: item.title,
      arabic: item.arabic,
      latin: item.latin,
      meaning: item.translation,
      target: item.recommendedCount,
    });
    window.location.href = '/app/tasbih';
  }

  async function handleCopy(item: SholawatItem) {
    const text = formatWorshipCopyText(item, { includeLatin: activeDisplay.showLatin });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800);
      showToast('Sholawat disalin.', { variant: 'success' });
    } catch {
      showToast('Tidak bisa menyalin teks sholawat.', { variant: 'error' });
    }
  }

  async function handleShare(item: SholawatItem) {
    const text = formatWorshipCopyText(item, { includeLatin: activeDisplay.showLatin });
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: item.title, text });
        return;
      } catch {
        // cancelled
      }
    } else {
      await handleCopy(item);
    }
  }

  const filtered = useMemo(
    () => filterWorshipItems(SHOLAWAT_NABI, { category, query, savedIds: savedSet }),
    [category, query, savedSet]
  );

  return (
    <div class="space-y-5">
      <PageHeader
        title="Sholawat Nabi"
        description={`${SHOLAWAT_NABI.length} bacaan sholawat lengkap — ma'tsur dari riwayat hadis dan sholawat populer para ulama — dilengkapi penghitung cepat dan integrasi Tasbih Digital.`}
      />

      {/* QS. Al-Ahzab: 56 Opening Reference */}
      <Card class="flex gap-3 p-4 sm:p-5">
        <Quote class="mt-0.5 size-5 shrink-0 text-[var(--primary)]" />
        <div class="text-sm">
          <p class="leading-relaxed text-[var(--foreground)]">
            &ldquo;Sesungguhnya Allah dan para malaikat-Nya bersholawat untuk Nabi. Wahai orang-orang yang beriman! Bersholawatlah kamu untuk Nabi dan ucapkanlah salam dengan penuh penghormatan kepadanya.&rdquo;
          </p>
          <p class="mt-1 text-xs text-[var(--muted-foreground)]">QS. al-Ahzab: 56</p>
        </div>
      </Card>

      {/* Search & Display Controls */}
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative flex-1 sm:max-w-md">
          <Search class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            id="sholawat-search"
            name="sholawatSearch"
            type="text"
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            placeholder="Cari nama sholawat, lafal, atau terjemahan…"
            aria-label="Cari sholawat Nabi"
            class="h-10 w-full rounded-xl border border-[var(--input)] bg-[var(--card)] pl-10 pr-9 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              class="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)] cursor-pointer"
            >
              <X class="size-3.5" />
            </button>
          )}
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateDisplay({ showLatin: !activeDisplay.showLatin })}
            class={`rounded-lg border px-2.5 py-1.5 tq-press text-xs font-semibold cursor-pointer ${
              activeDisplay.showLatin
                ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Latin
          </button>
          <button
            type="button"
            onClick={() => updateDisplay({ showTranslation: !activeDisplay.showTranslation })}
            class={`rounded-lg border px-2.5 py-1.5 tq-press text-xs font-semibold cursor-pointer ${
              activeDisplay.showTranslation
                ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Arti
          </button>
          <button
            type="button"
            onClick={() => setDisplayModalOpen(true)}
            class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--muted)] transition-colors cursor-pointer"
          >
            <SlidersHorizontal class="size-3.5 text-[var(--primary)]" />
            Ukuran teks
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori sholawat">
        <button
          type="button"
          role="tab"
          aria-selected={category === 'all'}
          onClick={() => setCategory('all')}
          class={`rounded-xl border px-3 py-1.5 tq-press text-xs font-semibold cursor-pointer ${
            category === 'all'
              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
          }`}
        >
          Semua ({SHOLAWAT_NABI.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={category === 'saved'}
          onClick={() => setCategory('saved')}
          class={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 tq-press text-xs font-semibold cursor-pointer ${
            category === 'saved'
              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
          }`}
        >
          <Star
            class={`size-3.5 ${
              category === 'saved' ? 'fill-current' : 'text-[var(--primary)]'
            }`}
          />
          Tersimpan ({activeSaved.length})
        </button>

        {SHOLAWAT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            onClick={() => setCategory(cat.id)}
            class={`rounded-xl border px-3 py-1.5 tq-press text-xs font-semibold cursor-pointer ${
              category === cat.id
                ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Sholawat Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={category === 'saved' ? <Star class="size-5" /> : <SearchX class="size-5" />}
          title={category === 'saved' ? 'Belum ada sholawat tersimpan' : 'Sholawat tidak ditemukan'}
          description={
            category === 'saved'
              ? 'Ketuk ikon bintang pada kartu sholawat mana pun untuk menyimpannya di daftar favorit.'
              : 'Coba kata kunci lain atau pilih kategori Semua.'
          }
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
            >
              Tampilkan semua sholawat
            </Button>
          }
        />
      ) : (
        <div class="space-y-4">
          {filtered.map((item, idx) => {
            const isSaved = savedSet.has(item.id);
            const isCopied = copiedId === item.id;
            const curCount = activeCounts[item.id] ?? 0;
            const reached = curCount >= item.recommendedCount;

            return (
              <Card key={item.id} class="tq-cv-card p-4 sm:p-6">
                {/* Header */}
                <div class="mb-4 flex items-start justify-between gap-3">
                  <div class="flex min-w-0 items-start gap-3">
                    <Rosette number={idx + 1} size="sm" />
                    <div class="min-w-0">
                      <h2 class="text-sm font-bold leading-snug text-[var(--foreground)] sm:text-base">
                        {item.title}
                      </h2>
                      <div class="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant={item.category === 'matsur' ? 'primary' : 'default'}>
                          {item.category === 'matsur' ? "Ma'tsur (Hadis)" : 'Populer / Ulama'}
                        </Badge>
                        <Badge>Anjuran {item.recommendedCount}×</Badge>
                      </div>
                    </div>
                  </div>

                  <div class="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleSave(item.id)}
                      aria-label={isSaved ? 'Hapus dari tersimpan' : 'Simpan sholawat'}
                      title={isSaved ? 'Hapus dari tersimpan' : 'Simpan sholawat'}
                      class="inline-flex size-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                    >
                      <Star
                        class={`size-4 ${isSaved ? 'fill-current text-[var(--primary)]' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      aria-label="Salin sholawat"
                      title="Salin sholawat"
                      class="inline-flex size-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                    >
                      {isCopied ? (
                        <Check class="size-4 text-[var(--primary)]" />
                      ) : (
                        <Copy class="size-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(item)}
                      aria-label="Bagikan sholawat"
                      title="Bagikan sholawat"
                      class="inline-flex size-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                    >
                      <Share2 class="size-4" />
                    </button>
                  </div>
                </div>

                {/* Arabic */}
                <p
                  dir="rtl"
                  lang="ar"
                  style={{ fontSize: `${activeDisplay.arabicSize}px` }}
                  class="quran-text text-right text-[var(--foreground)]"
                >
                  {item.arabic}
                </p>

                {/* Latin & Translation */}
                {activeDisplay.showLatin && (
                  <p
                    style={{ fontSize: `${activeDisplay.latinSize}px` }}
                    class="mt-3 italic leading-relaxed text-[var(--muted-foreground)]"
                  >
                    {item.latin}
                  </p>
                )}

                {activeDisplay.showTranslation && (
                  <p
                    style={{ fontSize: `${activeDisplay.translationSize}px` }}
                    class="mt-2 leading-relaxed text-[var(--foreground)]"
                  >
                    &ldquo;{item.translation}&rdquo;
                  </p>
                )}

                {/* Virtue & Source */}
                <div class="mt-3.5 rounded-xl border border-[var(--border)] bg-[var(--secondary)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--secondary-foreground)]">
                  <p>{item.virtue}</p>
                  <p class="mt-1 text-[11px] text-[var(--muted-foreground)]">
                    Sumber: <span class="font-medium text-[var(--foreground)]">{item.source}</span>
                  </p>
                </div>

                {/* Quick Counter & Tasbih Handoff */}
                <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3.5">
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleIncrement(item)}
                      class="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold tabular-nums text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-[var(--tq-ease-out)] cursor-pointer"
                    >
                      {reached ? (
                        <CheckCircle2 class="size-3.5" />
                      ) : (
                        <Plus class="size-3.5" />
                      )}
                      Baca ({curCount}/{item.recommendedCount})
                    </button>

                    {curCount > 0 && (
                      <button
                        type="button"
                        onClick={() => handleResetCount(item.id)}
                        aria-label={`Reset hitungan ${item.title}`}
                        title="Reset hitungan"
                        class="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                      >
                        <RotateCcw class="size-3.5" />
                      </button>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenInTasbih(item)}
                  >
                    <CircleDot class="size-3.5 text-[var(--primary)]" />
                    Hitung di Tasbih
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Text Size & Display Settings Modal */}
      <Modal
        open={displayModalOpen}
        onClose={() => setDisplayModalOpen(false)}
        title="Tampilan & ukuran teks"
        description="Atur ukuran teks Arab, Latin, dan terjemahan sesuai kenyamanan membacamu."
      >
        <div class="space-y-5 text-sm">
          {/* Live Preview */}
          <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <p
              class="quran-text text-right text-[var(--foreground)]"
              dir="rtl"
              lang="ar"
              style={{ fontSize: `${activeDisplay.arabicSize}px` }}
            >
              صَلَّى اللّٰهُ عَلٰى مُحَمَّدٍ
            </p>
            {activeDisplay.showLatin && (
              <p
                style={{ fontSize: `${activeDisplay.latinSize}px` }}
                class="mt-2 italic leading-relaxed text-[var(--muted-foreground)]"
              >
                Ṣallallāhu ‘alā Muḥammad.
              </p>
            )}
            {activeDisplay.showTranslation && (
              <p
                style={{ fontSize: `${activeDisplay.translationSize}px` }}
                class="mt-1.5 leading-relaxed text-[var(--foreground)]"
              >
                &ldquo;Semoga Allah melimpahkan rahmat dan kasih sayang kepada Nabi Muhammad.&rdquo;
              </p>
            )}
          </div>

          {/* Sliders */}
          <div class="space-y-3.5">
            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label for="sholawat-arabic-size" class="font-medium">
                  Ukuran teks Arab
                </label>
                <span class="text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {activeDisplay.arabicSize}px
                </span>
              </div>
              <input
                id="sholawat-arabic-size"
                name="sholawatArabicSize"
                type="range"
                min={ARABIC_LIMITS.min}
                max={ARABIC_LIMITS.max}
                step={ARABIC_LIMITS.step}
                value={activeDisplay.arabicSize}
                onInput={(e) =>
                  updateDisplay({ arabicSize: Number((e.target as HTMLInputElement).value) })
                }
                class="w-full cursor-pointer"
              />
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label for="sholawat-latin-size" class="font-medium">
                  Ukuran teks Latin
                </label>
                <span class="text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {activeDisplay.latinSize}px
                </span>
              </div>
              <input
                id="sholawat-latin-size"
                name="sholawatLatinSize"
                type="range"
                min={LATIN_LIMITS.min}
                max={LATIN_LIMITS.max}
                step={LATIN_LIMITS.step}
                value={activeDisplay.latinSize}
                onInput={(e) =>
                  updateDisplay({ latinSize: Number((e.target as HTMLInputElement).value) })
                }
                class="w-full cursor-pointer"
              />
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label for="sholawat-translation-size" class="font-medium">
                  Ukuran teks Terjemahan
                </label>
                <span class="text-xs font-semibold tabular-nums text-[var(--primary)]">
                  {activeDisplay.translationSize}px
                </span>
              </div>
              <input
                id="sholawat-translation-size"
                name="sholawatTranslationSize"
                type="range"
                min={TRANSLATION_LIMITS.min}
                max={TRANSLATION_LIMITS.max}
                step={TRANSLATION_LIMITS.step}
                value={activeDisplay.translationSize}
                onInput={(e) =>
                  updateDisplay({ translationSize: Number((e.target as HTMLInputElement).value) })
                }
                class="w-full cursor-pointer"
              />
            </div>
          </div>

          {/* Toggles */}
          <div class="space-y-3 border-t border-[var(--border)] pt-4">
            <div class="flex items-center justify-between gap-4">
              <p class="font-medium">Tampilkan teks Latin</p>
              <Switch
                id="sholawat-toggle-latin"
                checked={activeDisplay.showLatin}
                onChange={(v) => updateDisplay({ showLatin: v })}
                label="Tampilkan teks Latin"
              />
            </div>
            <div class="flex items-center justify-between gap-4">
              <p class="font-medium">Tampilkan terjemahan</p>
              <Switch
                id="sholawat-toggle-translation"
                checked={activeDisplay.showTranslation}
                onChange={(v) => updateDisplay({ showTranslation: v })}
                label="Tampilkan terjemahan"
              />
            </div>
          </div>

          <div class="flex justify-between border-t border-[var(--border)] pt-3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateDisplay({ ...DEFAULT_DISPLAY })}
            >
              <RotateCcw class="size-3.5" />
              Reset standar
            </Button>
            <Button size="sm" onClick={() => setDisplayModalOpen(false)}>
              Selesai
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
