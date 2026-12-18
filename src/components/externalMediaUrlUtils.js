const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|avif|svg)(\?|#|$)/i
const VIDEO_EXT_REGEX = /\.(mp4|webm|ogg|ogv|mov|m3u8)(\?|#|$)/i

export function sanitizeOnlineUrl(rawUrl) {
  const value = String(rawUrl || '').trim()
  if (!value) return ''

  const blockedProtocols = /^(javascript|data|vbscript|file):/i
  if (blockedProtocols.test(value)) return ''

  let candidate = value
  if (/^http:\/\//i.test(candidate)) {
    candidate = 'https://' + candidate.slice(7)
  } else if (!/^https:\/\//i.test(candidate)) {
    return ''
  }

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'https:' || !parsed.hostname) {
      return ''
    }
    return parsed.toString()
  } catch (_) {
    return ''
  }
}

export function detectOnlineMediaKind(url, explicitKind = '') {
  const normalizedKind = String(explicitKind || '').trim().toLowerCase()
  if (normalizedKind === 'image' || normalizedKind === 'video') {
    return normalizedKind
  }

  const clean = sanitizeOnlineUrl(url)
  if (!clean) return 'unknown'

  if (VIDEO_EXT_REGEX.test(clean) || /\/video\/|stream|player/i.test(clean)) {
    return 'video'
  }
  if (IMAGE_EXT_REGEX.test(clean) || /images|unsplash|pexels|supabase\.co\/storage/i.test(clean)) {
    return 'image'
  }
  return 'image'
}

export function normalizeOnlineMediaItem(rawUrl, explicitKind = '') {
  const safeUrl = sanitizeOnlineUrl(rawUrl)
  if (!safeUrl) {
    return {
      ok: false,
      url: '',
      kind: 'unknown',
      error: '\u0631\u0627\u0628\u0637 \u063a\u064a\u0631 \u0635\u0627\u0644\u062d \u0623\u0648 \u063a\u064a\u0631 \u0622\u0645\u0646. \u064a\u062c\u0628 \u0623\u0646 \u064a\u0628\u062f\u0623 \u0628\u0640 https://.'
    }
  }

  const kind = detectOnlineMediaKind(safeUrl, explicitKind)
  return {
    ok: true,
    url: safeUrl,
    kind,
    error: ''
  }
}

export function resolveOnlineMediaList(list = []) {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const results = []

  for (const item of list) {
    const raw = typeof item === 'string' ? item : item?.url
    const kindHint = typeof item === 'object' ? item?.kind : ''
    const check = normalizeOnlineMediaItem(raw, kindHint)
    if (check.ok && !seen.has(check.url)) {
      seen.add(check.url)
      results.push({
        url: check.url,
        kind: check.kind
      })
    }
  }
  return results
}
