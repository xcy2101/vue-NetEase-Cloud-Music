<template>
  <div class="toplist">
    <p v-if="error" class="msg msg--error">{{ error }}</p>
    <p v-else-if="loading" class="msg">加载中…</p>

    <ul v-else class="list">
      <li v-for="item in list" :key="item.id" class="list__item">
        <router-link
          :to="{ name: 'playlist', params: { id: item.id } }"
          class="list__link"
        >
          <img :src="item.coverImgUrl" alt="" class="list__cover" />
          <div class="list__meta">
            <span class="list__name">{{ item.name }}</span>
            <span v-if="item.updateFrequency" class="list__freq">{{
              item.updateFrequency
            }}</span>
          </div>
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { fetchToplist } from '@/api/music'

const loading = ref(true)
const error = ref('')
const list = ref([])

onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await fetchToplist()
    list.value = res.list || []
  } catch (e) {
    error.value = e.message || '加载排行榜失败'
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

.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.list__item {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--wyy-border);
}

.list__link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  transition: background 0.15s;
}

.list__link:hover {
  background: #fafafa;
}

.list__cover {
  width: 56px;
  height: 56px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.list__meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.list__name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.list__freq {
  font-size: 12px;
  color: #999;
}
</style>
