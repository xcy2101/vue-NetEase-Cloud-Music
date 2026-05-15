import { createStore } from 'vuex'
import { fetchLoginRefresh, fetchUserAccount } from '@/api/auth'
import { NETEASE_COOKIE_KEY } from '@/constants/auth'
import { normalizeNeteaseCookie } from '@/utils/neteaseCookie'
import player from './modules/player'

function readStoredCookie() {
  try {
    return normalizeNeteaseCookie(localStorage.getItem(NETEASE_COOKIE_KEY))
  } catch {
    return ''
  }
}

function pickCookieFromBody(body) {
  if (!body || typeof body !== 'object') return ''
  return normalizeNeteaseCookie(body.cookie ?? body.data?.cookie ?? '')
}

export default createStore({
  modules: {
    player
  },
  state: {
    cookie: readStoredCookie(),
    account: null
  },
  getters: {
    userId(state) {
      return state.account?.profile?.userId ?? state.account?.account?.id ?? null
    },
    isLoggedIn(state, getters) {
      return Boolean(state.cookie && getters.userId)
    },
    displayName(state) {
      return (
        state.account?.profile?.nickname ||
        state.account?.account?.userName ||
        state.account?.account?.nickname ||
        ''
      )
    },
    avatarUrl(state) {
      const p = state.account?.profile
      if (!p) return ''
      return p.avatarUrl || p.avatarDetail?.identityIconUrl || ''
    },
    userSignature(state) {
      return state.account?.profile?.signature || ''
    }
  },
  mutations: {
    setCookie(state, cookie) {
      state.cookie = normalizeNeteaseCookie(cookie)
      try {
        if (state.cookie) localStorage.setItem(NETEASE_COOKIE_KEY, state.cookie)
        else localStorage.removeItem(NETEASE_COOKIE_KEY)
      } catch {
        /* ignore */
      }
    },
    setAccount(state, account) {
      state.account = account
    },
    clearAuth(state) {
      state.cookie = ''
      state.account = null
      try {
        localStorage.removeItem(NETEASE_COOKIE_KEY)
      } catch {
        /* ignore */
      }
    }
  },
  actions: {
    async initAuth({ commit, state, dispatch }) {
      if (!state.cookie) {
        commit('setAccount', null)
        return
      }
      await dispatch('fetchAccount').catch(() => {
        commit('setAccount', null)
      })
    },
    async fetchAccount({ commit }) {
      const data = await fetchUserAccount()
      commit('setAccount', data)
      return data
    },
    applyLoginCookie({ commit, dispatch }, cookie) {
      commit('setCookie', cookie || '')
      return dispatch('fetchAccount')
    },
    /** 刷新登录态；若接口返回新 cookie 则写入 */
    async refreshLogin({ commit, dispatch }) {
      const body = await fetchLoginRefresh()
      const ck = pickCookieFromBody(body)
      if (ck) commit('setCookie', ck)
      return dispatch('fetchAccount')
    },
    logout({ commit, dispatch }) {
      dispatch('player/clear')
      commit('clearAuth')
    }
  }
})
