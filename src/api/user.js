import request from './request'

function ts() {
  return Date.now()
}

/** 用户详情（等级、听歌数、签名等） */
export function fetchUserDetail(uid) {
  return request.get('/user/detail', { params: { uid, timestamp: ts() } })
}

/** 用户歌单（创建 + 收藏） */
export function fetchUserPlaylist(uid, limit = 100, offset = 0) {
  return request.get('/user/playlist', { params: { uid, limit, offset, timestamp: ts() } })
}

/** 用户计数（歌单、关注等） */
export function fetchUserSubcount(uid) {
  return request.get('/user/subcount', { params: { uid, timestamp: ts() } })
}

/** 用户关注列表（用户） */
export function fetchUserFollows(uid, limit = 30, offset = 0) {
  return request.get('/user/follows', { params: { uid, limit, offset, timestamp: ts() } })
}

/** 我喜欢的音乐 id 列表 */
export function fetchLikelist(uid) {
  return request.get('/likelist', { params: { uid, timestamp: ts() } })
}

/** 收藏的歌手 */
export function fetchArtistSublist(limit = 50, offset = 0) {
  return request.get('/artist/sublist', { params: { limit, offset, timestamp: ts() } })
}

/** 收藏的专辑 */
export function fetchAlbumSublist(limit = 50, offset = 0) {
  return request.get('/album/sublist', { params: { limit, offset, timestamp: ts() } })
}
