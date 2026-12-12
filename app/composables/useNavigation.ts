import type { Component } from 'vue'
import {
  ArrowLeftRight,
  Bot,
  BookOpen,
  GraduationCap,
  Headphones,
  CalendarDays,
  ImageUp,
  StickyNote,
  Calculator,
  Compass,
  HeartPulse,
  House,
  ShoppingCart,
  CandlestickChart,
  Landmark,
  Map as MapIcon,
  LayoutDashboard,
  PiggyBank,
  ReceiptText,
  Repeat,
  Scale,
  Sprout,
  TrendingUp,
  Wallet,
  Target,
  Trophy
} from 'lucide-vue-next'

/**
 * Hidden in basic view: the finance detail beyond Overview and Investing, plus
 * Goals, Personal stats, Shopping list and Calendar. Matched on route, since a
 * label can be renamed without anyone thinking to update this.
 */
const BASIC_HIDDEN_ROUTES = new Set([
  '/finance/income',
  '/finance/expenses',
  '/finance/portfolio',
  '/finance/trades',
  '/investments',
  '/goals',
  '/stats',
  '/shopping',
  '/calendar'
])

export interface NavItem {
  label: string
  /** A shorter label for the Lavender top bar. */
  short?: string
  to: string
  icon: Component
  match?: string[]
  /** The AI entries, drawn apart from the rest. */
  accent?: boolean
  children?: NavItem[]
}

/**
 * The teen themes' menu, worded as in their designs. It reaches the same
 * pages, without the investing tools, and is never cut down by basic view.
 */
function teenNavigation(aiLabel: string): NavItem[] {
  return [
    { label: 'Domov', to: '/dashboard', icon: LayoutDashboard },
    {
      label: 'Domače naloge',
      to: '/priorities',
      icon: Target,
      children: [
        { label: 'Domače naloge', to: '/priorities', icon: Target },
        { label: 'Dnevna rutina', to: '/priorities/routine', icon: Repeat }
      ]
    },
    { label: 'Cilji', to: '/goals', icon: Trophy },
    { label: 'Akcijski načrt', to: '/game-plan', icon: MapIcon },
    {
      label: 'Žepnina',
      to: '/finance',
      icon: PiggyBank,
      children: [
        { label: 'Pregled', to: '/finance', icon: Wallet },
        { label: 'Prihodki', to: '/finance/income', icon: Landmark },
        { label: 'Odhodki', to: '/finance/expenses', icon: ReceiptText }
      ]
    },
    { label: 'Šport in zdravje', to: '/stats', icon: HeartPulse },
    { label: 'Nakupovalni seznam', to: '/shopping', icon: ShoppingCart },
    { label: 'Koledar', to: '/calendar', icon: CalendarDays },
    {
      label: 'Dnevnik',
      to: '/diary',
      icon: BookOpen,
      children: [
        { label: 'Dnevnik', to: '/diary', icon: BookOpen },
        { label: 'Zapiski', to: '/diary/notes', icon: StickyNote },
        { label: 'Uvoz', to: '/diary/import', icon: ImageUp }
      ]
    },
    { label: 'Pametni dom', to: '/smart-home', icon: House },
    { label: aiLabel, to: '/assistant', icon: Bot, accent: true },
    {
      label: 'Učenje z AI',
      to: '/learning',
      icon: GraduationCap,
      children: [
        { label: 'Zvezek', to: '/learning', icon: GraduationCap },
        { label: 'Claudemy', to: '/learning/claudemy', icon: Headphones, match: ['/learning/claudemy'] }
      ]
    }
  ]
}

export function useNavigation() {
  const { isBasic } = useViewMode()
  const { theme, isTeen } = useAppTheme()

  const all: NavItem[] = [
    { label: 'Pregled', to: '/dashboard', icon: LayoutDashboard },
    {
      label: 'Finance',
      to: '/finance',
      icon: PiggyBank,
      // Investments lives at its own top-level route, so Finance has to claim it explicitly
      // for the sidebar to stay expanded and highlighted while you are in there.
      match: ['/investments'],
      children: [
        { label: 'Pregled', to: '/finance', icon: Wallet },
        { label: 'Vlaganje', to: '/finance/investing', icon: TrendingUp },
        { label: 'Prihodki', to: '/finance/income', icon: Landmark },
        { label: 'Odhodki', to: '/finance/expenses', icon: ReceiptText },
        { label: 'Upravljanje portfelja', to: '/finance/portfolio', icon: Scale },
        { label: 'Aktivni posli', to: '/finance/trades', icon: ArrowLeftRight },
        { label: 'Naložbe', to: '/investments', icon: CandlestickChart, match: ['/investments'] },
        { label: 'Naložbeni kalkulator', to: '/investments/calculator', icon: Calculator }
      ]
    },
    {
      label: 'Naloge',
      to: '/priorities',
      icon: Target,
      children: [
        { label: 'Pregled', to: '/priorities', icon: Target },
        { label: 'Dnevna rutina', to: '/priorities/routine', icon: Repeat }
      ]
    },
    {
      label: 'Cilji',
      to: '/goals',
      icon: Trophy,
      children: [
        { label: 'Pregled', to: '/goals', icon: Trophy },
        { label: 'Vodnik za navade', to: '/goals/guide', icon: Compass }
      ]
    },
    { label: 'Osebni akcijski načrt', short: 'Akcijski načrt', to: '/game-plan', icon: MapIcon },
    {
      label: 'Moji podatki',
      short: 'Statistika',
      to: '/stats',
      icon: HeartPulse,
      children: [
        { label: 'Pregled', to: '/stats', icon: HeartPulse },
        { label: 'Osebna rast', to: '/stats/growth', icon: Sprout }
      ]
    },
    { label: 'Nakupovalni seznam', short: 'Nakupi', to: '/shopping', icon: ShoppingCart },
    { label: 'Koledar', to: '/calendar', icon: CalendarDays },
    {
      label: 'Dnevnik',
      to: '/diary',
      icon: BookOpen,
      children: [
        { label: 'Pregled', to: '/diary', icon: BookOpen },
        { label: 'Zapiski', to: '/diary/notes', icon: StickyNote },
        { label: 'Uvoz', to: '/diary/import', icon: ImageUp }
      ]
    },
    { label: 'Pametni dom', to: '/smart-home', icon: House },
    { label: 'Pomočnik AI', to: '/assistant', icon: Bot, accent: true },
    {
      label: 'Učenje z AI',
      to: '/learning',
      icon: GraduationCap,
      accent: true,
      children: [
        { label: 'Zvezek', to: '/learning', icon: GraduationCap },
        { label: 'Claudemy', to: '/learning/claudemy', icon: Headphones, match: ['/learning/claudemy'] }
      ]
    }
  ]

  return computed(() => {
    if (isTeen.value) {
      return teenNavigation(theme.value === 'chrome' ? 'Učni pomočnik ✦' : 'Pomočnik AI')
    }
    if (!isBasic.value) {
      return all
    }

    return all
      .filter(item => !BASIC_HIDDEN_ROUTES.has(item.to))
      .map(item => {
        if (!item.children) {
          return item
        }
        const children = item.children.filter(child => !BASIC_HIDDEN_ROUTES.has(child.to))
        // A parent left with only its own Overview no longer needs a submenu.
        return children.length > 1 ? { ...item, children } : { ...item, children: undefined }
      })
  })
}
