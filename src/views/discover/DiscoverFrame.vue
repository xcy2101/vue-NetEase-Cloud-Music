<template>
  <div class="discover">
    <div class="discover__tabs">
      <router-link
        v-for="tab in tabs"
        :key="tab.name"
        :to="{ name: tab.name }"
        class="discover__tab"
        active-class="discover__tab--active"
      >
        {{ tab.label }}
      </router-link>
    </div>
    <div class="discover__body">
      <router-view />
    </div>
  </div>
</template>

<script setup>
const tabs = [
  { name: 'discover-recommend', label: '个性推荐' },
  { name: 'discover-toplist', label: '排行榜' },
  { name: 'discover-playlists', label: '歌单' }
]
</script>

<style scoped>
.discover {
  padding: 0 24px 24px;
}

.discover__tabs {
  display: flex;
  gap: 8px;
  padding: 16px 0;
  border-bottom: 1px solid var(--wyy-border);
  margin-bottom: 20px;
}

.discover__tab {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  transition: background 0.15s, color 0.15s;
}

.discover__tab:hover {
  color: #333;
  background: #eee;
}

.discover__tab--active {
  background: var(--wyy-red);
  color: #fff;
}

.discover__tab--active:hover {
  color: #fff;
  background: var(--wyy-red);
  filter: brightness(1.05);
}

.discover__body {
  min-height: 200px;
}
</style>
