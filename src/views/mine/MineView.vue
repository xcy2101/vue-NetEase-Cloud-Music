<template>
  <div class="mine">
    <template v-if="!isLoggedIn">
      <h1 class="mine__title">我的音乐</h1>
      <p class="mine__tip">登录后可查看个人资料、歌单、收藏与关注等（使用顶部「登录」或下方按钮）。</p>
      <router-link :to="{ name: 'login' }" class="mine__btn mine__btn--primary">去登录</router-link>
      <router-link :to="{ name: 'discover-recommend' }" class="mine__btn mine__btn--ghost">去发现音乐</router-link>
    </template>

    <template v-else>
      <p v-if="pageError" class="mine__err">{{ pageError }}</p>
      <p v-else-if="loading" class="mine__loading">加载个人数据…</p>

      <template v-else>
        <section class="mine__hero">
          <img
              v-if="avatarDisplay"
              class="mine__avatar"
              :src="avatarDisplay"
              :alt="displayName"
              referrerpolicy="no-referrer"
          />
          <div v-else class="mine__avatar mine__avatar--ph" aria-hidden="true">
            {{ displayInitial }}
          </div>
          <div class="mine__hero-text">
            <h1 class="mine__title">{{ displayName }}</h1>
            <p class="mine__sig">{{ signatureDisplay || '暂无签名' }}</p>
            <div v-if="statLine" class="mine__meta">{{ statLine }}</div>
            <div v-if="subStats.length" class="mine__chips">
              <span v-for="c in subStats" :key="c.label" class="mine__chip">{{ c.label }} {{ c.value }}</span>
            </div>
          </div>
        </section>

        <div class="mine__actions">
          <button type="button" class="mine__btn mine__btn--ghost" :disabled="actionBusy" @click="onRefreshAccount">
            刷新资料
          </button>
          <button type="button" class="mine__btn mine__btn--ghost" :disabled="actionBusy" @click="onRefreshLogin">
            刷新登录态
          </button>
          <router-link :to="{ name: 'discover-recommend' }" class="mine__btn mine__btn--ghost">发现音乐</router-link>
          <router-link :to="{ name: 'search' }" class="mine__btn mine__btn--ghost">搜索</router-link>
        </div>

        <section v-if="likedPlaylistId || likeTrackCount" class="mine__section">
          <h2 class="mine__h2">我喜欢的音乐</h2>
          <router-link v-if="likedPlaylistId" :to="{ name: 'playlist', params: { id: likedPlaylistId } }" class="mine-liked-card">
            <img v-if="likedPlaylistCover" :src="coverUrl(likedPlaylistCover)" :alt="likedPlaylistName" class="mine-liked-cover" referrerpolicy="no-referrer" />
            <div class="mine-liked-info">
              <h3 class="mine-liked-name">
                {{ likedPlaylistName }}
              </h3>
              <p class="mine__desc">
                已红心约
                <strong>{{ likeTrackCount }}</strong>
                首
              </p>
              <span class="mine__inline-link">
                打开歌单 →
            </span>
            </div>
          </router-link>
        </section>

        <section v-if="createdList.length" class="mine__section">
          <h2 class="mine__h2">创建的歌单</h2>
          <ul class="mine__grid">
            <li v-for="p in createdList" :key="p.id" class="mine__card">
              <router-link :to="{ name: 'playlist', params: { id: p.id } }" class="mine__card-link">
                <div class="mine__cover-wrap">
                  <img
                      class="mine__cover"
                      :src="coverUrl(p.coverImgUrl)"
                      :alt="p.name"
                      referrerpolicy="no-referrer"
                      loading="lazy"
                  />
                  <span class="mine__count">{{ formatCount(p.playCount) }}</span>
                </div>
                <p class="mine__card-name">{{ p.name }}</p>
              </router-link>
            </li>
          </ul>
        </section>

        <section v-if="collectedList.length" class="mine__section">
          <h2 class="mine__h2">收藏的歌单</h2>
          <ul class="mine__grid">
            <li v-for="p in collectedList" :key="p.id" class="mine__card">
              <router-link :to="{ name: 'playlist', params: { id: p.id } }" class="mine__card-link">
                <div class="mine__cover-wrap">
                  <img
                      class="mine__cover"
                      :src="coverUrl(p.coverImgUrl)"
                      :alt="p.name"
                      referrerpolicy="no-referrer"
                      loading="lazy"
                  />
                  <span class="mine__count">{{ formatCount(p.playCount) }}</span>
                </div>
                <p class="mine__card-name">{{ p.name }}</p>
              </router-link>
            </li>
          </ul>
        </section>

        <section v-if="followUsers.length" class="mine__section">
          <h2 class="mine__h2">关注的用户</h2>
          <ul class="mine__follow">
            <li v-for="u in followUsers" :key="u.userId" class="mine__follow-item">
              <img
                  class="mine__follow-avatarbaf"
                  :src="coverUrl(u.avatarUrl)"
                  alt=""
                  referrerpolicy="no-referrer"
                  loading="lazy"
              />
              <span class="mine__follow-name">{{ u.nickname || u.nickName || '—' }}</span>
            </li>
          </ul>
        </section>

        <section v-if="followArtists.length" class="mine__section">
          <h2 class="mine__h2">收藏的歌手</h2>
          <ul class="mine__follow">
            <li v-for="a in followArtists" :key="a.id" class="mine__follow-item">
              <img
                  class="mine__follow-avatar"
                  :src="coverUrl(a.picUrl || a.img1v1Url)"
                  :alt="a.name"
                  referrerpolicy="no-referrer"
                  loading="lazy"
              />
              <span class="mine__follow-name">{{ a.name }}</span>
            </li>
          </ul>
        </section>

        <section v-if="albumSubs.length" class="mine__section">
          <h2 class="mine__h2">收藏的专辑</h2>
          <ul class="mine__grid mine__grid--album">
            <li v-for="al in albumSubs" :key="al.id" class="mine__card">
              <div class="mine__card-link mine__card-link--static">
                <div class="mine__cover-wrap">
                  <img
                      class="mine__cover"
                      :src="coverUrl(al.picUrl)"
                      :alt="al.name"
                      referrerpolicy="no-referrer"
                      loading="lazy"
                  />
                </div>
                <p class="mine__card-name">{{ al.name }}</p>
              </div>
            </li>
          </ul>
        </section>
      </template>
    </template>
  </div>
</template>

<script setup>
import {computed, ref, watch} from 'vue'
import {useStore} from 'vuex'
import {neteaseImageUrl} from '@/utils/netease'
import {
  fetchAlbumSublist,
  fetchArtistSublist,
  fetchLikelist,
  fetchUserDetail,
  fetchUserFollows,
  fetchUserPlaylist,
  fetchUserSubcount
} from '@/api/user'

const store = useStore()

const isLoggedIn = computed(() => store.getters.isLoggedIn)
const displayName = computed(() => store.getters.displayName || '已登录')
const userId = computed(() => store.getters.userId)

const displayInitial = computed(() => {
  const n = displayName.value
  return n ? n.charAt(0).toUpperCase() : '?'
})

const loading = ref(false)
const pageError = ref('')
const actionBusy = ref(false)

const userDetail = ref(null)
const subcount = ref(null)
const allPlaylists = ref([])
const followUsers = ref([])
const followArtists = ref([])
const albumSubs = ref([])
const likeTrackCount = ref(0)
const likedPlaylistId = ref(null)
const likedPlaylistCover = ref('')
const likedPlaylistName = ref('')


const avatarDisplay = computed(() => {
  const fromDetail = userDetail.value?.profile?.avatarUrl
  const fromStore = store.getters.avatarUrl
  return neteaseImageUrl(fromDetail || fromStore || '')
})

const signatureDisplay = computed(() => {
  return (
      userDetail.value?.profile?.signature ||
      store.getters.userSignature ||
      ''
  )
})

const statLine = computed(() => {
  const d = userDetail.value
  if (!d) return ''
  const parts = []
  if (d.level != null) parts.push(`Lv.${d.level}`)
  if (d.listenSongs != null) parts.push(`累计听歌 ${d.listenSongs}`)
  return parts.join(' · ')
})

const subStats = computed(() => {
  const s = subcount.value
  if (!s || typeof s !== 'object') return []
  const map = [
    ['歌单', s.createdPlaylistCount],
    ['收藏歌单', s.subPlaylistCount],
    ['歌手', s.artistCount],
    ['专辑', s.albumCount],
    ['MV', s.mvCount],
    ['电台', s.djRadioCount]
  ]
  return map
      .filter(([, v]) => v != null && v !== '')
      .map(([label, value]) => ({label, value}))
})

const createdList = computed(() =>
    allPlaylists.value.filter((p) => p && p.subscribed !== true)
)
const collectedList = computed(() =>
    allPlaylists.value.filter((p) => p && p.subscribed === true)
)

function coverUrl(u) {
  return neteaseImageUrl(u || '')
}

function formatCount(n) {
  if (n == null || n === '') return ''
  if (n >= 10000) return `${Math.floor(n / 10000)}万`
  return String(n)
}

function pickPlaylists(body) {
  if (!body) return []
  return body.playlist || body.playlists || []
}

function pickFollowUsers(body) {
  if (!body) return []
  return body.follow || body.follows || []
}

function pickArtists(body) {
  if (!body) return []
  return body.data || body.artists || []
}

function pickAlbums(body) {
  if (!body) return []
  return body.data || body.albums || []
}

function pickLikeIds(body) {
  if (!body) return []
  return body.ids || body.data || []
}

function findLikedPlaylist(list) {

  // 红心歌单 specialType = 5
  const liked = list.find(
      item => item.specialType === 5
  )

  if (liked) return liked

  // 兜底
  return list.find(
      item =>
          /我喜欢的音乐|我喜欢的歌|liked/i.test(
              item?.name || ''
          )
  ) || null
}

function resetLists() {
  userDetail.value = null
  subcount.value = null
  allPlaylists.value = []
  followUsers.value = []
  followArtists.value = []
  albumSubs.value = []
  likeTrackCount.value = 0
  likedPlaylistId.value = null
  pageError.value = ''
}

async function loadMine() {
  const uid = userId.value
  if (!uid) return
  loading.value = true
  pageError.value = ''
  resetLists()
  try {
    const [dRes, plRes, scRes, fuRes, liRes, arRes, alRes] = await Promise.allSettled([
      fetchUserDetail(uid),
      fetchUserPlaylist(uid, 100, 0),
      fetchUserSubcount(uid),
      fetchUserFollows(uid, 50, 0),
      fetchLikelist(uid),
      fetchArtistSublist(50, 0),
      fetchAlbumSublist(30, 0)
    ])

    if (dRes.status === 'fulfilled') userDetail.value = dRes.value

    if (plRes.status === 'fulfilled') {

      const list = pickPlaylists(plRes.value)

      allPlaylists.value = list

      // 获取红心歌单对象
      const likedPlaylist = findLikedPlaylist(list)

      // 保存信息
      likedPlaylistId.value =
          likedPlaylist?.id || null

      likedPlaylistCover.value =
          likedPlaylist?.coverImgUrl || ''

      likedPlaylistName.value =
          likedPlaylist?.name || '我喜欢的音乐'
    }

    if (scRes.status === 'fulfilled') {
      const raw = scRes.value
      subcount.value =
          raw?.data && typeof raw.data === 'object' && raw.data.createdPlaylistCount != null
              ? raw.data
              : raw
    }

    if (fuRes.status === 'fulfilled') followUsers.value = pickFollowUsers(fuRes.value)

    if (liRes.status === 'fulfilled') {
      const ids = pickLikeIds(liRes.value)
      likeTrackCount.value = Array.isArray(ids) ? ids.length : 0
    }

    if (arRes.status === 'fulfilled') followArtists.value = pickArtists(arRes.value)

    if (alRes.status === 'fulfilled') albumSubs.value = pickAlbums(alRes.value)

    const failed = [dRes, plRes, scRes, fuRes, liRes, arRes, alRes].filter((r) => r.status === 'rejected')
    if (failed.length === 7) {
      pageError.value =
          failed[0].reason?.message ||
          '个人数据全部加载失败，请确认已登录且 Enhanced 接口可用。'
    }
  } catch (e) {
    pageError.value = e?.message || '加载失败'
  } finally {
    loading.value = false
  }
}

async function onRefreshAccount() {
  actionBusy.value = true
  try {
    await store.dispatch('fetchAccount')
    await loadMine()
  } catch (e) {
    pageError.value = e?.message || '刷新资料失败'
  } finally {
    actionBusy.value = false
  }
}

async function onRefreshLogin() {
  actionBusy.value = true
  try {
    await store.dispatch('refreshLogin')
    await loadMine()
  } catch (e) {
    pageError.value = e?.message || '刷新登录态失败（二维码登录可能不支持此接口）'
  } finally {
    actionBusy.value = false
  }
}

watch(
    () => [store.getters.isLoggedIn, store.getters.userId],
    ([ok, uid]) => {
      if (ok && uid) loadMine()
      else {
        resetLists()
        loading.value = false
      }
    },
    {immediate: true}
)
</script>

<style scoped>
.mine {
  padding: 24px 20px 48px;
  max-width: 960px;
  margin: 0 auto;
}

.mine__title {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 600;
}

.mine__tip {
  margin: 0 0 20px;
  color: #666;
  line-height: 1.6;
  max-width: 520px;
}

.mine__loading {
  color: #888;
  margin: 0 0 16px;
}

.mine__err {
  color: #c0392b;
  line-height: 1.5;
  margin: 0 0 16px;
}

.mine__hero {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--wyy-border, #eee);
}

.mine__avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
  background: #eee;
  flex-shrink: 0;
}

.mine__avatar--ph {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: 600;
  color: #888;
}

.mine__hero-text {
  min-width: 0;
}

.mine__sig {
  margin: 0 0 8px;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}

.mine__meta {
  font-size: 13px;
  color: #888;
  margin-bottom: 8px;
}

.mine__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mine__chip {
  font-size: 12px;
  padding: 4px 10px;
  background: #f5f5f5;
  border-radius: 999px;
  color: #555;
}

.mine__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 28px;
}

.mine__section {
  margin-bottom: 32px;
}

.mine__h2 {
  margin: 0 0 12px;
  font-size: 17px;
  font-weight: 600;
}

.mine__desc {
  margin: 0;
  font-size: 14px;
  color: #555;
  line-height: 1.6;
}

.mine-liked-card {
  display: flex;
  gap: 18px;
  align-items: center;
  padding: 16px;
  border-radius: 14px;
  background: #fafafa;
  text-decoration: none;
  color: inherit;
  transition: all 0.25s ease;
  border: 1px solid #f0f0f0;
}

.mine-liked-card:hover {
  background: #f5f5f5;
  transform: translateY(-2px);
}

.mine-liked-cover {
  width: 110px;
  height: 110px;
  border-radius: 14px;
  object-fit: cover;
  flex-shrink: 0;
  background: #eee;
}

.mine-liked-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mine-liked-name {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #222;
}

.mine__inline-link {
  color: var(--wyy-red, #c62828);
  font-weight: 500;
}

.mine__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 16px;
}

.mine__grid--album {
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
}

.mine__card-link {
  display: block;
  text-decoration: none;
  color: inherit;
}

.mine__card-link--static {
  cursor: default;
}

.mine__cover-wrap {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 1;
  background: #e8e8e8;
}

.mine__cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.mine__count {
  position: absolute;
  right: 6px;
  bottom: 6px;
  font-size: 11px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.65);
}

.mine__card-name {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.35;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.mine__follow {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
}

.mine__follow-item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.mine__follow-avatarbaf{
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: #eee;
  flex-shrink: 0;
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}

.mine__follow-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: #eee;
  flex-shrink: 0;
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}

.mine__follow-name {
  font-size: 14px;
  color: #333;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mine__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
  margin-right: 8px;
  margin-bottom: 8px;
}

.mine__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.mine__btn--primary {
  background: var(--wyy-red, #c62828);
  color: #fff !important;
  border-color: var(--wyy-red, #c62828);
}

.mine__btn--ghost {
  background: #fafafa;
  color: #333 !important;
  border-color: var(--wyy-border, #ddd);
}

.mine__btn--ghost:hover:not(:disabled) {
  border-color: #ccc;
}
</style>
