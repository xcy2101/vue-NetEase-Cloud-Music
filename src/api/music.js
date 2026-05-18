import request from './request'

/** 首页轮播 */
export function fetchBanners(type = 0) {
  return request.get('/banner', { params: { type } })
}

/** 热门歌单 */
export function fetchTopPlaylists(params = {}) {
  return request.get('/top/playlist', {
    params: { limit: 30, offset: 0, order: 'hot', ...params }
  })
}

/** 所有排行榜摘要 */
export function fetchToplist() {
  return request.get('/toplist')
}

/** 排行榜详情 */
export function fetchToplistDetail(id) {
  return request.get('/toplist/detail', { params: { id } })
}

/** 歌单详情。s 为单次返回曲目条数上限，过小会导致 tracks 远少于 trackCount */
export function fetchPlaylistDetail(id, s = 1000) {
  return request.get('/playlist/detail', { params: { id, s } })
}

/** 获取可播放链接（v1 + level，兼容 Enhanced） */
export function fetchSongUrlV1(id, level = 'exhigh') {
  const idStr = Array.isArray(id) ? id.filter(Boolean).join(',') : String(id)
  return request.get('/song/url/v1', {
    params: { id: idStr, level, timestamp: Date.now() }
  })
}

/** 综合搜索（歌曲、歌单、MV 等） */
export function cloudSearch(keywords, type = 1018, limit = 30, offset = 0) {
  return request.get('/cloudsearch', {
    params: { keywords, type, limit, offset }
  })
}

/** 个性推荐歌单（部分环境需登录 cookie） */
export function fetchPersonalized(limit = 10) {
  return request.get('/personalized', { params: { limit } })
}

/** 新歌速递（/personalized/newsong，与 Enhanced 3000 端口接口一致） */
export function fetchPersonalizedNewsong(limit = 10) {
  return request.get('/personalized/newsong', { params: { limit } })
}

/** 获取歌词*/
export function fetchLyric(id) {

  return request.get('/lyric', {
    params: {
      id,
      timestamp: Date.now()
    }
  })
}