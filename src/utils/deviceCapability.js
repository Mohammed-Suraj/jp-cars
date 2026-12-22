/**
 * Determines whether the device should render the lightweight static hero image
 * instead of the interactive WebGL 3D showroom.
 *
 * Supports `?static=1` or `?3d=1` query params for testing.
 */
export function shouldUseStaticHero() {
  if (typeof window === 'undefined') return true

  const params = new URLSearchParams(window.location.search)
  if (params.get('static') === '1') return true
  if (params.get('3d') === '1') return false

  // Respect user's reduced motion preference
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return true
  }

  // Check network conditions on slow mobile connections
  const conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection
  if (conn) {
    if (conn.saveData) return true
    if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') {
      return true
    }
  }

  // Check hardware capability for low-end phones
  if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) {
    return true
  }
  if (
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 2
  ) {
    return true
  }

  // Verify WebGL support
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (!gl) return true
  } catch {
    return true
  }

  return false
}
