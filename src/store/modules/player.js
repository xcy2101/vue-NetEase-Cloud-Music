import { normalizeNeteaseTrack } from '@/utils/track'

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n))
}

export default {
  namespaced: true,
  state: () => ({
    queue: [],
    currentIndex: 0,
    paused: true,
    volume: 0.85,
    currentTime: 0,
    duration: 0,
    error: '',
    pendingSeek: null
  }),
  getters: {
    currentTrack(state) {
      return state.queue[state.currentIndex] || null
    },
    hasNext(state) {
      return state.currentIndex < state.queue.length - 1
    },
    hasPrev(state) {
      return state.currentIndex > 0
    }
  },
  mutations: {
    replaceQueue(state, { tracks, index }) {
      state.queue = tracks
      state.currentIndex = tracks.length ? clamp(index ?? 0, 0, tracks.length - 1) : 0
      state.paused = false
      state.error = ''
      state.currentTime = 0
      state.duration = 0
      state.pendingSeek = 0
    },
    setIndex(state, i) {
      if (!state.queue.length) return
      state.currentIndex = clamp(i, 0, state.queue.length - 1)
      state.currentTime = 0
      state.duration = 0
      state.pendingSeek = 0
    },
    setPaused(state, v) {
      state.paused = Boolean(v)
    },
    setVolume(state, v) {
      state.volume = clamp(Number(v), 0, 1)
    },
    setTimeMeta(state, { currentTime, duration }) {
      if (typeof currentTime === 'number' && !Number.isNaN(currentTime)) {
        state.currentTime = currentTime
      }
      if (typeof duration === 'number' && duration > 0 && !Number.isNaN(duration)) {
        state.duration = duration
      }
    },
    setError(state, msg) {
      state.error = msg || ''
    },
    requestSeek(state, sec) {
      state.pendingSeek = typeof sec === 'number' ? sec : 0
    },
    seekDone(state) {
      state.pendingSeek = null
    },
    resetPlayer(state) {
      state.queue = []
      state.currentIndex = 0
      state.paused = true
      state.currentTime = 0
      state.duration = 0
      state.error = ''
      state.pendingSeek = null
    }
  },
  actions: {
    playQueue({ commit }, { tracks, startIndex = 0 }) {
      const list = (tracks || []).map(normalizeNeteaseTrack).filter(Boolean)
      if (!list.length) {
        commit('setError', '没有可播放曲目')
        return
      }
      commit('replaceQueue', { tracks: list, index: startIndex })
    },
    togglePause({ commit, state }) {
      commit('setPaused', !state.paused)
    },
    next({ commit, state, getters }) {
      if (getters.hasNext) commit('setIndex', state.currentIndex + 1)
    },
    prev({ commit, state, getters }) {
      if (getters.hasPrev) commit('setIndex', state.currentIndex - 1)
    },
    setVolume({ commit }, v) {
      commit('setVolume', v)
    },
    seek({ commit }, seconds) {
      commit('requestSeek', seconds)
    },
    clear({ commit }) {
      commit('resetPlayer')
    }
  }
}
