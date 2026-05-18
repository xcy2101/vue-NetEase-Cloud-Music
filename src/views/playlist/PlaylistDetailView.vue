<template>
  <div class="detail">
    <p v-if="error" class="msg msg--error">{{ error }}</p>
    <p v-else-if="loading" class="msg">加载中…</p>

    <template v-else-if="playlist">
      <div class="detail__head">
        <img
          :src="coverUrl(playlist.coverImgUrl)"
          :alt="playlist.name"
          class="detail__cover"
          referrerpolicy="no-referrer"
        />
        <div class="detail__info">
          <h1 class="detail__title">{{ playlist.name }}</h1>
          <p class="detail__desc">{{ playlist.description || '暂无简介' }}</p>
          <p class="detail__stat">
            播放 {{ formatCount(playlist.playCount) }} · 曲目 {{ trackStatText }}
          </p>
        </div>
      </div>

      <p class="detail__hint">点击曲目行播放，底栏可切歌与调音量。</p>

      <ol class="tracks">
        <li
          v-for="(track, index) in tracks"
          :key="track.id"
          class="tracks__row"
          :class="{ 'tracks__row--active': currentPlayingId === track.id }"
          @click="playAt(index)"
        >
          <span class="tracks__idx">{{ index + 1 }}</span>
          <span class="tracks__name">{{ track.name }}</span>
          <span class="tracks__artists">{{ artistNames(track) }}</span>
          <span class="tracks__album">{{ track.al?.name || '—' }}</span>
        </li>
      </ol>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { fetchPlaylistDetail } from '@/api/music'
import { neteaseImageUrl } from '@/utils/netease'


const route = useRoute()
const store = useStore()
const loading = ref(true)
const error = ref('')
const raw = ref(null)

const playlist = computed(() => raw.value?.playlist || null)
const tracks = computed(() => playlist.value?.tracks || [])

const currentPlayingId = computed(() => store.getters['player/currentTrack']?.id ?? null)

const trackStatText = computed(() => {
  const total = playlist.value?.trackCount
  const n = tracks.value.length
  if (total != null && total > 0 && n < total) {
    return `${n} / 共 ${total} 首（本页已加载 ${n} 首）`
  }
  if (total != null && total > 0) return `${n} 首`
  return `${n} 首`
})

function coverUrl(u) {
  return neteaseImageUrl(u || '')
}

function formatCount(n) {
  if (n == null) return '—'
  if (n >= 10000) return `${Math.floor(n / 10000)}万`
  return String(n)
}

function artistNames(track) {
  const ar = track.ar || track.artists || []
  return ar.map((a) => a.name).join(' / ') || '—'
}

function playAt(index) {
  store.dispatch('player/playQueue', { tracks: tracks.value, startIndex: index })
}



async function load(id) {
  loading.value = true
  error.value = ''
  raw.value = null
  try {
    raw.value = await fetchPlaylistDetail(id)
  } catch (e) {
    error.value = e.message || '加载歌单失败'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  (id) => {
    if (id) load(id)
  },
  { immediate: true }
)
</script>

<style scoped>
.detail {
  padding: 0 8px 32px;
}

.msg {
  color: #666;
  padding: 24px 0;
}

.msg--error {
  color: #c0392b;
}

.detail__head {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.detail__cover {
  width: 200px;
  height: 200px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.detail__info {
  flex: 1;
  min-width: 200px;
}

.detail__title {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 600;
}

.detail__desc {
  margin: 0 0 12px;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  max-height: 4.5em;
  overflow: hidden;
}

.detail__stat {
  margin: 0;
  font-size: 13px;
  color: #999;
}

.detail__hint {
  margin: 0 0 12px;
  font-size: 12px;
  color: #aaa;
}

.tracks {
  background: #fff;
  border-radius: 8px;
  border: 1px solid var(--wyy-border);
  overflow: hidden;
}

.tracks__row {
  display: grid;
  grid-template-columns: 40px 1fr 140px 120px;
  gap: 8px;
  align-items: center;
  padding: 10px 12px;
  font-size: 13px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.tracks__row:last-child {
  border-bottom: none;
}

.tracks__row:hover {
  background: #fafafa;
}

.tracks__row--active {
  background: #fff5f5;
}

.tracks__idx {
  color: #bbb;
  text-align: center;
}

.tracks__name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tracks__artists,
.tracks__album {
  color: #888;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 768px) {
  .tracks__row {
    grid-template-columns: 32px 1fr;
  }

  .tracks__artists,
  .tracks__album {
    display: none;
  }
}
</style>
