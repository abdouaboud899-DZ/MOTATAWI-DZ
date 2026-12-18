import React from 'react'

export function DzZelligePatternDefs({ id = 'dz-zellige-pattern' }) {
  return (
    <defs>
      <pattern
        id={id}
        width="64"
        height="64"
        patternUnits="userSpaceOnUse"
      >
        <rect width="64" height="64" fill="#f7f4ec" />
        <polygon points="32,2 44,14 32,26 20,14" fill="#143d7a" stroke="#d4af37" strokeWidth="1.2" />
        <polygon points="32,38 44,50 32,62 20,50" fill="#143d7a" stroke="#d4af37" strokeWidth="1.2" />
        <polygon points="2,32 14,20 26,32 14,44" fill="#0b6b3a" stroke="#d4af37" strokeWidth="1.2" />
        <polygon points="38,32 50,20 62,32 50,44" fill="#0b6b3a" stroke="#d4af37" strokeWidth="1.2" />
        <polygon points="32,20 40,28 32,36 24,28" fill="#ffffff" stroke="#143d7a" strokeWidth="1.1" />
        <polygon points="32,28 40,36 32,44 24,36" fill="#ffffff" stroke="#0b6b3a" strokeWidth="1.1" />
        <circle cx="32" cy="32" r="5" fill="#d4af37" stroke="#0f2544" strokeWidth="1" />
        <circle cx="0" cy="0" r="4" fill="#159a9c" />
        <circle cx="64" cy="0" r="4" fill="#159a9c" />
        <circle cx="0" cy="64" r="4" fill="#159a9c" />
        <circle cx="64" cy="64" r="4" fill="#159a9c" />
      </pattern>
    </defs>
  )
}

export default function DzZelligeFrame({ children }) {
  return (
    <div className="dz-zellige-outer-frame" dir="rtl">
      <svg className="dz-zellige-border-svg" preserveAspectRatio="none" aria-hidden="true">
        <DzZelligePatternDefs id="dz-frame-mosaic-pattern" />
        <rect width="100%" height="100%" fill="url(#dz-frame-mosaic-pattern)" />
      </svg>
      <div className="dz-zellige-inner-sheet">
        {children}
      </div>
    </div>
  )
}
