import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'

type IconName =
  | 'search'
  | 'filter'
  | 'menu'
  | 'close'
  | 'list'
  | 'cart'
  | 'share'
  | 'arrow'
  | 'previous'
  | 'plus'
  | 'minus'
  | 'message'
  | 'whatsapp'
  | 'instagram'
  | 'heart'
  | 'sparkles'
  | 'truck'
  | 'award'
  | 'gift'
  | 'glass'
  | 'envelope'
  | 'signpost'
  | 'paper'
  | 'candy'
  | 'package'
  | 'monitor'
  | 'calendar'
  | 'users'
  | 'image'
  | 'check'
  | 'pause'
  | 'play'
const paths: Record<Exclude<IconName, 'whatsapp'>, string> = {
  image: 'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M16 8h.01',
  pause: 'M9 5v14m6-14v14',
  play: 'm8 5 12 7-12 7Z',
  check: 'm5 12 4 4L19 6',
  search: 'M10.5 3a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Zm5.3 12.8L22 22',
  filter: 'M3 5h18l-7 8v5l-4 2v-7z',
  heart:
    'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  sparkles: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z',
  truck:
    'M3 6h12v11H3V6Zm12 5h4l3 4v2h-7M7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  award: 'M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM8 12 6 22l6-3 6 3-2-10',
  gift: 'M3 8h18v4H3V8Zm2 4v9h14v-9M12 8v13M12 8H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z',
  glass: 'M5 4h14l-2 16H7L5 4Zm1 6h12',
  envelope: 'M3 5h18v14H3zM3 6l9 7 9-7',
  signpost: 'M12 3v2m0 12v4M4 5h14l3 3-3 3H4zM20 12H6l-3 3 3 3h14z',
  paper: 'M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h6',
  candy:
    'M9 8a3 3 0 0 1 4 0l3 3a3 3 0 0 1 0 4l-1 1a3 3 0 0 1-4 0l-3-3a3 3 0 0 1 0-4zM9 8 5 3l-2 6 5 1m8 5 5 2-4 4-3-4M10 10l4 4',
  package: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4v4',
  monitor: 'M3 3h18v13H3V3Zm9 13v5M7 21h10',
  calendar: 'M3 5h18v16H3V5Zm0 5h18M7 3v4M17 3v4',
  users:
    'M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 21v-3a7 7 0 0 1 14 0v3M19 4a3 3 0 0 1 0 6M22 21v-3a7 7 0 0 0-3-5M5 4a3 3 0 0 0 0 6M2 21v-3a7 7 0 0 1 3-5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M6 18 18 6',
  cart: 'M2 3h3l3 12h11l3-9H6M8 15l-1 3h13M10 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm10 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  share:
    'm8.7 10.7 6.6-3.4m-6.6 6 6.6 3.4M9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  previous: 'M20 12H4m6-6-6 6 6 6',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  message: 'M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.9-5A9 9 0 1 1 21 11Z',
  instagram:
    'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1-5h.01',
}

// Iconos geométricos de UI; no representan ni sustituyen el logo institucional.
export function Icon({ name }: { name: IconName }) {
  if (name === 'whatsapp') return <WhatsAppIcon />
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  )
}
