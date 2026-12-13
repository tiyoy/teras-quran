import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  FolderPlus,
  Heart,
  NotebookPen,
  Pencil,
  Play,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-preact';
import {
  fetchAyahsByGlobalIds,
  fetchQuranMeta,
  type Ayah,
  type SurahMeta,
} from '@/lib/quran/api';
import {
  collections,
  createCollection,
  deleteAyahNote,
  deleteCollection,
  favorites,
  lastRead,
  notes,
  renameCollection,
  saveAyahNote,
  savedSurahs,
  toggleAyahInCollection,
  toggleSavedSurah,
} from '@/stores/library';
import { playAyah } from '@/stores/audio-player';
import { AuthGateSkeleton, LoginRequired, useAuthGate } from '@/components/auth/LoginRequired';
import { AyahCard } from '@/components/quran/AyahCard';
import { Rosette } from '@/components/ui/Rosette';
import { Badge, Button, Card, EmptyState, Modal, PageHeader } from '@/components/ui/Primitives';
import { t } from '@/stores/locale';
import { Segmented } from '@/components/ui/motion';

/* ======================== BACAANKU ======================== */
export function LastReadView() {
  const gate = useAuthGate();
  const lr = lastRead.value;
  const [ayah, setAyah] = useState<Ayah | null>(null);
  const [surah, setSurah] = useState<SurahMeta | null>(null);

  useEffect(() => {
    if (!lr) {
      setAyah(null);
      return;
    }
    Promise.all([fetchQuranMeta(), fetchAyahsByGlobalIds([lr.globalAyahId])])
      .then(([meta, list]) => {
        setSurah(meta.surahs.find((s) => s.id === lr.surahId) ?? null);
        setAyah(list[0] ?? null);
      })
      .catch(() => {});
  }, [lr?.globalAyahId]);

  if (gate === 'loading') {
    return (
      <div>
        <PageHeader
          title={t('page.lastRead.title')}
          description={t('page.lastRead.desc')}
        />
        <AuthGateSkeleton />
      </div>
    );
  }

  if (gate === 'guest') {
    return (
      <div>
        <PageHeader
          title={t('page.lastRead.title')}
          description={t('page.lastRead.desc')}
        />
        <LoginRequired description={t('lib.lastReadLogin')} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t('page.lastRead.title')}
        description={t('page.lastRead.desc')}
      />

      {!lr ? (
        <EmptyState
          icon={<Bookmark class="size-5" />}
          title={t('lib.lastReadEmpty')}
          description={t('lib.lastReadEmptyDesc')}
          action={
            <Button href="/app/surah" size="sm">
              <BookOpen class="size-4" />
              {t('lib.viewSurahs')}
            </Button>
          }
        />
      ) : (
        <div class="space-y-4">
          {ayah && surah && <AyahCard ayah={ayah} surahName={surah.name} />}
          <div class="flex flex-wrap gap-2">
            <Button href={`/app/baca/${lr.surahId}?ayat=${lr.ayahNumber}`} size="sm">
              {t('lib.continueHere')}
              <ArrowRight class="size-3.5" />
            </Button>
            {surah && lr.ayahNumber < surah.ayahCount && (
              <Button
                href={`/app/baca/${lr.surahId}?ayat=${lr.ayahNumber + 1}`}
                size="sm"
                variant="outline"
              >
                {t('lib.nextVerse')}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== TERSIMPAN (FAVORIT & KOLEKSI) ======================== */
export function FavoritesView() {
  const gate = useAuthGate();
  const [tab, setTab] = useState<'favorites' | 'collections'>('favorites');
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [colName, setColName] = useState('');

  const favList = favorites.value;
  const colList = collections.value;

  useEffect(() => {
    fetchQuranMeta().then((m) => setSurahs(m.surahs)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!favList.length) {
      setAyahs([]);
      return;
    }
    fetchAyahsByGlobalIds(favList.map((f) => f.ayaId))
      .then(setAyahs)
      .catch(() => {});
  }, [favList]);

  const surahMap = useMemo(() => new Map(surahs.map((s) => [s.id, s])), [surahs]);

  if (gate === 'loading') {
    return (
      <div>
        <PageHeader
          title={t('page.saved.title')}
          description={t('page.saved.desc')}
        />
        <AuthGateSkeleton />
      </div>
    );
  }

  if (gate === 'guest') {
    return (
      <div>
        <PageHeader
          title={t('page.saved.title')}
          description={t('page.saved.desc')}
        />
        <LoginRequired description={t('lib.favLogin')} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t('page.saved.title')}
        description={tab === 'favorites' ? t('page.saved.favDesc') : t('page.saved.colDesc')}
        actions={
          tab === 'collections' && (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus class="size-4" />
              {t('lib.newCollection')}
            </Button>
          )
        }
      />

      <Segmented
        class="mb-6"
        variant="fill"
        ariaLabel={t('lib.sectionAria')}
        value={tab}
        onChange={(next) => setTab(next)}
        items={[
          { id: 'favorites', label: t('lib.tabFavorites', { count: favList.length }) },
          { id: 'collections', label: t('lib.tabCollections', { count: colList.length }) },
        ]}
      />

      {tab === 'favorites' ? (
        favList.length === 0 ? (
          <EmptyState
            icon={<Heart class="size-5" />}
            title={t('lib.favEmpty')}
            description={t('lib.favEmptyDesc')}
            action={
              <Button href="/app/surah" size="sm">
                <BookOpen class="size-4" />
                {t('lib.startReading')}
              </Button>
            }
          />
        ) : (
          <div class="space-y-3.5">
            {ayahs.map((a) => (
              <AyahCard
                key={a.i}
                ayah={a}
                surahName={surahMap.get(a.surahId)?.name ?? t('common.surah', { number: a.surahId })}
                queue={ayahs}
              />
            ))}
          </div>
        )
      ) : colList.length === 0 ? (
        <EmptyState
          icon={<FolderPlus class="size-5" />}
          title={t('lib.colEmpty')}
          description={t('lib.colEmptyDesc')}
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus class="size-4" />
              {t('lib.createFirstCollection')}
            </Button>
          }
        />
      ) : (
        <div class="grid gap-3 sm:grid-cols-2">
          {colList.map((col) => (
            <a
              key={col.id}
              href={`/app/koleksi?id=${encodeURIComponent(col.id)}`}
              class="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--primary)] no-underline"
            >
              <div>
                <p class="font-semibold text-[var(--foreground)]">{col.name}</p>
                <p class="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                  {col.ayahIds.length} ayat
                </p>
              </div>
              <ArrowRight class="size-4 text-[var(--muted-foreground)]" />
            </a>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('lib.newCollection')}
        description={t('lib.newCollectionDesc')}
      >
        <form
          class="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (createCollection(colName)) {
              setColName('');
              setCreateOpen(false);
            }
          }}
        >
          <input
            id="create-collection-name"
            name="collectionName"
            aria-label={t('lib.newCollectionName')}
            type="text"
            maxLength={60}
            required
            value={colName}
            onInput={(e) => setColName((e.target as HTMLInputElement).value)}
            placeholder={t('lib.newCollectionPlaceholder')}
            class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
          <div class="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setCreateOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button size="sm" type="submit" disabled={!colName.trim()}>
              {t('lib.create')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ======================== DETAIL KOLEKSI ======================== */
export function CollectionDetailView() {
  const gate = useAuthGate();
  const [colId, setColId] = useState('');
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [renameOpen, setRenameOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  useEffect(() => {
    setColId(new URLSearchParams(window.location.search).get('id') || '');
    fetchQuranMeta().then((m) => setSurahs(m.surahs)).catch(() => {});
  }, []);

  const col = collections.value.find((c) => c.id === colId) ?? null;

  useEffect(() => {
    if (!col?.ayahIds.length) {
      setAyahs([]);
      return;
    }
    fetchAyahsByGlobalIds(col.ayahIds).then(setAyahs).catch(() => {});
  }, [col?.ayahIds]);

  const surahMap = useMemo(() => new Map(surahs.map((s) => [s.id, s])), [surahs]);

  if (gate === 'loading') {
    return (
      <div>
        <a
          href="/app/favorit"
          class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
        >
          <ArrowLeft class="size-3.5" />
          {t('lib.backToSaved')}
        </a>
        <PageHeader title={t('page.collections.title')} />
        <AuthGateSkeleton />
      </div>
    );
  }

  if (gate === 'guest') {
    return (
      <div>
        <a
          href="/app/favorit"
          class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
        >
          <ArrowLeft class="size-3.5" />
          {t('lib.backToSaved')}
        </a>
        <PageHeader title={t('page.collections.title')} />
        <LoginRequired description={t('lib.colLogin')} />
      </div>
    );
  }

  if (!col) {
    return (
      <div>
        <a
          href="/app/favorit"
          class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
        >
          <ArrowLeft class="size-3.5" />
          {t('lib.backToSaved')}
        </a>
        <EmptyState
          icon={<FolderPlus class="size-5" />}
          title={t('lib.colNotFound')}
          description={t('lib.colNotFoundDesc')}
          action={
            <Button href="/app/favorit" size="sm" variant="outline">
              <ArrowLeft class="size-4" />
              {t('lib.backToSaved')}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <a
        href="/app/favorit"
        class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
      >
        <ArrowLeft class="size-3.5" />
        {t('lib.backToSaved')}
      </a>

      <PageHeader
        title={col.name}
        description={t('page.collections.count', { count: col.ayahIds.length })}
        actions={
          <>
            {ayahs.length > 0 && (
              <Button
                size="sm"
                onClick={() =>
                  playAyah(
                    ayahs[0],
                    ayahs,
                    surahMap.get(ayahs[0].surahId)?.name ?? col.name
                  )
                }
              >
                <Play class="size-3.5" />
                {t('lib.playAll')}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setNameDraft(col.name);
                setRenameOpen(true);
              }}
            >
              <Pencil class="size-3.5" />
              {t('lib.rename')}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                deleteCollection(col.id);
                window.location.href = '/app/favorit';
              }}
            >
              <Trash2 class="size-3.5" />
              {t('common.delete')}
            </Button>
          </>
        }
      />

      {ayahs.length === 0 ? (
        <EmptyState
          icon={<BookOpen class="size-5" />}
          title={t('lib.colEmptyInside')}
          description={t('lib.colEmptyInsideDesc')}
          action={
            <Button href="/app/surah" size="sm">
              {t('lib.startReading')}
            </Button>
          }
        />
      ) : (
        <div class="space-y-4">
          {ayahs.map((a) => (
            <div key={a.i} class="space-y-1.5">
              <AyahCard
                ayah={a}
                surahName={surahMap.get(a.surahId)?.name ?? t('common.surah', { number: a.surahId })}
                queue={ayahs}
              />
              <div class="flex justify-end">
                <button
                  type="button"
                  onClick={() => toggleAyahInCollection(col.id, a.i)}
                  class="text-xs text-[var(--muted-foreground)] hover:text-[var(--destructive)] cursor-pointer"
                >
                  {t('lib.removeFromCollection')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={renameOpen} onClose={() => setRenameOpen(false)} title={t('lib.renameCollection')}>
        <form
          class="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            renameCollection(col.id, nameDraft);
            setRenameOpen(false);
          }}
        >
          <input
            id="rename-collection-name"
            name="renameCollection"
            aria-label={t('lib.renameAria')}
            type="text"
            maxLength={60}
            required
            value={nameDraft}
            onInput={(e) => setNameDraft((e.target as HTMLInputElement).value)}
            class="h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm"
          />
          <div class="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setRenameOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button size="sm" type="submit">
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ======================== CATATAN ======================== */
export function NotesView() {
  const gate = useAuthGate();
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<{ ayaId: number; surahId: number; ayahNumber: number; text: string } | null>(null);

  useEffect(() => {
    fetchQuranMeta().then((m) => setSurahs(m.surahs)).catch(() => {});
  }, []);

  const surahMap = useMemo(() => new Map(surahs.map((s) => [s.id, s])), [surahs]);
  const list = notes.value;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((n) => {
      const sName = surahMap.get(n.surahId)?.name.toLowerCase() ?? '';
      return n.text.toLowerCase().includes(q) || sName.includes(q);
    });
  }, [list, query, surahMap]);

  if (gate === 'loading') {
    return (
      <div>
        <PageHeader
          title={t('page.notes.title')}
          description={t('page.notes.desc')}
        />
        <AuthGateSkeleton />
      </div>
    );
  }

  if (gate === 'guest') {
    return (
      <div>
        <PageHeader
          title={t('page.notes.title')}
          description={t('page.notes.desc')}
        />
        <LoginRequired description={t('lib.notesLogin')} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t('page.notes.title')}
        description={t('page.notes.desc')}
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<NotebookPen class="size-5" />}
          title={t('lib.notesEmpty')}
          description={t('lib.notesEmptyDesc')}
          action={
            <Button href="/app/surah" size="sm">
              <BookOpen class="size-4" />
              {t('lib.startReading')}
            </Button>
          }
        />
      ) : (
        <div class="space-y-4">
          <div class="relative max-w-md">
            <Search class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <input
              id="notes-search"
              name="notesSearch"
              aria-label={t('lib.notesSearchAria')}
              type="text"
              value={query}
              onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
              placeholder={t('lib.notesSearchPlaceholder')}
              class="h-10 w-full rounded-xl border border-[var(--input)] bg-[var(--card)] pl-10 pr-3 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div class="space-y-3">
            {filtered.map((n) => {
              const sName = surahMap.get(n.surahId)?.name ?? `Surah ${n.surahId}`;
              return (
                <Card key={n.ayaId} class="p-4 sm:p-5">
                  <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="primary">
                      QS. {sName} : {n.ayahNumber}
                    </Badge>
                    <div class="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setEditing({
                            ayaId: n.ayaId,
                            surahId: n.surahId,
                            ayahNumber: n.ayahNumber,
                            text: n.text,
                          })
                        }
                      >
                        <Pencil class="size-3.5" />
                        {t('common.edit')}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        href={`/app/baca/${n.surahId}?ayat=${n.ayahNumber}`}
                      >
                        {t('lib.openVerse')}
                      </Button>
                    </div>
                  </div>
                  <p class="whitespace-pre-line text-sm leading-relaxed text-[var(--foreground)]">
                    {n.text}
                  </p>
                  <p class="mt-2 text-[11px] text-[var(--muted-foreground)]">
                    Diubah{' '}
                    {new Intl.DateTimeFormat('id-ID', {
                      dateStyle: 'medium',
                    }).format(new Date(n.updatedAt))}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {editing && (
        <Modal
          open={Boolean(editing)}
          onClose={() => setEditing(null)}
          title={t('lib.editNote', { ref: `${surahMap.get(editing.surahId)?.name ?? ''}:${editing.ayahNumber}` })}
        >
          <div class="space-y-3">
            <textarea
              id="edit-note-textarea"
              name="noteText"
              aria-label={t('lib.noteBodyAria')}
              rows={5}
              maxLength={2000}
              value={editing.text}
              onInput={(e) =>
                setEditing({ ...editing, text: (e.target as HTMLTextAreaElement).value })
              }
              class="w-full rounded-xl border border-[var(--input)] bg-[var(--background)] p-3 text-sm"
            />
            <div class="flex justify-between">
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  deleteAyahNote(editing.ayaId);
                  setEditing(null);
                }}
              >
                {t('common.delete')}
              </Button>
              <div class="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(null)}>
                  {t('common.cancel')}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    saveAyahNote(editing.ayaId, editing.surahId, editing.ayahNumber, editing.text);
                    setEditing(null);
                  }}
                >
                  {t('common.save')}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ======================== SURAH PILIHAN ======================== */
export function SavedSurahsView() {
  const gate = useAuthGate();
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const ids = savedSurahs.value;

  useEffect(() => {
    fetchQuranMeta().then((m) => setSurahs(m.surahs)).catch(() => {});
  }, []);

  const list = surahs.filter((s) => ids.includes(s.id));

  if (gate === 'loading') {
    return (
      <div>
        <PageHeader
          title={t('page.starred.title')}
          description={t('page.starred.desc')}
        />
        <AuthGateSkeleton />
      </div>
    );
  }

  if (gate === 'guest') {
    return (
      <div>
        <PageHeader
          title={t('page.starred.title')}
          description={t('page.starred.desc')}
        />
        <LoginRequired description={t('lib.starredLogin')} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t('page.starred.title')}
        description={t('page.starred.desc')}
      />

      {ids.length === 0 ? (
        <EmptyState
          icon={<Star class="size-5" />}
          title={t('lib.starredEmpty')}
          description={t('lib.starredEmptyDesc')}
          action={
            <Button href="/app/surah" size="sm">
              <BookOpen class="size-4" />
              {t('lib.viewSurahs')}
            </Button>
          }
        />
      ) : (
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <div
              key={s.id}
              class="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--primary)]"
            >
              <a
                href={`/app/baca/${s.id}`}
                class="flex min-w-0 flex-1 items-center gap-3 no-underline"
              >
                <Rosette number={s.id} />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-[var(--foreground)]">{s.name}</p>
                  <p class="truncate text-xs text-[var(--muted-foreground)]">
                    {s.meaning} · {t('lib.ayahSuffix', { count: s.ayahCount })}
                  </p>
                </div>
              </a>
              <button
                type="button"
                onClick={() => toggleSavedSurah(s.id)}
                aria-label={t('lib.removeStarred')}
                class="rounded-lg p-1.5 text-[var(--primary)] hover:bg-[var(--muted)] cursor-pointer"
              >
                <Star class="size-4 fill-current" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}