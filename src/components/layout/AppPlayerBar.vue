<template>
  <footer class="player">
    <audio
      ref="audioRef"
      class="player__audio"
      preload="metadata"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onTimeUpdate"
      @ended="onEnded"
    />

    <img
      v-if="coverSrc"
      class="player__cover"
      :src="coverSrc"
      alt=""
      referrerpolicy="no-referrer"
      @click="goLyric"
    />
    <div v-else class="player__cover player__cover--ph" aria-hidden="true" />

    <div class="player__info">
      <p class="player__title">{{ title }}</p>
      <p class="player__sub">{{ subTitle }}</p>
      <p v-if="errMsg" class="player__err">{{ errMsg }}</p>
    </div>

    <div class="player__center">
      <div class="player__btns">
        <button type="button" class="player__icon" :disabled="!hasPrev" @click="prev">上一首</button>
        <button type="button" class="player__play" @click="toggle">
          {{ paused ? '播放' : '暂停' }}
        </button>
        <button type="button" class="player__icon" :disabled="!hasNext" @click="next">下一首</button>
      </div>
      <div class="player__seek">
        <span class="player__t">{{ formatTime(currentTime) }}</span>
        <input
          class="player__range"
          type="range"
          min="0"
          :max="Math.max(duration, 0.01)"
          step="0.25"
          :value="currentTime"
          @input="onSeekInput"
        />
        <span class="player__t">{{ formatTime(duration) }}</span>
      </div>
    </div>

    <div class="player__vol">
      <span class="player__vol-label">音量</span>
      <input
        class="player__range player__range--vol"
        type="range"
        min="0"
        max="1"
        step="0.02"
        :value="volume"
        @input="onVolInput"
      />
    </div>
  </footer>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useStore } from 'vuex'
import { fetchSongUrlV1 } from '@/api/music'
import { neteaseImageUrl } from '@/utils/netease'
import { useRouter } from 'vue-router'

const store = useStore()
const audioRef = ref(null)
const router = useRouter()
const currentTrack = computed(() => store.getters['player/currentTrack'])
const paused = computed(() => store.state.player.paused)
const volume = computed(() => store.state.player.volume)
const currentTime = computed(() => store.state.player.currentTime)
const duration = computed(() => store.state.player.duration)
const errMsg = computed(() => store.state.player.error)
const hasNext = computed(() => store.getters['player/hasNext'])
const hasPrev = computed(() => store.getters['player/hasPrev'])

const title = computed(() => currentTrack.value?.name || '未播放')
const subTitle = computed(() => {
  const t = currentTrack.value
  if (!t) return '选择歌曲开始播放'
  const ar = t.ar || []
  const names = ar.map((a) => a.name).filter(Boolean).join(' / ')
  const al = t.al?.name
  return [names, al].filter(Boolean).join(' · ') || '—'
})

const coverSrc = computed(() => neteaseImageUrl(currentTrack.value?.al?.picUrl || ''))

function formatTime(sec) {
  if (sec == null || !Number.isFinite(sec) || sec < 0) return '0:00'
  const s = Math.floor(sec)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${r < 10 ? '0' : ''}${r}`
}

function toggle() {
  store.dispatch('player/togglePause')
}

function next() {
  store.dispatch('player/next')
}

function prev() {
  store.dispatch('player/prev')
}

function onSeekInput(e) {
  store.dispatch('player/seek', Number(e.target.value))
}

function onVolInput(e) {
  store.dispatch('player/setVolume', Number(e.target.value))
}

function onTimeUpdate() {
  const a = audioRef.value
  if (!a) return
  store.commit('player/setTimeMeta', {
    currentTime: a.currentTime,
    duration: a.duration || store.state.player.duration
  })
}

function goLyric() {
  router.push({
    name: 'lyric'
  })
}

function onEnded() {
  if (store.getters['player/hasNext']) store.dispatch('player/next')
  else store.commit('player/setPaused', true)
}

let loadToken = 0
watch(
  () => [currentTrack.value?.id, store.state.player.currentIndex],
  async () => {
    const a = audioRef.value
    const id = currentTrack.value?.id
    if (!a) return
    if (id == null) {
      a.pause()
      a.removeAttribute('src')
      return
    }
    const token = ++loadToken
    store.commit('player/setError', '')
    try {
      const res = await fetchSongUrlV1(id)
      const list = res?.data
      const row = Array.isArray(list) ? list[0] : null
      const url = row?.url
      if (token !== loadToken) return
      if (!url) {
        store.commit('player/setError', '暂无播放链接（版权或 VIP）')
        store.commit('player/setPaused', true)
        return
      }
      a.src = url
      a.volume = store.state.player.volume
      if (!store.state.player.paused) {
        await a.play().catch(() => {})
      }
    } catch (e) {
      if (token === loadToken) {
        store.commit('player/setError', e?.message || '获取音频失败')
        store.commit('player/setPaused', true)
      }
    }
  },
  { flush: 'post' }
)

watch(paused, (p) => {
  const a = audioRef.value
  if (!a?.src) return
  if (p) a.pause()
  else a.play().catch(() => {})
})

watch(volume, (v) => {
  if (audioRef.value) audioRef.value.volume = v
})

watch(
  () => store.state.player.pendingSeek,
  (t) => {
    const a = audioRef.value
    if (t == null || a == null) return
    if (!Number.isFinite(t)) {
      store.commit('player/seekDone')
      return
    }
    const max = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : t
    a.currentTime = Math.min(Math.max(0, t), max)
    store.commit('player/seekDone')
  }
)

onMounted(() => {
  const a = audioRef.value
  if (a) a.volume = store.state.player.volume
})
</script>

<style scoped>
.player {
  height: var(--wyy-player-height);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px 0 16px;
  background: #fff;
  border-top: 1px solid var(--wyy-border);
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.04);
}

.player__audio {
  display: none;
}

.player__cover {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
  background: #eee;
}

.player__cover--ph {
  background: linear-gradient(135deg, #444, #222);
}

.player__info {
  min-width: 0;
  flex: 0 1 180px;
}

.player__title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player__sub {
  margin: 4px 0 0;
  font-size: 12px;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player__err {
  margin: 4px 0 0;
  font-size: 11px;
  color: #c0392b;
}

.player__center {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.player__btns {
  display: flex;
  align-items: center;
  gap: 10px;
}

.player__icon {
  padding: 4px 10px;
  font-size: 12px;
  border: 1px solid var(--wyy-border);
  border-radius: 6px;
  background: #fafafa;
  cursor: pointer;
}

.player__icon:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.player__play {
  min-width: 64px;
  height: 32px;
  padding: 0 12px;
  border: none;
  border-radius: 16px;
  background: var(--wyy-red);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}

.player__play:hover {
  filter: brightness(1.05);
}

.player__seek {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 420px;
}

.player__t {
  font-size: 11px;
  color: #999;
  width: 36px;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.player__range {
  flex: 1;
  min-width: 0;
  accent-color: var(--wyy-red);
}

.player__vol {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  width: 140px;
}

.player__vol-label {
  font-size: 11px;
  color: #999;
  flex-shrink: 0;
}

.player__range--vol {
  flex: 1;
}

@media (max-width: 900px) {
  .player__info {
    display: none;
  }

  .player__vol {
    display: none;
  }
}
</style>
