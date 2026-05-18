<template>
  <div class="lyric-page">
    <div class="lyric-head">
      <img :src="cover" class="lyric-cover"
      />
      <div>
        <h1>{{ track?.name }}</h1>
        <p>{{ artist }}</p>
      </div>
    </div>
    <div class="lyric-wrap" ref="wrapRef">
      <div class="lyric-inner">
        <div class="lyric-space"></div>
        <p v-for="(line, index) in lyrics" :key="index" :ref="el => setLineRef(el, index)" :class="['lyric-line',{active: currentIndex === index}]">
          {{ line.text || '· · ·' }}
        </p>
        <div class="lyric-space"></div>
      </div>
    </div>
  </div>
</template>


<script setup>

import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  watch
} from 'vue'

import { useStore } from 'vuex'
import { fetchLyric } from '@/api/music'
import { neteaseImageUrl } from '@/utils/netease'
const store = useStore()
const track = computed(
    () => store.getters['player/currentTrack']
)

const currentTime = computed(
    () => store.state.player.currentTime
)

const lyrics = ref([])
const currentIndex = ref(0)
const wrapRef = ref(null)
const lineRefs = ref([])

let timer = null

const cover = computed(() =>
    neteaseImageUrl(
        track.value?.al?.picUrl || ''
    )
)

const artist = computed(() => {
  const ar =
      track.value?.ar || []
  return ar
      .map(v => v.name)
      .join(' / ')
})

function setLineRef(el, index) {
  if (el) {
    lineRefs.value[index] = el
  }
}

function parseLyric(raw = '') {
  const lines = raw.split('\n')
  return lines.map(line => {
    const match =
        line.match(
            /\[(\d+):(\d+\.\d+)\](.*)/
        )
    if (!match) return null

    return {
      time:
          Number(match[1]) * 60 +
          Number(match[2]),
      text:
          match[3].trim()
    }
  }).filter(Boolean)
}

async function loadLyric() {
  if (!track.value?.id) return
  const res =
      await fetchLyric(track.value.id)
  lyrics.value =
      parseLyric(
          res?.lrc?.lyric || ''
      )
  currentIndex.value = 0
}

function syncLyric() {
  const current = currentTime.value
  if (!lyrics.value.length) return

  for (let i = 0; i < lyrics.value.length; i++) {
    const line = lyrics.value[i]
    const next = lyrics.value[i + 1]

    if (
        current >= line.time &&
        (!next || current < next.time)
    ) {
      if (currentIndex.value !== i) {
        currentIndex.value = i
        scrollToCurrent()
      }
      break
    }
  }
}

function scrollToCurrent() {
  const wrap = wrapRef.value
  const el =
      lineRefs.value[
          currentIndex.value
          ]
  if (!wrap || !el) return
  const top =
      el.offsetTop -
      wrap.clientHeight / 2 +
      el.clientHeight / 2
  wrap.scrollTo({
    top,
    behavior: 'smooth'
  })
}

watch(
    () => track.value?.id,
    async () => {

      await loadLyric()
    },
    {
      immediate: true
    }
)

onMounted(() => {

  watch(currentTime, () => {
    syncLyric()
  })
})
onUnmounted(() => {
  clearInterval(timer)
})
</script>

<style scoped>
.lyric-page {
  height: 100vh;
  overflow: hidden;
  background: #111;
  color: #fff;
  padding: 40px 20px;
}

.lyric-head {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 40px;
}

.lyric-cover {
  width: 120px;
  height: 120px;
  border-radius: 16px;
  object-fit: cover;
  box-shadow:
      0 10px 30px rgba(0,0,0,.35);
}

.lyric-wrap {
  height: 70vh;
  overflow-y: auto;
  scroll-behavior: smooth;
  display: flex;
  flex-direction: column;
  justify-content: center;
  scrollbar-width: none;
}

.lyric-wrap::-webkit-scrollbar {
  display: none;
}

.lyric-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

.lyric-line {
  opacity: 0.35;
  transition:
      opacity .35s ease,
      transform .35s ease,
      color .35s ease;
  font-size: 18px;
  line-height: 1.9;
  text-align: center;
  transform: scale(.96);
  padding: 4px 0;
}

.lyric-line.active {
  opacity: 1 !important;
  color: #fff !important;
  font-size: 28px;
  font-weight: 700;
  transform: scale(1.06);
}

.lyric-space {
  height: 45vh;
  flex-shrink: 0;
}
</style>