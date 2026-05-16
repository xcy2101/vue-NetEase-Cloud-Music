/** 网易云图床常见防盗链：浏览器默认 Referer 会导致 403，img 上需加 referrerpolicy="no-referrer" */
export function neteaseImageUrl(url) {
  if (url == null || url === '') return ''
  let s = String(url).trim()
  if (s.startsWith('//')) s = `https:${s}`
  else if (/^http:\/\//i.test(s)) s = s.replace(/^http:/i, 'https:')
  return s
}

export function bannerImageUrl(banner) {
  if (!banner || typeof banner !== 'object') return ''
  const raw = banner.pic || banner.imageUrl || banner.cover || banner.picUrl || banner.url
  return neteaseImageUrl(raw)
}

/** 兼容 Enhanced / 原版 banner 返回体 */
export function pickBanners(body) {
  if (!body) return []
  if (Array.isArray(body.banners)) return body.banners
  if (Array.isArray(body.data?.banners)) return body.data.banners
  return []
}

export function pickPlaylists(body) {
  if (!body) return []
  if (Array.isArray(body.playlists)) return body.playlists
  if (Array.isArray(body.data?.playlists)) return body.data.playlists
  return []
}
