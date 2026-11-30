import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  Check,
  Copy,
  Minus,
  Plus,
  Search,
  SearchX,
  Share2,
  Star,
  X,
} from 'lucide-preact';
import { DOA_CATEGORIES, DOA_HARIAN, type DoaHarianItem } from '@/data/doa-harian';
import {
  filterWorshipItems,
  formatWorshipCopyText,
  toggleSavedId,
} from '@/lib/worship/worship-collections';
import { readStorage, writeStorage } from '@/lib/storage';
import { showToast } from '@/stores/toast';
import { Rosette } from '@/components/ui/Rosette';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';

const SAVED_KEY = 'tq:doa-harian:saved';
const DISPLAY_KEY = 'tq:worship:display';

interface WorshipDisplayPrefs {
  showLatin: boolean;
  showTranslation: boolean;
  arabicSize: number;
}

const DEFAULT_DISPLAY: WorshipDisplayPrefs = {
  showLatin: true,
  showTranslation: true,
  arabicSize: 26,
};

const CATEGORY_LABEL_MAP = new Map<string, string>(
  DOA_CATEGORIES.map((c) => [c.id, c.label])
);

export function DoaHarianView() {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [display, setDisplay] = useState<WorshipDisplayPrefs>(DEFAULT_DISPLAY);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSavedIds(readStorage<string[]>(SAVED_KEY, []));
    setDisplay({
      ...DEFAULT_DISPLAY,
      ...readStorage<Partial<WorshipDisplayPrefs>>(DISPLAY_KEY, {}),
    });
    setMounted(true);
  }, []);

  const activeSaved = mounted ? savedIds : [];
  const savedSet = useMemo(() => new Set(activeSaved), [activeSaved]);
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

  async function handleCopy(item: DoaHarianItem) {
    const text = formatWorshipCopyText(item, { includeLatin: activeDisplay.showLatin });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800);
      showToast('Doa disalin.', { variant: 'success' });
    } catch {
      showToast('Tidak bisa menyalin teks doa.', { variant: 'error' });
    }
  }

  async function handleShare(item: DoaHarianItem) {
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
    () => filterWorshipItems(DOA_HARIAN, { category, query, savedIds: savedSet }),
    [category, query, savedSet]
  );

  return (
    <div class="space-y-5">
      <PageHeader
        title="Doa Harian"
        description={`${DOA_HARIAN.length} doa harian lengkap dengan teks Arab berharakat, bacaan latin, terjemahan Indonesia, dan sumber riwayat.`}
      />

      {/* Search & Display Controls */}
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative flex-1 sm:max-w-md">
          <Search class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            id="doa-harian-search"
            name="doaSearch"
            type="text"
            value={query}
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
            placeholder="Cari judul doa, arti, atau sumber hadis…"
            aria-label="Cari doa harian"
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
            class={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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
            class={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeDisplay.showTranslation
                ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Arti
          </button>
          <div class="inline-flex items-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)]">
            <button
              type="button"
              onClick={() =>
                updateDisplay({ arabicSize: Math.max(20, activeDisplay.arabicSize - 2) })
              }
              aria-label="Perkecil teks Arab"
              class="inline-flex size-8 items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <Minus class="size-3.5" />
            </button>
            <span class="px-1.5 text-[11px] font-semibold tabular-nums text-[var(--muted-foreground)]">
              {activeDisplay.arabicSize}px
            </span>
            <button
              type="button"
              onClick={() =>
                updateDisplay({ arabicSize: Math.min(36, activeDisplay.arabicSize + 2) })
              }
              aria-label="Perbesar teks Arab"
              class="inline-flex size-8 items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <Plus class="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori doa harian">
        <button
          type="button"
          role="tab"
          aria-selected={category === 'all'}
          onClick={() => setCategory('all')}
          class={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            category === 'all'
              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
              : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
          }`}
        >
          Semua ({DOA_HARIAN.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={category === 'saved'}
          onClick={() => setCategory('saved')}
          class={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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

        {DOA_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            onClick={() => setCategory(cat.id)}
            class={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === cat.id
                ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Prayers List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={category === 'saved' ? <Star class="size-5" /> : <SearchX class="size-5" />}
          title={category === 'saved' ? 'Belum ada doa tersimpan' : 'Doa tidak ditemukan'}
          description={
            category === 'saved'
              ? 'Ketuk ikon bintang pada kartu doa mana pun untuk menyimpannya agar cepat dibuka kembali.'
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
              Tampilkan semua doa
            </Button>
          }
        />
      ) : (
        <div class="space-y-3.5">
          {filtered.map((item, idx) => {
            const isSaved = savedSet.has(item.id);
            const isCopied = copiedId === item.id;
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
                        <Badge>{CATEGORY_LABEL_MAP.get(item.category) ?? item.category}</Badge>
                      </div>
                    </div>
                  </div>

                  <div class="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleSave(item.id)}
                      aria-label={isSaved ? 'Hapus dari tersimpan' : 'Simpan doa'}
                      title={isSaved ? 'Hapus dari tersimpan' : 'Simpan doa'}
                      class="inline-flex size-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                    >
                      <Star
                        class={`size-4 ${isSaved ? 'fill-current text-[var(--primary)]' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      aria-label="Salin doa"
                      title="Salin doa"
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
                      aria-label="Bagikan doa"
                      title="Bagikan doa"
                      class="inline-flex size-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                    >
                      <Share2 class="size-4" />
                    </button>
                  </div>
                </div>

                {/* Arabic Text */}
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
                  <p class="mt-3 text-sm italic leading-relaxed text-[var(--muted-foreground)]">
                    {item.latin}
                  </p>
                )}

                {activeDisplay.showTranslation && (
                  <p class="mt-2 text-sm leading-relaxed text-[var(--foreground)]">
                    &ldquo;{item.translation}&rdquo;
                  </p>
                )}

                {item.note && (
                  <p class="mt-3 rounded-lg border border-[var(--border)] bg-[var(--secondary)] px-3 py-2 text-xs leading-relaxed text-[var(--secondary-foreground)]">
                    {item.note}
                  </p>
                )}

                <p class="mt-3 border-t border-[var(--border)] pt-2.5 text-xs font-medium text-[var(--muted-foreground)]">
                  Sumber: <span class="text-[var(--foreground)]">{item.source}</span>
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
