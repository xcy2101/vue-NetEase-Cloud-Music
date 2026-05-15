/** 将各接口返回的单曲结构统一为播放器 / 列表可用格式 */
export function normalizeNeteaseTrack(raw) {
  if (!raw || raw.id == null) return null
  const id = Number(raw.id) || raw.id
  const al = raw.al || raw.album || {}
  const picUrl = al.picUrl || raw.picUrl || raw.coverPicUrl || ''
  return {
    id,
    name: raw.name || raw.songName || raw.title || '—',
    ar: raw.ar || raw.artists || raw.artistList || [],
    al: {
      id: al.id,
      name: al.name || raw.albumName || '—',
      picUrl
    }
  }
}

export function artistLine(track) {
  const ar = track?.ar || []
  if (!Array.isArray(ar) || !ar.length) return '—'
  return ar.map((a) => a.name).join(' / ')
}
