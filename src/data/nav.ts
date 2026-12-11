/** Where the patterns come from: the ultimate-uiux skill. */
export const SKILL_REPO = 'https://github.com/KikoMola/ultimate-uiux';

/** Site base path ('/' locally, '/<repo>' on GitHub Pages; see astro.config.mjs). */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Prefix a root-relative path with the base, so links work under a subpath. */
export const withBase = (path: string) => `${BASE}${path}`;

export interface NavItem {
  id: string;
  title: string;
  keywords: string;
}

export interface NavGroup {
  title: string;
  href: string;
  description: string;
  items: NavItem[];
}

export const nav: NavGroup[] = [
  {
    title: 'Foundations',
    href: withBase('/'),
    description: 'Hierarchy, type, spacing, color and alignment — the rules everything else sits on.',
    items: [
      { id: 'hierarchy', title: 'Visual hierarchy', keywords: 'headline primary button loud squint' },
      { id: 'type-scale', title: 'Type scale', keywords: 'font sizes 1.25 ratio typography' },
      { id: 'typography', title: 'Type details', keywords: 'weight italic letter-spacing tracking line-height balance orphan text-wrap' },
      { id: 'spacing', title: 'Spacing & whitespace', keywords: '8-point grid gap padding breathe' },
      { id: 'color', title: 'One accent & contrast', keywords: 'palette wcag contrast ratio accent color neutral' },
      { id: 'optical', title: 'Optical alignment', keywords: 'play icon center nudge' },
    ],
  },
  {
    title: 'Layout',
    href: withBase('/layout'),
    description: 'Separating content with space first, and lines only when they earn their place.',
    items: [
      { id: 'dividers', title: 'Dividers', keywords: 'space not lines inset hairline settings list one divider per level' },
      { id: 'table', title: 'Data table', keywords: 'horizontal lines tabular numbers align' },
      { id: 'truncation', title: 'Middle truncation', keywords: 'file names ellipsis truncate ids paths' },
      { id: 'status', title: 'Status list', keywords: 'cards stripe badge claude cards status dot' },
    ],
  },
  {
    title: 'Surfaces',
    href: withBase('/surfaces'),
    description: 'Corners that nest properly, and materials used as seasoning.',
    items: [
      { id: 'concentric', title: 'Concentric radius', keywords: 'border radius nested padding inner outer' },
      { id: 'glass', title: 'Glass materials', keywords: 'frosted liquid satin smoked obsidian pearl backdrop blur' },
      { id: 'metal', title: 'Metal materials', keywords: 'chrome aluminium brushed gradient' },
    ],
  },
  {
    title: 'Components',
    href: withBase('/components'),
    description: 'Affordance, forms that don’t jump, and controls with some care.',
    items: [
      { id: 'buttons', title: 'Buttons & states', keywords: 'affordance hover pressed focus disabled loading' },
      { id: 'forms', title: 'Form fields', keywords: 'label error validation layout shift helper' },
      { id: 'select', title: 'Select', keywords: 'dropdown listbox chevron native' },
      { id: 'combobox', title: 'Search & clear', keywords: 'combobox autocomplete clear button x input' },
      { id: 'states', title: 'Screen states', keywords: 'empty loading skeleton error populated' },
      { id: 'dialog', title: 'Confirm dialog', keywords: 'destructive irreversible modal confirm' },
    ],
  },
  {
    title: 'Motion',
    href: withBase('/motion'),
    description: 'Motion that explains what happened — crisp, interruptible, never bouncy on everyday UI.',
    items: [
      { id: 'easing', title: 'Crisp, not bouncy', keywords: 'easing duration exit scale 0.95 bounce' },
      { id: 'stagger', title: 'Stagger', keywords: 'list entries cascade' },
      { id: 'numbers', title: 'Rolling numbers', keywords: 'odometer count up digits counter' },
      { id: 'copy', title: 'Pulse & icon morph', keywords: 'copy check confirm crossfade blur' },
      { id: 'morph', title: 'Button morph', keywords: 'loading spinner submit pay' },
      { id: 'tabs', title: 'Tab indicator', keywords: 'tabs slide direction segmented' },
      { id: 'popover', title: 'Origin-aware popover', keywords: 'menu transform-origin scale' },
      { id: 'expand', title: 'Expanding card', keywords: 'shared element view transition detail' },
      { id: 'sorting', title: 'Animated sorting', keywords: 'flip reorder sort filter list' },
      { id: 'reorder', title: 'Drag to reorder', keywords: 'drag and drop lift' },
      { id: 'undo', title: 'Animated undo', keywords: 'delete toast restore' },
      { id: 'cart', title: 'Fly to cart', keywords: 'arc change blindness cart badge' },
      { id: 'spotlight', title: 'Magnetic & spotlight', keywords: 'cursor glow magnetic button landing' },
      { id: 'reveal', title: 'Mask reveal', keywords: 'clip-path wipe heading lines' },
    ],
  },
  {
    title: 'Screen transitions',
    href: withBase('/navigation'),
    description: 'Pick the transition by the relationship between the two screens.',
    items: [
      { id: 'push', title: 'Push', keywords: 'list detail navigation back' },
      { id: 'sheet', title: 'Sheet & fling', keywords: 'modal bottom sheet drag dismiss rubber band velocity' },
      { id: 'drawer', title: 'Side drawer', keywords: 'menu hamburger off-canvas' },
      { id: 'crossfade', title: 'Crossfade', keywords: 'bottom nav peers fade' },
      { id: 'pages', title: 'Page through', keywords: 'carousel scroll snap dots onboarding' },
      { id: 'stepper', title: 'Step by step', keywords: 'wizard progress steps checkout' },
      { id: 'swipe', title: 'Swipe to delete', keywords: 'gesture row action' },
      { id: 'flip', title: 'Card flip', keywords: 'rotate flashcard back' },
      { id: 'header', title: 'Shrinking header', keywords: 'collapse scroll large title' },
      { id: 'split', title: 'Split view', keywords: 'master detail list wide' },
    ],
  },
  {
    title: 'Review',
    href: withBase('/checklist'),
    description: 'The pre-delivery checklist and the patterns we never ship.',
    items: [
      { id: 'never', title: 'Never ship', keywords: 'banned anti-patterns vibecoded' },
      { id: 'checklist', title: 'Checklist', keywords: 'review pre-delivery' },
    ],
  },
];

export const palettes = [
  { id: 'riso', name: 'Riso', swatches: ['#F6F1E7', '#3A5BFF', '#FF4F7B', '#FFB800'] },
  { id: 'forest', name: 'Forest', swatches: ['#EEF3E4', '#2F7A44', '#B8E04B', '#16341F'] },
  { id: 'mono', name: 'Mono', swatches: ['#111111', '#3D3D3D', '#9A9A9A', '#F7F5F1'] },
] as const;

export const hrefFor = (group: NavGroup, item: NavItem) => `${group.href}#${item.id}`;
