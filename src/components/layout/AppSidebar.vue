<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <div class="sidebar__logo">
        <img class="sidebar__logo-img" src="@/assets/wyy.jpeg" alt="网易云音乐">
      </div>
      <span class="sidebar__title">网易云音乐</span>
    </div>

    <nav class="sidebar__nav">
      <p class="sidebar__label">推荐</p>
      <router-link
        v-for="item in discoverLinks"
        :key="item.to"
        :to="item.to"
        class="sidebar__link"
        active-class="sidebar__link--active"
      >
        {{ item.label }}
      </router-link>

      <p class="sidebar__label">我的音乐</p>
      <router-link
        to="/mine"
        class="sidebar__link"
        active-class="sidebar__link--active"
      >
        我的音乐
      </router-link>
      <router-link
        to="/liked"
        class="sidebar__link"
        active-class="sidebar__link--active"
      >
        我喜欢的音乐
      </router-link>
    </nav>
  </aside>
</template>

<script setup>
const discoverLinks = [
  { to: '/discover/recommend', label: '发现音乐' },
  { to: '/discover/toplist', label: '排行榜' },
  { to: '/discover/playlists', label: '歌单' },
  { to: '/search', label: '搜索' }
]
</script>

<style scoped>
.sidebar {
  width: var(--wyy-sidebar-width);
  flex-shrink: 0;
  background: var(--wyy-bg-dark);
  color: var(--wyy-text-on-dark);
  display: flex;
  flex-direction: column;
  padding: 16px 0;
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 20px 24px;
  border-bottom: 1px solid #2d2d2d;
  margin-bottom: 12px;
}

.sidebar__logo {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: var(--wyy-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  overflow: hidden; /* 防止图片溢出圆角边框 */
  flex-shrink: 0; /* 防止容器被压缩 */
}

.sidebar__logo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.sidebar__title {
  font-weight: 600;
  color: var(--wyy-text-on-dark-active);
  font-size: 15px;
}

.sidebar__label {
  font-size: 12px;
  color: #666;
  padding: 12px 20px 8px;
  margin: 0;
}

.sidebar__link {
  display: block;
  padding: 10px 20px;
  margin: 2px 8px;
  border-radius: 6px;
  transition: background 0.15s;
}

.sidebar__link:hover {
  background: var(--wyy-bg-dark-hover);
  color: var(--wyy-text-on-dark-active);
}

.sidebar__link--active {
  background: var(--wyy-bg-dark-hover);
  color: var(--wyy-text-on-dark-active);
  font-weight: 500;
}
</style>
