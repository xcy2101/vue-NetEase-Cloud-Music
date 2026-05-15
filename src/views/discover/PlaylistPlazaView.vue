<template>
  <div class="plaza">
    <p v-if="error" class="msg msg--error">{{ error }}</p>
    <p v-else-if="loading" class="msg">加载中…</p>

    <ul v-else class="grid">
      <li v-for="p in playlists" :key="p.id" class="card">
        <router-link :to="{ name: 'playlist', params: { id: p.id } }" class="card__link">
          <div class="card__cover-wrap">
            <img :src="p.coverImgUrl" :alt="p.name" class="card__cover" />
            <span class="card__count">{{ formatCount(p.playCount) }}</span>
          </div>
          <p class="card__name">{{ p.name }}</p>
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { fetchTopPlaylists } from '@/api/music'

const loading = ref(true)
const error = ref('')
const playlists = ref([])

function formatCount(n) {
  if (n == null) return ''
  if (n >= 10000) return `${Math.floor(n / 10000)}万`
  return String(n)
}

onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await fetchTopPlaylists({ limit: 42, offset: 0 })
    playlists.value = res.playlists || []
  } catch (e) {
    error.value = e.message || '加载歌单失败'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.msg {
  color: #666;
  padding: 24px 0;
}

.msg--error {
  color: #c0392b;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 20px;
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
}

.card__count {
  position: absolute;
  right: 8px;
  top: 8px;
  font-size: 12px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.card__name {
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.45;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
