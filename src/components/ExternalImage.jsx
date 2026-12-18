import React, { useState, useEffect } from 'react'
import { DZ_CURATED_EXTERNAL_IMAGES } from './externalImageUtils'
import { sanitizeOnlineUrl } from './externalMediaUrlUtils'

export default function ExternalImage({
  src,
  fallbackUrls = [],
  alt = '\u0635\u0648\u0631\u0629 \u062d\u0642\u064a\u0642\u064a\u0629 - \u0645\u062a\u0637\u0648\u0639 DZ',
  className = '',
  style = {},
  loading = 'lazy'
}) {
  const candidates = Array.from(
    new Set(
      [src, ...(Array.isArray(fallbackUrls) ? fallbackUrls : []), ...DZ_CURATED_EXTERNAL_IMAGES.heroAlgiers]
        .map((u) => sanitizeOnlineUrl(u))
        .filter(Boolean)
    )
  )

  const [idx, setIdx] = useState(0)

  useEffect(() => {
    setIdx(0)
  }, [src])

  const activeSrc = candidates[idx] || ''

  const handleError = () => {
    setIdx((prev) => (prev + 1 < candidates.length ? prev + 1 : prev))
  }

  if (!activeSrc) {
    return (
      <div
        className={className}
        style={{
          background: 'linear-gradient(135deg, #0f2544 0%, #1b6b46 100%)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: '"Cairo", "Tajawal", sans-serif',
          fontWeight: 700,
          ...style
        }}
      >
        {'\u0645\u062a\u0637\u0648\u0639 DZ'}
      </div>
    )
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={handleError}
      className={className}
      style={{
        objectFit: 'cover',
        ...style
      }}
    />
  )
}
