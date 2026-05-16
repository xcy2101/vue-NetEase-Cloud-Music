/**
 * 规范化登录接口返回的 cookie 字符串，便于写入 localStorage 并由 axios 单次编码后传给 Enhanced。
 */
export function normalizeNeteaseCookie(raw) {
  if (raw == null || raw === '') return ''
  let s = typeof raw === 'string' ? raw.trim() : String(raw).trim()
  if (!s) return ''
  // 少数情况下整段被包在 JSON 字符串引号里
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    try {
      const parsed = JSON.parse(s)
      if (typeof parsed === 'string') return parsed.trim()
    } catch {
      /* fallthrough */
    }
    s = s.slice(1, -1).trim()
  }
  return s
}
