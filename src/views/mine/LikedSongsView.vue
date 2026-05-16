<template>
  <div class="liked">
    <template v-if="!isLoggedIn">
      <h1 class="liked__title">我喜欢的音乐</h1>
      <p class="liked__tip">请先登录后查看红心歌单。</p>
      <router-link :to="{ name: 'login' }" class="liked__btn">去登录</router-link>
    </template>

    <template v-else>
      <h1 class="liked__title">我喜欢的音乐</h1>
      <p v-if="pageError" class="liked__err">{{ pageError }}</p>
      <p v-else-if="loading" class="liked__tip">加载中…</p>

      <template v-else-if="tracks.length">
        <p class="liked__meta">共 {{ tracks.length }} 首 · 点击行播放</p>
        <ul class="liked__list">
          <li
            v-for="(track, index) in tracks"
            :key="track.id"
            class="liked__row"
            :class="{ 'liked__row--active': currentId === track.id }"
            @click="playAt(index)"
          >
            <img
              class="liked__pic"
              :src="coverOf(track)"
              alt=""
              referrerpolicy="no-referrer"
              loading="lazy"
            />
            <div class="liked__main">
              <span class="liked__name">{{ track.name }}</span>
              <span class="liked__ar">{{ artistLine(track) }}</span>
            </div>
            <span class="liked__al">{{ track.al?.name || '—' }}</span>
          </li>
        </ul>
      </template>

      <p v-else class="liked__tip">未加载到歌曲，请确认账号下存在「我喜欢的音乐」歌单。</p>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useStore } from 'vuex'
import { fetchPlaylistDetail } from '@/api/music'
import { fetchUserPlaylist } from '@/api/user'
import { neteaseImageUrl } from '@/utils/netease'
import { artistLine } from '@/utils/track'

const store = useStore()
const isLoggedIn = computed(() => store.getters.isLoggedIn)
const userId = computed(() => store.getters.userId)
const currentId = computed(() => store.getters['player/currentTrack']?.id ?? null)

const loading = ref(false)
const pageError = ref('')
const tracks = ref([])

function coverOf(track) {
  return neteaseImageUrl(track?.al?.picUrl || '')
}

function findLikedPlaylist(list) {

  // 网易云红心歌单 specialType = 5
  const liked = list.find(item => item.specialType === 5)

  if (liked) return liked

  // 兜底
  return list.find(
      item =>
          /我喜欢的音乐|我喜欢的歌|liked/i.test(item?.name || '')
  ) || null
}

function pickPlaylists(body) {
  if (!body) return []
  return body.playlist || body.playlists || []
}

async function load() {
  tracks.value = []
  pageError.value = ''
  if (!isLoggedIn.value || !userId.value) return
  loading.value = true
  try {
    const plBody = await fetchUserPlaylist(userId.value, 120, 0)
    const list = pickPlaylists(plBody)
    const liked = findLikedPlaylist(list)
    if (!liked?.id) {
      pageError.value = '未找到「我喜欢的音乐」歌单，请先在官方客户端创建/同步。'
      return
    }
    const detail = await fetchPlaylistDetail(liked.id)
    const rawTracks = detail?.playlist?.tracks || []
    tracks.value = rawTracks
  } catch (e) {
    pageError.value = e?.message || '加载失败'
  } finally {
    loading.value = false
  }
}

function playAt(index) {
  store.dispatch('player/playQueue', { tracks: tracks.value, startIndex: index })
}

watch(
  () => [isLoggedIn.value, userId.value],
  () => {
    if (isLoggedIn.value && userId.value) load()
    else {
      tracks.value = []
      pageError.value = ''
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.liked {
  padding: 24px 20px 40px;
  max-width: 880px;
  margin: 0 auto;
}

.liked__title {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 600;
}

.liked__tip {
  color: #666;
  line-height: 1.6;
}

.liked__err {
  color: #c0392b;
  line-height: 1.5;
}

.liked__meta {
  font-size: 13px;
  color: #888;
  margin: 0 0 12px;
}

.liked__btn {
  display: inline-block;
  margin-top: 12px;
  padding: 10px 20px;
  background: var(--wyy-red);
  color: #fff !important;
  border-radius: 24px;
  text-decoration: none;
  font-size: 14px;
}

.liked__list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid var(--wyy-border);
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.liked__row {
  display: grid;
  grid-template-columns: 52px 1fr 140px;
  gap: 12px;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  font-size: 13px;
}

.liked__row:last-child {
  border-bottom: none;
}

.liked__row:hover {
  background: #fafafa;
}

.liked__row--active {
  background: #fff5f5;
}

.liked__pic {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  background: #eee;
}

.liked__main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.liked__name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.liked__ar {
  color: #888;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.liked__al {
  color: #888;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 640px) {
  .liked__row {
    grid-template-columns: 48px 1fr;
  }

  .liked__al {
    display: none;
  }
}
</style>
