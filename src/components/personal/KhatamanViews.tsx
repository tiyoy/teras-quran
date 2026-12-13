import { useEffect, useState } from 'preact/hooks';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
  Users,
} from 'lucide-preact';
import {
  claimKhatamanJuz,
  createKhatamanGroup,
  deleteKhatamanGroup,
  leaveKhatamanGroup,
  myKhatamanGroups,
  releaseKhatamanJuz,
  renameKhatamanGroup,
  startNextKhatamanRound,
  subscribeKhatamanGroup,
  toggleKhatamanJuzDone,
  type KhatamanGroup,
} from '@/stores/khataman';
import { currentUid } from '@/stores/auth';
import { fetchQuranMeta, type JuzRef } from '@/lib/quran/api';
import { showToast } from '@/stores/toast';
import { AuthGateSkeleton, LoginRequired, useAuthGate } from '@/components/auth/LoginRequired';
import { Badge, Button, Card, EmptyState, Modal, PageHeader } from '@/components/ui/Primitives';
import { t } from '@/stores/locale';
import { ProgressBar } from '@/components/ui/motion';

/* ======================== LIST KHATAMAN ======================== */
export function KhatamanListView() {
  const gate = useAuthGate();
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<KhatamanGroup | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [deleting, setDeleting] = useState<KhatamanGroup | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const groups = myKhatamanGroups.value;

  if (gate === 'loading') {
    return (
      <div>
        <PageHeader
          title={t('page.khataman.title')}
          description={t('page.khataman.desc')}
        />
        <AuthGateSkeleton />
      </div>
    );
  }

  async function onCreate(e: Event) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const created = await createKhatamanGroup(title);
      if (created) {
        setTitle('');
        window.location.href = `/app/khataman/grup?id=${encodeURIComponent(created.id)}`;
      }
    } finally {
      setBusy(false);
    }
  }

  function openRename(group: KhatamanGroup) {
    setEditing(group);
    setEditTitle(group.title);
  }

  async function onRename(e: Event) {
    e.preventDefault();
    if (!editing || !editTitle.trim()) return;
    setBusyAction(true);
    try {
      const updated = await renameKhatamanGroup(editing.id, editTitle);
      if (updated) setEditing(null);
    } catch {
      showToast(t('khataman.notCreator'), { variant: 'error' });
    } finally {
      setBusyAction(false);
    }
  }

  async function onDelete() {
    if (!deleting) return;
    setBusyAction(true);
    try {
      await deleteKhatamanGroup(deleting.id);
      setDeleting(null);
    } catch {
      showToast(t('khataman.notCreator'), { variant: 'error' });
    } finally {
      setBusyAction(false);
    }
  }

  if (gate === 'guest') {
    return (
      <div>
        <PageHeader
          title={t('page.khataman.title')}
          description={t('page.khataman.desc')}
        />
        <LoginRequired description={t('khataman.loginHint')} />
      </div>
    );
  }

  return (
    <div class="space-y-6">
      <PageHeader
        title={t('page.khataman.title')}
        description={t('page.khataman.desc')}
      />

      <Card class="p-5 sm:p-6">
        <form onSubmit={onCreate} class="space-y-3">
          <label class="block text-sm font-semibold" for="khataman-name">
            {t('khataman.nameLabel')}
          </label>
          <input
            id="khataman-name"
            type="text"
            maxLength={60}
            required
            value={title}
            onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
            placeholder={t('khataman.namePlaceholder')}
            class="h-10 w-full rounded-xl border border-[var(--input)] bg-[var(--background)] px-3.5 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
          <p class="text-xs text-[var(--muted-foreground)]">
            {t('khataman.nameHint')}
          </p>
          <Button type="submit" size="sm" disabled={busy || !title.trim()}>
            <Plus class="size-4" />
            {t('khataman.create')}
          </Button>
        </form>
      </Card>

      <div>
        <h2 class="mb-3 text-sm font-semibold">{t('khataman.mine')}</h2>
        {groups.length === 0 ? (
          <EmptyState
            icon={<Users class="size-5" />}
            title={t('khataman.emptyTitle')}
            description={t('khataman.emptyDesc')}
          />
        ) : (
          <div class="grid gap-3 sm:grid-cols-2">
            {groups.map((g) => {
              const canManage = g.createdBy === (currentUid.value ?? 'local-user');
              return (
                <div
                  key={g.id}
                  class="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 pl-4 transition-colors hover:border-[var(--primary)]"
                >
                  <a
                    href={`/app/khataman/grup?id=${encodeURIComponent(g.id)}`}
                    class="flex min-w-0 flex-1 items-center justify-between py-2 no-underline"
                  >
                    <div class="min-w-0">
                      <p class="truncate font-semibold text-[var(--foreground)]">{g.title}</p>
                      <p class="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                        {t('khataman.groupMeta', { round: g.round, done: g.doneCount })}
                      </p>
                    </div>
                    <ArrowRight class="size-4 shrink-0 text-[var(--muted-foreground)]" />
                  </a>
                  {canManage && (
                    <div class="flex shrink-0 items-center gap-1 border-l border-[var(--border)] pl-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openRename(g)}
                        aria-label={t('khataman.editAction')}
                        title={t('khataman.editAction')}
                      >
                        <Pencil class="size-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        class="text-[var(--destructive)]"
                        onClick={() => setDeleting(g)}
                        aria-label={t('khataman.deleteAction')}
                        title={t('khataman.deleteAction')}
                      >
                        <Trash2 class="size-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={editing !== null}
        onClose={() => {
          if (!busyAction) setEditing(null);
        }}
        title={t('khataman.editTitle')}
        maxWidth="max-w-sm"
      >
        <form onSubmit={onRename} class="space-y-3">
          <label class="block text-sm font-semibold" for="khataman-rename">
            {t('khataman.nameLabel')}
          </label>
          <input
            id="khataman-rename"
            type="text"
            maxLength={60}
            required
            value={editTitle}
            onInput={(e) => setEditTitle((e.target as HTMLInputElement).value)}
            class="h-10 w-full rounded-xl border border-[var(--input)] bg-[var(--background)] px-3.5 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
          <div class="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busyAction}
              onClick={() => setEditing(null)}
            >
              {t('khataman.cancel')}
            </Button>
            <Button type="submit" size="sm" disabled={busyAction || !editTitle.trim()}>
              {t('khataman.saveTitle')}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => {
          if (!busyAction) setDeleting(null);
        }}
        title={t('khataman.deleteTitle')}
        description={t('khataman.deleteDesc')}
        maxWidth="max-w-sm"
      >
        <div class="flex justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busyAction}
            onClick={() => setDeleting(null)}
          >
            {t('khataman.cancel')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={busyAction}
            onClick={onDelete}
          >
            <Trash2 class="size-3.5" />
            {t('khataman.deleteAction')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

/* ======================== GROUP KHATAMAN ======================== */
export function KhatamanGroupView() {
  const gate = useAuthGate();
  const [groupId, setGroupId] = useState('');
  const [group, setGroup] = useState<KhatamanGroup | null>(null);
  const [juzRefs, setJuzRefs] = useState<JuzRef[]>([]);
  const [loading, setLoading] = useState(true);

  const actorUid = currentUid.value ?? 'local-user';

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id') || '';
    setGroupId(id);
    fetchQuranMeta().then((m) => setJuzRefs(m.juzs)).catch(() => {});
    if (!id) {
      setLoading(false);
      return;
    }
    const unsub = subscribeKhatamanGroup(id, (g) => {
      setGroup(g);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (gate === 'loading') {
    return (
      <div>
        <a
          href="/app/khataman"
          class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
        >
          <ArrowLeft class="size-3.5" />
          {t('khataman.backToList')}
        </a>
        <PageHeader title={t('page.khataman.title')} />
        <AuthGateSkeleton />
      </div>
    );
  }

  if (gate === 'guest') {
    return (
      <div>
        <a
          href="/app/khataman"
          class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
        >
          <ArrowLeft class="size-3.5" />
          {t('khataman.backToList')}
        </a>
        <PageHeader title={t('page.khataman.title')} />
        <LoginRequired description={t('khataman.loginHint')} />
      </div>
    );
  }

  async function shareLink() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: group?.title || t('page.khataman.title'),
          text: t('khataman.shareText', { title: group?.title ?? '' }),
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        showToast(t('khataman.linkCopied'), { variant: 'success' });
      }
    } catch {
      showToast(t('khataman.linkCopyFailed'), { variant: 'error' });
    }
  }

  async function act(fn: () => Promise<KhatamanGroup | null>) {
    try {
      const updated = await fn();
      if (updated) setGroup(updated);
    } catch (err) {
      const msg = (err as Error)?.message === 'taken' ? t('khataman.taken') : t('khataman.saveFailed');
      showToast(msg, { variant: 'error' });
    }
  }

  if (loading) {
    return <div class="tq-skeleton h-64 rounded-2xl" />;
  }

  if (!group) {
    return (
      <div>
        <a
          href="/app/khataman"
          class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
        >
          <ArrowLeft class="size-3.5" />
          {t('khataman.backToList')}
        </a>
        <EmptyState
          icon={<Users class="size-5" />}
          title={t('khataman.notFound')}
          description={t('khataman.notFoundDesc')}
          action={
            <Button href="/app/khataman" size="sm" variant="outline">
              <ArrowLeft class="size-4" />
              {t('khataman.backToKhataman')}
            </Button>
          }
        />
      </div>
    );
  }

  const pct = Math.round((group.doneCount / 30) * 100);
  const canStartNewRound = group.createdBy === (currentUid.value ?? 'local-user');

  return (
    <div class="space-y-5">
      <a
        href="/app/khataman"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline no-underline"
      >
        <ArrowLeft class="size-3.5" />
        {t('khataman.backToList')}
      </a>

      <PageHeader
        title={group.title}
        description={t('page.khataman.round', { round: group.round, done: group.doneCount, pct })}
        actions={
          <>
            <Button size="sm" variant="outline" onClick={shareLink}>
              <Share2 class="size-3.5" />
              {t('khataman.share')}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={async () => {
                await leaveKhatamanGroup(groupId);
                window.location.href = '/app/khataman';
              }}
            >
              <LogOut class="size-3.5" />
              {t('khataman.leave')}
            </Button>
          </>
        }
      />

      <Card class="p-4">
        <ProgressBar class="h-2.5" value={pct} label={t('khataman.progressLabel')} />
        {group.doneCount >= 30 && (
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--primary)]/30 bg-[var(--accent)] p-3.5">
            <div>
              <p class="text-sm font-bold text-[var(--accent-foreground)]">{t('khataman.completeTitle')}</p>
              <p class="text-xs text-[var(--accent-foreground)]/80">
                {t('khataman.completeDesc')}
              </p>
            </div>
            {canStartNewRound ? (
              <Button size="sm" onClick={() => act(() => startNextKhatamanRound(groupId))}>
                <RefreshCw class="size-3.5" />
                {t('khataman.startNewRound')}
              </Button>
            ) : (
              <p class="text-xs font-medium text-[var(--accent-foreground)]/80">
                {t('khataman.waitCreator')}
              </p>
            )}
          </div>
        )}
      </Card>

      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => {
          const slot = group.slots[String(juz)];
          const isMine = slot?.uid === actorUid;
          const isDone = Boolean(slot?.doneAt);
          const ref = juzRefs.find((r) => r.juz === juz);

  return (
            <Card
              key={juz}
              class={`flex flex-col justify-between p-4 ${
                isDone
                  ? 'border-[var(--primary)] bg-[var(--accent)]/40'
                  : isMine
                    ? 'border-[var(--primary)]/60'
                    : ''
              }`}
            >
              <div class="mb-3 flex items-start justify-between gap-2">
                <div>
                  <p class="text-sm font-bold tabular-nums">{t('khataman.juzN', { juz })}</p>
                  {ref && (
                    <p class="text-[11px] text-[var(--muted-foreground)]">
                      {t('khataman.startsAt', { ref: `${ref.surahName}:${ref.ayah}` })}
                    </p>
                  )}
                </div>
                {!slot ? (
                  <Badge>{t('khataman.empty')}</Badge>
                ) : isDone ? (
                  <Badge variant="success">
                    <Check class="size-3" />
                    {t('khataman.done')}
                  </Badge>
                ) : isMine ? (
                  <Badge variant="primary">{t('khataman.yours')}</Badge>
                ) : (
                  <Badge variant="gold">{slot.name || t('settings.readerFallback')}</Badge>
                )}
              </div>

              <div class="flex flex-wrap gap-1.5">
                {!slot && (
                  <Button
                    size="sm"
                    variant="secondary"
                    class="w-full"
                    onClick={() => act(() => claimKhatamanJuz(groupId, juz))}
                  >
                    {t('khataman.claim', { juz })}
                  </Button>
                )}

                {isMine && !isDone && (
                  <>
                    {ref && (
                      <Button
                        size="sm"
                        variant="outline"
                        href={`/app/baca/${ref.surah}?ayat=${ref.ayah}`}
                      >
                        <BookOpen class="size-3.5" />
                        {t('khataman.read')}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={() => act(() => toggleKhatamanJuzDone(groupId, juz, true))}
                    >
                      {t('khataman.done')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => act(() => releaseKhatamanJuz(groupId, juz))}
                    >
                      {t('khataman.release')}
                    </Button>
                  </>
                )}

                {isMine && isDone && (
                  <Button
                    size="sm"
                    variant="outline"
                    class="w-full"
                    onClick={() => act(() => toggleKhatamanJuzDone(groupId, juz, false))}
                  >
                    {t('khataman.undoDone')}
                  </Button>
                )}

                {slot && !isMine && (
                  <p class="text-xs text-[var(--muted-foreground)]">
                    {t('khataman.claimedBy', { name: slot.name || t('settings.readerFallback') })}
                  </p>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}