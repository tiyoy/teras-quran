import { useEffect, useState } from 'preact/hooks';
import { Bell, CheckCircle2, Circle, Target } from 'lucide-preact';
import { onboardingHidden, setOnboardingHidden } from '@/stores/onboarding';
import { readingGoal, setReadingGoal, type ReadingGoal } from '@/stores/progress';
import { reminderSettings } from '@/stores/reminders';
import { showToast } from '@/stores/toast';
import { useAuthGate } from '@/components/auth/LoginRequired';
import { Button, Card, Modal } from '@/components/ui/Primitives';

function formatGoalSummary(goal: ReadingGoal): string {
  const unitLabel = goal.unit === 'ayah' ? 'ayat' : goal.unit === 'page' ? 'halaman' : 'juz';
  return `Target aktif: ${goal.amount} ${unitLabel} per hari.`;
}

export function GettingStartedCard() {
  const authGate = useAuthGate();
  const [mounted, setMounted] = useState(false);

  // Inline Target Harian modal state
  const [goalOpen, setGoalOpen] = useState(false);
  const [unit, setUnit] = useState<ReadingGoal['unit']>('page');
  const [amount, setAmount] = useState(1);
  const [targetDate, setTargetDate] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || onboardingHidden.value) return null;

  const goal = readingGoal.value;
  const rem = reminderSettings.value;
  const goalDone = Boolean(goal);
  const reminderDone = rem.enabled;
  const completedCount = (goalDone ? 1 : 0) + (reminderDone ? 1 : 0);
  const pct = (completedCount / 2) * 100;

  function handleHide() {
    setOnboardingHidden(true);
    showToast('Kartu Langkah awal disembunyikan.', {
      description: 'Kamu bisa menampilkannya lagi di Pengaturan → Tampilan.',
      duration: 6000,
      action: {
        label: 'Urungkan',
        onClick: () => setOnboardingHidden(false),
      },
    });
  }

  function openGoalModal() {
    setUnit(goal?.unit ?? 'page');
    setAmount(goal?.amount ?? 1);
    setTargetDate(goal?.targetDate ?? '');
    setGoalOpen(true);
  }

  return (
    <>
      <Card key="dash-getting-started" class="p-5">
        {/* Header Row */}
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold tracking-tight text-[var(--foreground)]">
              Langkah awal
            </h2>
            <p class="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
              {completedCount} dari 2 selesai
            </p>
          </div>
          <button
            type="button"
            onClick={handleHide}
            class="shrink-0 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
          >
            Sembunyikan
          </button>
        </div>

        {/* Flat Solid Progress Bar */}
        <div
          class="mt-3.5 h-1 w-full overflow-hidden rounded-full bg-[var(--muted)]"
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={2}
          aria-label="Progres langkah awal"
        >
          <div
            class="h-full rounded-full bg-[var(--primary)] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Checklist Rows */}
        <div class="mt-1 divide-y divide-[var(--border)]">
          {/* Step 1: Target harian */}
          <div class="flex items-center justify-between gap-3 py-3.5">
            <div class="flex min-w-0 items-center gap-3">
              {goalDone ? (
                <CheckCircle2 class="size-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              ) : (
                <Circle class="size-5 shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
              )}
              <div class="min-w-0">
                <p class="text-sm font-semibold text-[var(--foreground)]">
                  Tetapkan target harian
                </p>
                <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {goal ? formatGoalSummary(goal) : 'Misalnya 1 halaman sehari.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openGoalModal}
              class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--muted)] transition-colors cursor-pointer"
            >
              <Target class="size-3.5 text-[var(--primary)]" />
              {goalDone ? 'Ubah target' : 'Atur target'}
            </button>
          </div>

          {/* Step 2: Pengingat harian */}
          <div class="flex items-center justify-between gap-3 py-3.5">
            <div class="flex min-w-0 items-center gap-3">
              {reminderDone ? (
                <CheckCircle2 class="size-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              ) : (
                <Circle class="size-5 shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
              )}
              <div class="min-w-0">
                <p class="text-sm font-semibold text-[var(--foreground)]">Atur pengingat</p>
                <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {reminderDone
                    ? `Aktif setiap hari pukul ${rem.time}.`
                    : 'Pengingat harian untuk membaca.'}
                </p>
              </div>
            </div>
            <a
              href="/app/pengaturan?tab=pengingat"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--muted)] transition-colors no-underline"
            >
              <Bell class="size-3.5 text-[var(--primary)]" />
              {reminderDone ? 'Ubah' : 'Atur'}
            </a>
          </div>
        </div>

        {/* Footer Notes & Guide Link */}
        <div class="mt-2 space-y-1.5 text-xs">
          {authGate === 'guest' && (
            <p class="text-[var(--muted-foreground)]">
              Pengaturan ini tersimpan di perangkat ini saja.{' '}
              <a
                href="/auth/register"
                class="font-medium text-[var(--primary)] hover:underline no-underline"
              >
                Buat akun
              </a>
            </p>
          )}
          <p>
            <a
              href="/panduan"
              class="font-medium text-[var(--primary)] hover:underline no-underline"
            >
              Baca panduan memulai
            </a>
          </p>
        </div>
      </Card>

      {/* Inline Daily Reading Goal Modal */}
      <Modal
        open={goalOpen}
        onClose={() => setGoalOpen(false)}
        title="Target harian"
        description="Pilih satuan dan jumlah yang ingin kamu baca setiap hari."
      >
        <div class="space-y-4 text-sm">
          <div>
            <p class="mb-1.5 text-xs font-medium text-[var(--muted-foreground)]">Pilihan cepat</p>
            <div class="flex flex-wrap gap-1.5">
              {[
                { label: '1 halaman', u: 'page' as const, a: 1 },
                { label: '10 ayat', u: 'ayah' as const, a: 10 },
                { label: '2 halaman', u: 'page' as const, a: 2 },
                { label: '1 juz', u: 'juz' as const, a: 1 },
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
              Satuan
              <select
                id="onboarding-goal-unit"
                name="onboardingGoalUnit"
                value={unit}
                onChange={(e) => setUnit((e.target as HTMLSelectElement).value as ReadingGoal['unit'])}
                class="mt-1 h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-2.5 text-sm text-[var(--foreground)]"
              >
                <option value="ayah">Ayat</option>
                <option value="page">Halaman</option>
                <option value="juz">Juz</option>
              </select>
            </label>
            <label class="text-xs font-medium text-[var(--muted-foreground)]">
              Jumlah per hari
              <input
                id="onboarding-goal-amount"
                name="onboardingGoalAmount"
                type="number"
                min={1}
                value={amount}
                onInput={(e) => setAmount(Math.max(1, Number((e.target as HTMLInputElement).value)))}
                class="mt-1 h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] tabular-nums"
              />
            </label>
          </div>

          <label class="block text-xs font-medium text-[var(--muted-foreground)]">
            Target tanggal khatam (opsional)
            <input
              id="onboarding-goal-date"
              name="onboardingGoalTargetDate"
              type="date"
              value={targetDate}
              onInput={(e) => setTargetDate((e.target as HTMLInputElement).value)}
              class="mt-1 h-10 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)]"
            />
          </label>

          <div class="flex justify-between pt-2">
            {goal ? (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setReadingGoal(null);
                  setGoalOpen(false);
                }}
              >
                Hapus target
              </Button>
            ) : (
              <div />
            )}
            <div class="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setGoalOpen(false)}>
                Batal
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setReadingGoal({
                    unit,
                    amount: Math.max(1, amount),
                    targetDate: targetDate || null,
                  });
                  setGoalOpen(false);
                }}
              >
                Simpan target
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
