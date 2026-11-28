import { signal } from '@preact/signals';
import { readStorage, removeStorage, writeStorage } from '@/lib/storage';

const HIDDEN_KEY = 'tq:onboarding:hidden';

export const onboardingHidden = signal<boolean>(readStorage<boolean>(HIDDEN_KEY, false));

export function setOnboardingHidden(hidden: boolean): void {
  onboardingHidden.value = hidden;
  if (hidden) {
    writeStorage(HIDDEN_KEY, true);
  } else {
    removeStorage(HIDDEN_KEY);
  }
}
