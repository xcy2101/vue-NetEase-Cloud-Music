<template>
  <header class="header">
    <div class="header__history">
      <button type="button" class="header__btn" @click="go(-1)" aria-label="后退">
        ‹
      </button>
      <button type="button" class="header__btn" @click="go(1)" aria-label="前进">
        ›
      </button>
    </div>
    <div class="header__search">
      <input
        v-model.trim="keyword"
        type="search"
        class="header__input"
        placeholder="搜索音乐、歌手、歌词、用户"
        @keyup.enter="submitSearch"
      />
      <button type="button" class="header__search-btn" @click="submitSearch">
        搜索
      </button>
    </div>
    <div class="header__auth">
      <template v-if="isLoggedIn">
        <router-link :to="{ name: 'mine' }" class="header__user">
          <img
            v-if="avatarSrc"
            class="header__avatar"
            :src="avatarSrc"
            alt=""
            referrerpolicy="no-referrer"
          />
          <span v-else class="header__avatar header__avatar--ph" aria-hidden="true">{{
            displayInitial
          }}</span>
          <span class="header__name">{{ displayName }}</span>
        </router-link>
        <button type="button" class="header__linkish" @click="logout">退出</button>
      </template>
      <router-link v-else to="/login" class="header__link">登录</router-link>
    </div>
  </header>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { neteaseImageUrl } from '@/utils/netease'

const router = useRouter()
const route = useRoute()
const store = useStore()
const keyword = ref('')

const isLoggedIn = computed(() => store.getters.isLoggedIn)
const displayName = computed(() => store.getters.displayName || '已登录')
const avatarSrc = computed(() => neteaseImageUrl(store.getters.avatarUrl || ''))
const displayInitial = computed(() => {
  const n = displayName.value
  return n ? n.charAt(0).toUpperCase() : '?'
})

function logout() {
  store.dispatch('logout')
}

watch(
  () => route.query.q,
  (q) => {
    keyword.value = typeof q === 'string' ? q : ''
  },
  { immediate: true }
)

function go(delta) {
  delta < 0 ? router.back() : router.forward()
}

function submitSearch() {
  if (!keyword.value) {
    router.push({ name: 'search' })
    return
  }
  router.push({ name: 'search', query: { q: keyword.value } })
}
</script>

<style scoped>
.header {
  height: 56px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 20px;
  background: #fff;
  border-bottom: 1px solid var(--wyy-border);
}

.header__history {
  display: flex;
  gap: 4px;
}

.header__btn {
  width: 28px;
  height: 28px;
  border: 1px solid var(--wyy-border);
  border-radius: 6px;
  background: #fafafa;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  color: #666;
}

.header__btn:hover {
  border-color: #ccc;
  color: #333;
}

.header__search {
  flex: 1;
  max-width: 360px;
  display: flex;
  gap: 8px;
}

.header__input {
  flex: 1;
  height: 34px;
  padding: 0 12px;
  border: 1px solid var(--wyy-border);
  border-radius: 18px;
  outline: none;
}

.header__input:focus {
  border-color: var(--wyy-red);
}

.header__search-btn {
  height: 34px;
  padding: 0 16px;
  border: none;
  border-radius: 18px;
  background: var(--wyy-red);
  color: #fff;
  cursor: pointer;
  font-size: 13px;
}

.header__search-btn:hover {
  filter: brightness(1.05);
}

.header__auth {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  font-size: 13px;

  margin-left: auto;
  margin-right: 20px;
}

.header__user {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: inherit;
  min-width: 0;
}

.header__user:hover .header__name {
  color: var(--wyy-red);
}

.header__avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  background: #eee;
  flex-shrink: 0;
}

.header__avatar--ph {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: #666;
}

.header__name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #333;
}

.header__link,
.header__linkish {
  color: var(--wyy-red);
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  padding: 0;
}

.header__linkish:hover {
  text-decoration: underline;
}
</style>
