import {
  BookHeart,
  BookMarked,
  BookOpen,
  Bookmark,
  CircleDot,
  Clock,
  Compass,
  FileText,
  Heart,
  House,
  Layers,
  Library,
  LifeBuoy,
  Milestone,
  NotebookPen,
  ScrollText,
  Search,
  Settings,
  Shuffle,
  Sparkles,
  Speech,
  Star,
  Sun,
  TrendingUp,
  Users,
} from 'lucide-preact';
import type { ComponentType } from 'preact';

export interface NavItemDef {
  href: string;
  labelKey: string;
  descriptionKey: string;
  icon: ComponentType<{ class?: string }>;
  matchPrefixes?: string[];
}

export interface NavGroupDef {
  titleKey: string;
  items: NavItemDef[];
}

export const NAV_GROUPS: readonly NavGroupDef[] = [
  {
    titleKey: 'nav.groups.quran',
    items: [
      { href: '/app', labelKey: 'nav.dashboard', descriptionKey: 'nav.dashboard.desc', icon: House },
      {
        href: '/app/surah',
        labelKey: 'nav.surahs',
        descriptionKey: 'nav.surahs.desc',
        icon: BookOpen,
        matchPrefixes: ['/app/baca/', '/app/tafsir'],
      },
      { href: '/app/juz', labelKey: 'nav.juz', descriptionKey: 'nav.juz.desc', icon: Layers },
      {
        href: '/app/halaman',
        labelKey: 'nav.pages',
        descriptionKey: 'nav.pages.desc',
        icon: FileText,
        matchPrefixes: ['/app/halaman/'],
      },
      { href: '/app/manzil', labelKey: 'nav.manzil', descriptionKey: 'nav.manzil.desc', icon: Milestone },
      { href: '/app/ruku', labelKey: 'nav.ruku', descriptionKey: 'nav.ruku.desc', icon: Library },
      { href: '/app/sajda', labelKey: 'nav.sajda', descriptionKey: 'nav.sajda.desc', icon: Sparkles },
      { href: '/app/tajwid', labelKey: 'nav.tajwid', descriptionKey: 'nav.tajwid.desc', icon: Speech },
      { href: '/app/cari', labelKey: 'nav.search', descriptionKey: 'nav.search.desc', icon: Search },
    ],
  },
  {
    titleKey: 'nav.groups.personal',
    items: [
      { href: '/app/bacaanku', labelKey: 'nav.lastRead', descriptionKey: 'nav.lastRead.desc', icon: Bookmark },
      {
        href: '/app/favorit',
        labelKey: 'nav.favorites',
        descriptionKey: 'nav.favorites.desc',
        icon: Heart,
        matchPrefixes: ['/app/koleksi'],
      },
      { href: '/app/catatan', labelKey: 'nav.notes', descriptionKey: 'nav.notes.desc', icon: NotebookPen },
      { href: '/app/surah-pilihan', labelKey: 'nav.savedSurahs', descriptionKey: 'nav.savedSurahs.desc', icon: Star },
      { href: '/app/progres', labelKey: 'nav.progress', descriptionKey: 'nav.progress.desc', icon: TrendingUp },
      {
        href: '/app/hafalan',
        labelKey: 'nav.hifz',
        descriptionKey: 'nav.hifz.desc',
        icon: BookHeart,
        matchPrefixes: ['/app/sambung-ayat'],
      },
      {
        href: '/app/khataman',
        labelKey: 'nav.khataman',
        descriptionKey: 'nav.khataman.desc',
        icon: Users,
        matchPrefixes: ['/app/khataman/'],
      },
    ],
  },
  {
    titleKey: 'nav.groups.worship',
    items: [
      { href: '/app/sholat', labelKey: 'nav.prayerTimes', descriptionKey: 'nav.prayerTimes.desc', icon: Clock },
      { href: '/app/kiblat', labelKey: 'nav.qibla', descriptionKey: 'nav.qibla.desc', icon: Compass },
      { href: '/app/tasbih', labelKey: 'nav.tasbih', descriptionKey: 'nav.tasbih.desc', icon: CircleDot },
      { href: '/app/asmaul-husna', labelKey: 'nav.asmaulHusna', descriptionKey: 'nav.asmaulHusna.desc', icon: Sun },
      { href: '/app/doa-harian', labelKey: 'nav.doa', descriptionKey: 'nav.doa.desc', icon: BookMarked },
      { href: '/app/sholawat', labelKey: 'nav.sholawat', descriptionKey: 'nav.sholawat.desc', icon: ScrollText },
    ],
  },
];

export const BOTTOM_SIDEBAR_ITEMS: readonly NavItemDef[] = [
  { href: '/panduan', labelKey: 'nav.guide', descriptionKey: 'nav.guide.desc', icon: LifeBuoy },
  { href: '/app/pengaturan', labelKey: 'nav.settings', descriptionKey: 'nav.settings.desc', icon: Settings },
];

export interface MobileNavGroupDef {
  id: 'beranda' | 'quran' | 'pribadi' | 'ibadah' | 'pengaturan';
  labelKey: string;
  titleKey: string;
  icon: ComponentType<{ class?: string }>;
  href?: string;
  items?: readonly NavItemDef[];
}

export const MOBILE_NAV_GROUPS: readonly MobileNavGroupDef[] = [
  {
    id: 'beranda',
    labelKey: 'nav.dashboard',
    titleKey: 'nav.dashboard',
    icon: House,
    href: '/app',
  },
  {
    id: 'quran',
    labelKey: 'nav.quranRoot',
    titleKey: 'nav.quranRoot',
    icon: BookOpen,
    items: NAV_GROUPS[0].items.filter((it) => it.href !== '/app'),
  },
  {
    id: 'pribadi',
    labelKey: 'nav.mobile.personal',
    titleKey: 'nav.mobile.personal',
    icon: Bookmark,
    items: [
      ...NAV_GROUPS[1].items.map((item) =>
        item.href === '/app/hafalan' ? { ...item, matchPrefixes: undefined } : item
      ),
      {
        href: '/app/sambung-ayat',
        labelKey: 'nav.sambungAyah',
        descriptionKey: 'nav.sambungAyah.desc',
        icon: Shuffle,
      },
    ],
  },
  {
    id: 'ibadah',
    labelKey: 'nav.mobile.worship',
    titleKey: 'nav.mobile.worship',
    icon: Compass,
    items: NAV_GROUPS[2].items,
  },
  {
    id: 'pengaturan',
    labelKey: 'nav.settings',
    titleKey: 'nav.settings',
    icon: Settings,
    href: '/app/pengaturan',
  },
];

export function isMobileGroupActive(group: MobileNavGroupDef, pathname: string): boolean {
  if (group.href) {
    const clean = pathname.replace(/\/+$/, '') || '/';
    const target = group.href.replace(/\/+$/, '') || '/';
    return clean === target;
  }
  return Boolean(group.items?.some((item) => isNavItemActive(item, pathname)));
}

export const ALL_NAV_ITEMS: readonly NavItemDef[] = [
  ...NAV_GROUPS.flatMap((g) => g.items),
  ...BOTTOM_SIDEBAR_ITEMS,
];

export function isNavItemActive(item: NavItemDef, pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const target = item.href.replace(/\/+$/, '') || '/';
  if (clean === target) return true;
  if (item.matchPrefixes?.some((p) => clean.startsWith(p))) return true;
  return false;
}
