const base = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const IconBuilding = (p) => (
  <svg {...base} {...p}>
    <path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M15 21V9h4a2 2 0 0 1 2 2v10" />
    <path d="M9 7h2M9 11h2M9 15h2" />
  </svg>
);

export const IconTarget = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const IconTag = (p) => (
  <svg {...base} {...p}>
    <path d="M20.6 13.4 12 22l-9-9V4a1 1 0 0 1 1-1h8l8.6 8.6a2 2 0 0 1 0 2.8Z" />
    <circle cx="7.5" cy="7.5" r="1.3" fill="currentColor" stroke="none" />
  </svg>
);

export const IconRocket = (p) => (
  <svg {...base} {...p}>
    <path d="M13.5 4.5c3.5-2 7-2 7-2s0 3.5-2 7c-1.7 3-4.5 5.2-7 6.5l-4.5-4.5c1.3-2.5 3.5-5.3 6.5-7Z" />
    <path d="M9.5 15.5 6 19M5 14l-2 5 5-2" />
    <circle cx="15.5" cy="8.5" r="1.4" />
  </svg>
);

export const IconPulse = (p) => (
  <svg {...base} {...p}>
    <path d="M3 12h4l2.5-7 5 14L17 12h4" />
  </svg>
);

export const IconSwords = (p) => (
  <svg {...base} {...p}>
    <path d="M14.5 14.5 21 21M3 3l7 7M3 8V3h5M16 3h5v5" />
    <path d="M9.5 14.5 3 21M21 3l-7 7" />
  </svg>
);

export const IconShield = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3 5 6v5.5c0 4.3 2.9 8.2 7 9.5 4.1-1.3 7-5.2 7-9.5V6l-7-3Z" />
    <path d="m9.2 11.8 2 2 3.6-3.8" />
  </svg>
);

export const IconLink = (p) => (
  <svg {...base} {...p}>
    <path d="M10 13a4 4 0 0 0 5.7.4l3-3A4 4 0 0 0 13 4.7l-1.7 1.7" />
    <path d="M14 11a4 4 0 0 0-5.7-.4l-3 3A4 4 0 0 0 11 19.3l1.7-1.7" />
  </svg>
);

export const IconSearch = (p) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const IconArrowRight = (p) => (
  <svg {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const IconDownload = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3v12M7 11l5 5 5-5M4 20h16" />
  </svg>
);

export const IconCheck = (p) => (
  <svg {...base} {...p}>
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);

export const IconAlert = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.4v.2" />
  </svg>
);

export const IconBolt = (p) => (
  <svg {...base} {...p}>
    <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />
  </svg>
);

export const IconThumbUp = (p) => (
  <svg {...base} {...p}>
    <path d="M7 21V10l4.5-7a2 2 0 0 1 2.9 2.4L13 10h5.5a2 2 0 0 1 2 2.5l-1.8 7A2 2 0 0 1 16.7 21H7Z" />
    <path d="M7 10H4v11h3" />
  </svg>
);

export const IconThumbDown = (p) => (
  <svg {...base} {...p}>
    <path d="M17 3v11l-4.5 7a2 2 0 0 1-2.9-2.4L11 14H5.5a2 2 0 0 1-2-2.5l1.8-7A2 2 0 0 1 7.3 3H17Z" />
    <path d="M17 14h3V3h-3" />
  </svg>
);

export const IconDatabase = (p) => (
  <svg {...base} {...p}>
    <ellipse cx="12" cy="6" rx="8" ry="3" />
    <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" />
    <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
  </svg>
);
