<template>
  <div class="search">
    <div class="search__bar">
      <input
        v-model.trim="keyword"
        type="search"
        class="search__input"
        placeholder="输入关键词后回车或点击搜索"
        @keyup.enter="runSearch"
      />
      <button type="button" class="search__btn" @click="runSearch">搜索</button>
    </div>

    <p v-if="error" class="msg msg--error">{{ error }}</p>
    <p v-else-if="loading" class="msg">搜索中…</p>
    <p v-else-if="searched && !hasResult" class="msg">暂无结果</p>

    <section v-if="songResults.length" class="block">
      <h2 class="block__title">单曲</h2>
      <ul class="song-list">
        <li
          v-for="(song, idx) in songResults"
          :key="song.id"
          class="song-list__item song-list__item--play"
          :class="{ 'song-list__item--active': currentPlayingId === song.id }"
          @click="playSong(idx)"
        >
          <span class="song-list__name">{{ song.name }}</span>
          <span class="song-list__ar">{{
            (song.ar || []).map((a) => a.name).join(' / ')
          }}</span>
        </li>
      </ul>
    </section>

    <section v-if="plResults.length" class="block">
      <h2 class="block__title">歌单</h2>
      <ul class="pl-grid">
        <li v-for="p in plResults" :key="p.id" class="pl-card">
          <router-link :to="{ name: 'playlist', params: { id: p.id } }">
            <img :src="p.coverImgUrl" alt="" class="pl-card__img" />
            <p class="pl-card__name">{{ p.name }}</p>
          </router-link>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { cloudSearch } from '@/api/music'

const store = useStore()
const currentPlayingId = computed(() => store.getters['player/currentTrack']?.id ?? null)

function playSong(index) {
  store.dispatch('player/playQueue', { tracks: songResults.value, startIndex: index })
}

/** 合并单曲(type=1)与歌单(type=1000)结果，避免综合接口字段差异 */
async function searchAll(keywords) {
  const [songsRes, plRes] = await Promise.all([
    cloudSearch(keywords, 1, 20, 0),
    cloudSearch(keywords, 1000, 12, 0)
  ])
  return {
    result: {
      songs: songsRes.result?.songs || [],
      playlists: plRes.result?.playlists || []
    }
  }
}

const route = useRoute()
const router = useRouter()

const keyword = ref('')
const loading = ref(false)
const error = ref('')
const result = ref(null)
const searched = ref(false)

const songResults = computed(() => result.value?.result?.songs || [])
const plResults = computed(() => result.value?.result?.playlists || [])
const hasResult = computed(
  () => songResults.value.length > 0 || plResults.value.length > 0
)

async function runSearch() {
  const q = keyword.value
  if (!q) {
    result.value = null
    searched.value = false
    router.replace({ name: 'search' })
    return
  }
  router.replace({ name: 'search', query: { q } })
}

async function fetchByQuery(q) {
  if (!q) {
    result.value = null
    searched.value = false
    return
  }
  keyword.value = q
  loading.value = true
  error.value = ''
  searched.value = true
  try {
    result.value = await searchAll(q)
  } catch (e) {
    error.value = e.message || '搜索失败'
    result.value = null
  } finally {
    loading.value = false
  }
}

watch(
  () => route.query.q,
  (q) => {
    const s = typeof q === 'string' ? q : ''
    keyword.value = s
    fetchByQuery(s)
  },
  { immediate: true }
)
</script>

<style scoped>
.search {
  padding: 0 24px 32px;
}

.search__bar {
  display: flex;
  gap: 12px;
  max-width: 480px;
  margin-top: 40px;
}

.search__input {
  flex: 1;
  height: 40px;
  padding: 0 14px;
  border: 1px solid var(--wyy-border);
  border-radius: 20px;
  outline: none;
}

.search__input:focus {
  border-color: var(--wyy-red);
}

.search__btn {
  height: 40px;
  padding: 0 20px;
  border: none;
  border-radius: 20px;
  background: var(--wyy-red);
  color: #fff;
  cursor: pointer;
}

.msg {
  color: #666;
}

.msg--error {
  color: #c0392b;
}

.block {
  margin-top: 24px;
}

.block__title {
  margin: 0 0 12px;
  font-size: 16px;
}

.song-list {
  background: #fff;
  border: 1px solid var(--wyy-border);
  border-radius: 8px;
  overflow: hidden;
}

.song-list__item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-bottom: 1px solid #f2f2f2;
  font-size: 13px;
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

.song-list__item:last-child {
  border-bottom: none;
}

.song-list__name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.song-list__ar {
  flex-shrink: 0;
  color: #888;
  max-width: 40%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.pl-card__img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}

.pl-card__name {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
