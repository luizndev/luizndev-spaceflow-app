import { createIcon } from './create-icon'

const SOFT = 0.4
const LINE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export const DashboardIcon = createIcon(
  'DashboardIcon',
  <>
    <rect x="3" y="3" width="8" height="10" rx="2.4" />
    <g opacity={SOFT}>
      <rect x="13" y="3" width="8" height="6" rx="2.4" />
      <rect x="3" y="15" width="8" height="6" rx="2.4" />
    </g>
    <rect x="13" y="11" width="8" height="10" rx="2.4" />
  </>,
)

export const CalendarIcon = createIcon(
  'CalendarIcon',
  <>
    <g opacity={SOFT}>
      <rect x="3" y="4" width="18" height="17.5" rx="3.5" />
    </g>
    <path d="M6.5 4h11A3.5 3.5 0 0 1 21 7.5V9.5H3V7.5A3.5 3.5 0 0 1 6.5 4z" />
    <rect x="6.7" y="2" width="2.4" height="4.5" rx="1.2" />
    <rect x="14.9" y="2" width="2.4" height="4.5" rx="1.2" />
    <rect x="6.6" y="12.2" width="2.8" height="2.8" rx="0.9" />
    <rect x="10.6" y="12.2" width="2.8" height="2.8" rx="0.9" />
    <rect x="14.6" y="12.2" width="2.8" height="2.8" rx="0.9" />
    <rect x="6.6" y="16.2" width="2.8" height="2.8" rx="0.9" />
    <rect x="10.6" y="16.2" width="2.8" height="2.8" rx="0.9" />
  </>,
)

export const ClipboardCheckIcon = createIcon(
  'ClipboardCheckIcon',
  <>
    <g opacity={SOFT}>
      <rect x="4" y="3.8" width="16" height="18.2" rx="3.5" />
    </g>
    <rect x="8" y="2" width="8" height="4.6" rx="1.8" />
    <path d="M8.4 14.2l2.6 2.6 4.8-5" strokeWidth="2.4" {...LINE} />
  </>,
)

export const FormIcon = createIcon(
  'FormIcon',
  <>
    <g opacity={SOFT}>
      <rect x="4" y="2" width="16" height="20" rx="3.5" />
    </g>
    <rect x="7" y="5.6" width="3.4" height="3.4" rx="1.1" />
    <path d="M13.2 7.3h3" strokeWidth="2" {...LINE} />
    <rect x="7" y="10.8" width="3.4" height="3.4" rx="1.1" />
    <path d="M13.2 12.5h3" strokeWidth="2" {...LINE} />
    <rect x="7" y="16" width="10" height="3" rx="1.5" />
  </>,
)

export const MegaphoneIcon = createIcon(
  'MegaphoneIcon',
  <>
    <g opacity={SOFT}>
      <path d="M9.5 7.2L15.6 3.6A1.6 1.6 0 0 1 18 5V16A1.6 1.6 0 0 1 15.6 17.4L9.5 13.8z" />
    </g>
    <path d="M5.5 7H9.5V14H5.5A3.5 3.5 0 0 1 5.5 7z" />
    <path d="M6 15.4H9.6L10.6 19.6A1.8 1.8 0 0 1 8.9 21.8H8.6A1.8 1.8 0 0 1 6.9 20.4z" />
    <path d="M20.6 8.6v3.8" strokeWidth="2.2" {...LINE} />
  </>,
)

export const MessageIcon = createIcon(
  'MessageIcon',
  <>
    <g opacity={SOFT}>
      <path d="M6 3H18A4 4 0 0 1 22 7V14A4 4 0 0 1 18 18H11.5L7.3 21.4A1.1 1.1 0 0 1 5.5 20.5V18A3.6 3.6 0 0 1 2 14V7A4 4 0 0 1 6 3z" />
    </g>
    <path d="M7 8.2h10" strokeWidth="2.3" {...LINE} />
    <path d="M7 12.8h6" strokeWidth="2.3" {...LINE} />
  </>,
)

export const ShieldCheckIcon = createIcon(
  'ShieldCheckIcon',
  <>
    <g opacity={SOFT}>
      <path d="M10.9 2.4a3 3 0 0 1 2.2 0L19 4.7A2.4 2.4 0 0 1 20.5 7V11.5C20.5 16.6 17 20.3 12.9 21.8a2.6 2.6 0 0 1-1.8 0C7 20.3 3.5 16.6 3.5 11.5V7A2.4 2.4 0 0 1 5 4.7z" />
    </g>
    <path d="M8.2 12l2.7 2.7 5-5.2" strokeWidth="2.6" {...LINE} />
  </>,
)

export const AuditIcon = createIcon(
  'AuditIcon',
  <>
    <g opacity={SOFT}>
      <rect x="3.5" y="2" width="14.5" height="19" rx="3.5" />
    </g>
    <path d="M7.3 6.8h7" strokeWidth="2" {...LINE} />
    <path d="M7.3 10.8h2.4" strokeWidth="2" {...LINE} />
    <path
      d="M15 10.6a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0-9.2zM15 13a2.2 2.2 0 1 0 0 4.4a2.2 2.2 0 1 0 0-4.4z"
      fillRule="evenodd"
    />
    <path d="M18.6 18.6l2 2" strokeWidth="2.6" {...LINE} />
  </>,
)

export const WebhookIcon = createIcon(
  'WebhookIcon',
  <>
    <g opacity={SOFT}>
      <path d="M12 6.5L6 17.5" strokeWidth="2.4" {...LINE} />
      <path d="M12 6.5L18 17.5" strokeWidth="2.4" {...LINE} />
      <path d="M6 17.5H18" strokeWidth="2.4" {...LINE} />
    </g>
    <circle cx="12" cy="6" r="4" />
    <circle cx="6" cy="17.5" r="4" />
    <circle cx="18" cy="17.5" r="4" />
  </>,
)

export const ClockIcon = createIcon(
  'ClockIcon',
  <>
    <g opacity={SOFT}>
      <circle cx="12" cy="12" r="10" />
    </g>
    <path d="M12 6.6V12l3.8 2.6" strokeWidth="2.6" {...LINE} />
  </>,
)

export const CalendarPlusIcon = createIcon(
  'CalendarPlusIcon',
  <>
    <g opacity={SOFT}>
      <rect x="3" y="4" width="18" height="17.5" rx="3.5" />
    </g>
    <path d="M6.5 4h11A3.5 3.5 0 0 1 21 7.5V9.5H3V7.5A3.5 3.5 0 0 1 6.5 4z" />
    <rect x="6.7" y="2" width="2.4" height="4.5" rx="1.2" />
    <rect x="14.9" y="2" width="2.4" height="4.5" rx="1.2" />
    <path d="M12 12.2v6.4" strokeWidth="2.4" {...LINE} />
    <path d="M8.8 15.4h6.4" strokeWidth="2.4" {...LINE} />
  </>,
)

export const MoonIcon = createIcon(
  'MoonIcon',
  <>
    <path d="M10.6 3.1A.9.9 0 0 1 11.3 4.6A6.6 6.6 0 0 0 19.4 13.9A.9.9 0 0 1 20.7 15A9.2 9.2 0 1 1 10.6 3.1z" />
    <g opacity={SOFT}>
      <path d="M17.6 3.2L18.5 5.5L20.8 6.4L18.5 7.3L17.6 9.6L16.7 7.3L14.4 6.4L16.7 5.5z" />
    </g>
  </>,
)

export const SunIcon = createIcon(
  'SunIcon',
  <>
    <circle cx="12" cy="12" r="4.8" />
    <g opacity={SOFT}>
      <path d="M12 3.3L12 4.3" strokeWidth="2.4" {...LINE} />
      <path d="M12 19.7L12 20.7" strokeWidth="2.4" {...LINE} />
      <path d="M3.3 12L4.3 12" strokeWidth="2.4" {...LINE} />
      <path d="M19.7 12L20.7 12" strokeWidth="2.4" {...LINE} />
      <path d="M5.85 5.85L6.55 6.55" strokeWidth="2.4" {...LINE} />
      <path d="M17.45 17.45L18.15 18.15" strokeWidth="2.4" {...LINE} />
      <path d="M5.85 18.15L6.55 17.45" strokeWidth="2.4" {...LINE} />
      <path d="M17.45 6.55L18.15 5.85" strokeWidth="2.4" {...LINE} />
    </g>
  </>,
)

export const MailIcon = createIcon(
  'MailIcon',
  <>
    <g opacity={SOFT}>
      <rect x="2.5" y="5" width="19" height="15" rx="3.5" />
    </g>
    <path d="M6 5h12a3.5 3.5 0 0 1 3.5 3.3l-7.7 5a3.3 3.3 0 0 1-3.6 0l-7.7-5A3.5 3.5 0 0 1 6 5z" />
  </>,
)
