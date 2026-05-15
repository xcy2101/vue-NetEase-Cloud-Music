<template>
  <div class="recommend">
    <p v-if="error" class="msg msg--error">{{ error }}</p>
    <p v-else-if="loading" class="msg">加载中…</p>

    <section class="section section--open">
      <h2 class="section__title">新歌速递</h2>
      <p v-if="openError" class="msg msg--error">{{ openError }}</p>
      <p v-else-if="openLoading" class="msg">正在请求 /personalized/newsong…</p>
      <ul v-else-if="openSongs.length" class="song-list">
        <li
          v-for="(s, idx) in openSongs"
          :key="s.id || s.songId || idx"
          class="song-list__item song-list__item--play"
          :class="{ 'song-list__item--active': currentPlayingId === (s.id || s.songId) }"
          @click="playOpen(idx)"
        >
          <span class="song-list__idx">{{ idx + 1 }}</span>
          <span class="song-list__name">{{ songName(s) }}</span>
          <span class="song-list__artist">{{ songArtists(s) }}</span>
        </li>
      </ul>
      <p v-else class="msg msg--muted">
        暂无新歌数据。请确认本机已启动 NeteaseCloudMusicAPI Enhanced（默认端口 3000），并已用
        <code>npm run serve</code> 走开发代理；若返回结构与 Enhanced 不一致，可在下方查看原始 JSON。
      </p>
      <!-- <details v-if="openRaw != null" class="raw">
        <summary>接口原始响应（调试用）</summary>
        <pre class="raw__pre">{{ openRawJson }}</pre>
      </details> -->
    </section>

    <section v-if="banners.length" class="section">
      <h2 class="section__title">推荐活动</h2>
      <div class="banners">
        <a
          v-for="(b, idx) in banners"
          :key="b.bannerId ?? `b-${idx}`"
          class="banners__item"
          href="javascript:void(0)"
        >
          <img
            :src="bannerImageUrl(b)"
            :alt="b.typeTitle || 'banner'"
            class="banners__img"
            referrerpolicy="no-referrer"
            loading="lazy"
          />
        </a>
      </div>
    </section>

    <section v-if="playlists.length" class="section">
      <h2 class="section__title">热门歌单</h2>
      <ul class="grid">
        <li v-for="p in playlists" :key="p.id" class="card">
          <router-link :to="{ name: 'playlist', params: { id: p.id } }" class="card__link">
            <div class="card__cover-wrap">
              <img
                :src="neteaseImageUrl(p.coverImgUrl)"
                :alt="p.name"
                class="card__cover"
                referrerpolicy="no-referrer"
                loading="lazy"
              />
              <span class="card__count">{{ formatCount(p.playCount) }}</span>
            </div>
            <p class="card__name">{{ p.name }}</p>
          </router-link>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useStore } from 'vuex'
import { fetchBanners, fetchPersonalizedNewsong, fetchTopPlaylists } from '@/api/music'
import { bannerImageUrl, neteaseImageUrl, pickBanners, pickPlaylists } from '@/utils/netease'

const store = useStore()
const currentPlayingId = computed(() => store.getters['player/currentTrack']?.id ?? null)

const loading = ref(true)
const error = ref('')
const banners = ref([])
const playlists = ref([])

const openLoading = ref(true)
const openError = ref('')
const openSongs = ref([])
const openRaw = ref(null)

// const openRawJson = computed(() => {
//   try {
//     return JSON.stringify(openRaw.value, null, 2)
//   } catch {
//     return String(openRaw.value)
//   }
// })

function songName(s) {
  return s?.name || s?.songName || s?.title || '—'
}

function songArtists(s) {
  const ar = s?.artists || s?.ar || s?.artistList
  if (Array.isArray(ar) && ar.length) return ar.map((a) => a.name || a.artistName || a).join(' / ')
  if (typeof s?.artistName === 'string') return s.artistName
  if (typeof s?.artist === 'string') return s.artist
  return '—'
}

function formatCount(n) {
  if (n == null) return ''
  if (n >= 10000) return `${Math.floor(n / 10000)}万`
  return String(n)
}

function playOpen(idx) {
  store.dispatch('player/playQueue', { tracks: openSongs.value, startIndex: idx })
}

/** 兼容 NeteaseCloudMusicAPI(Enhanced) 常见 newsong / 推荐歌曲返回结构 */
function parseNewsongPayload(raw) {
  const songs = []
  if (Array.isArray(raw?.result)) {
    for (const item of raw.result) {
      if (!item || typeof item !== 'object') continue
      if (item.song) songs.push(item.song)
      else if (item.name != null || item.id != null) songs.push(item)
    }
  }
  if (!songs.length && Array.isArray(raw?.data?.dailySongs)) {
    songs.push(...raw.data.dailySongs)
  }
  if (!songs.length && Array.isArray(raw?.data?.recommend)) {
    songs.push(...raw.data.recommend)
  }
  if (!songs.length && Array.isArray(raw?.songs)) {
    songs.push(...raw.songs)
  }
  return songs
}

onMounted(async () => {
  loading.value = true
  error.value = ''
  openLoading.value = true
  openError.value = ''

  const [bRes, pRes, oRes] = await Promise.allSettled([
    fetchBanners(0),
    fetchTopPlaylists({ limit: 10, offset: 0 }),
    fetchPersonalizedNewsong(10)
  ])

  if (bRes.status === 'fulfilled') {
    banners.value = pickBanners(bRes.value)
  }
  if (pRes.status === 'fulfilled') {
    playlists.value = pickPlaylists(pRes.value)
  }

  if (bRes.status === 'rejected' || pRes.status === 'rejected') {
    const msg =
      (bRes.status === 'rejected' && bRes.reason?.message) ||
      (pRes.status === 'rejected' && pRes.reason?.message) ||
      '请求失败。请确认已在本地启动 NeteaseCloudMusicAPI Enhanced（默认端口 3000），并执行 npm run serve 以走 /api 代理。'
    error.value = msg
  }

  if (oRes?.status === 'rejected') {
    openError.value =
      oRes.reason?.message ||
      '新歌接口请求失败。请确认 Enhanced 服务已监听 3000，且与 vue.config.js 中代理 target 一致。'
    openSongs.value = []
    openRaw.value = null
  } else if (oRes?.status === 'fulfilled') {
    const raw = oRes.value
    openRaw.value = raw
    openSongs.value = parseNewsongPayload(raw)
    const code = raw?.code
    if (openSongs.value.length) {
      openError.value = ''
    } else if (code != null && code !== 200 && code !== 0) {
      openError.value = raw?.message || raw?.msg || `接口返回 code=${code}`
    } else {
      openError.value = ''
    }
  } else {
    openSongs.value = []
    openRaw.value = null
    openError.value = ''
  }

  loading.value = false
  openLoading.value = false
})
</script>

<style scoped>
.msg {
  color: #666;
  padding: 24px 0;
}

.msg--error {
  color: #c0392b;
  line-height: 1.6;
}

.msg--muted {
  color: #888;
  font-size: 13px;
  line-height: 1.6;
}

.section--open {
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
  margin-bottom: 28px;
}

.song-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.song-list__item {
  display: grid;
  grid-template-columns: 32px 1fr 1fr;
  gap: 12px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}

.song-list__item--play {
  cursor: pointer;
}

.song-list__item--play:hover {
  background: #fafafa;
}

.song-list__item--active {
  background: #fff5f5;
}

.song-list__idx {
  color: #999;
  font-variant-numeric: tabular-nums;
}

.song-list__name {
  color: #222;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.song-list__artist {
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
}

.raw {
  margin-top: 12px;
  font-size: 13px;
}

.raw__pre {
  margin: 8px 0 0;
  padding: 12px;
  background: #f7f7f7;
  border-radius: 8px;
  overflow: auto;
  max-height: 240px;
  font-size: 12px;
  line-height: 1.4;
}

.section {
  margin-bottom: 32px;
}

.section__title {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 600;
}

.banners {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.banners__item {
  flex: 0 0 280px;
}

.banners__img {
  width: 100%;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.card__link {
  display: block;
}

.card__cover-wrap {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 1;
  background: #e0e0e0;
}

.card__cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card__count {
  position: absolute;
  right: 6px;
  top: 6px;
  font-size: 12px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.card__name {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.4;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
