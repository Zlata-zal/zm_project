import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})

export const ArrowRightIcon = ({ size = 18, ...p }: IconProps) => (
  <svg {...base(size)} strokeWidth={2} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)

export const ArrowLeftIcon = ({ size = 18, ...p }: IconProps) => (
  <svg {...base(size)} strokeWidth={2} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
)

export const SparkleIcon = ({ size = 22, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z" />
    <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
  </svg>
)

export const HomeIcon = ({ size = 22, ...p }: IconProps) => (
  <svg {...base(size)} {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
)

export const HangerIcon = ({ size = 22, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M12 6a2 2 0 1 1 2 2c-1 0-2 .8-2 2v1" />
    <path d="M12 11l-9 6.5a1 1 0 0 0 .6 1.8h16.8a1 1 0 0 0 .6-1.8z" />
  </svg>
)

export const BookIcon = ({ size = 22, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z" />
    <path d="M8 9h6M8 13h6" />
  </svg>
)

export const UserIcon = ({ size = 22, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
  </svg>
)

export const CloseIcon = ({ size = 18, ...p }: IconProps) => (
  <svg {...base(size)} strokeWidth={2} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
)

export const PlusIcon = ({ size = 18, ...p }: IconProps) => (
  <svg {...base(size)} strokeWidth={2.2} {...p}><path d="M12 5v14M5 12h14" /></svg>
)

export const CheckIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} strokeWidth={3} {...p}><path d="M5 12l5 5 9-10" /></svg>
)

export const EyeIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

export const SendIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} strokeWidth={2} {...p}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
)

export const CameraIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <rect x="3" y="6" width="18" height="14" rx="3" />
    <circle cx="12" cy="13" r="3.5" />
    <path d="M9 6l1.5-2h3L15 6" />
  </svg>
)

export const StoreIcon = ({ size = 22, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M4 9l1.5-5h13L20 9" />
    <path d="M4 9h16v11H4z" />
    <path d="M9 20v-6h6v6" />
  </svg>
)

export const ChevronRightIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} strokeWidth={2} {...p}><path d="M9 6l6 6-6 6" /></svg>
)

export const ShareIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M12 15V4M8 8l4-4 4 4" />
    <path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
  </svg>
)
