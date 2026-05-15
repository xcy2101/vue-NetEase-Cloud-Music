<template>
  <div class="auth">
    <h1 class="auth__title">用户登录</h1>
    

    <div class="auth__tabs" role="tablist">
      <button
        v-for="t in tabs"
        :key="t.id"
        type="button"
        class="auth__tab"
        :class="{ 'auth__tab--active': tab === t.id }"
        @click="onTab(t.id)"
      >
        {{ t.label }}
      </button>
    </div>

    <section v-show="tab === 'qr'" class="auth__panel">
      <p v-if="qrHint" :class="qrError ? 'auth__msg auth__msg--err' : 'auth__msg'">{{ qrHint }}</p>
      <div v-if="qrImg" class="auth__qr-wrap">
        <img :src="qrImg" alt="扫码登录" class="auth__qr" referrerpolicy="no-referrer" />
      </div>
      <button type="button" class="auth__btn auth__btn--ghost" @click="refreshQr">刷新二维码</button>
    </section>

    <form v-show="tab === 'phone'" class="auth__panel" @submit.prevent="submitPhone">
      <label class="auth__field">
        <span class="auth__label">手机号</span>
        <input v-model.trim="phone" type="tel" class="auth__input" maxlength="11" autocomplete="username" />
      </label>
      <label class="auth__field">
        <span class="auth__label">密码</span>
        <input
          v-model="phonePassword"
          type="password"
          class="auth__input"
          autocomplete="current-password"
        />
      </label>
      <p v-if="phoneMsg" class="auth__msg auth__msg--err">{{ phoneMsg }}</p>
      <button type="submit" class="auth__btn" :disabled="phoneBusy">手机号登录</button>
      <p class="auth__tip">也可使用「验证码登录」：先点注册页发送验证码，再用验证码代替密码调用接口（见下方说明）。</p>
    </form>

    <form v-show="tab === 'captcha'" class="auth__panel" @submit.prevent="submitCaptchaLogin">
      <label class="auth__field">
        <span class="auth__label">手机号</span>
        <input v-model.trim="capPhone" type="tel" class="auth__input" maxlength="11" />
      </label>
      <div class="auth__field auth__field--row">
        <label class="auth__grow">
          <span class="auth__label">短信验证码</span>
          <input v-model.trim="capCode" type="text" class="auth__input" maxlength="8" />
        </label>
        <button type="button" class="auth__btn auth__btn--ghost" :disabled="capSentSec > 0" @click="sendCapSms">
          {{ capSentSec > 0 ? `${capSentSec}s` : '发送验证码' }}
        </button>
      </div>
      <p v-if="capMsg" class="auth__msg auth__msg--err">{{ capMsg }}</p>
      <button type="submit" class="auth__btn" :disabled="capBusy">验证码登录</button>
    </form>

    <form v-show="tab === 'register'" class="auth__panel" @submit.prevent="submitRegister">
      <label class="auth__field">
        <span class="auth__label">手机号</span>
        <input v-model.trim="regPhone" type="tel" class="auth__input" maxlength="11" />
      </label>
      <div class="auth__field auth__field--row">
        <label class="auth__grow">
          <span class="auth__label">短信验证码</span>
          <input v-model.trim="regCaptcha" type="text" class="auth__input" maxlength="8" />
        </label>
        <button type="button" class="auth__btn auth__btn--ghost" :disabled="regSentSec > 0" @click="sendRegSms">
          {{ regSentSec > 0 ? `${regSentSec}s` : '发送验证码' }}
        </button>
      </div>
      <label class="auth__field">
        <span class="auth__label">昵称</span>
        <input v-model.trim="regNickname" type="text" class="auth__input" maxlength="30" />
      </label>
      <label class="auth__field">
        <span class="auth__label">密码</span>
        <input v-model="regPassword" type="password" class="auth__input" maxlength="64" />
      </label>
      <div class="auth__field auth__field--row">
        <button type="button" class="auth__btn auth__btn--ghost" @click="verifyRegCaptcha">校验验证码</button>
      </div>
      <p v-if="regMsg" :class="regOk ? 'auth__msg' : 'auth__msg auth__msg--err'">{{ regMsg }}</p>
      <button type="submit" class="auth__btn" :disabled="regBusy">注册</button>
    </form>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import {
  captchaSent,
  captchaVerify,
  fetchLoginQrCheck,
  fetchLoginQrCreate,
  fetchLoginQrKey,
  loginCellphone,
  registerCellphone
} from '@/api/auth'

const store = useStore()
const router = useRouter()

const tabs = [
  { id: 'qr', label: '扫码登录' },
  { id: 'phone', label: '密码登录' },
  { id: 'captcha', label: '验证码登录' },
  { id: 'register', label: '注册' }
]

const tab = ref('qr')

const qrImg = ref('')
const qrKey = ref('')
const qrHint = ref('')
const qrError = ref(false)
let pollTimer = null

const phone = ref('')
const phonePassword = ref('')
const phoneMsg = ref('')
const phoneBusy = ref(false)

const capPhone = ref('')
const capCode = ref('')
const capMsg = ref('')
const capBusy = ref(false)
const capSentSec = ref(0)
let capCountTimer = null

const regPhone = ref('')
const regCaptcha = ref('')
const regNickname = ref('')
const regPassword = ref('')
const regMsg = ref('')
const regOk = ref(false)
const regBusy = ref(false)
const regSentSec = ref(0)
let regCountTimer = null

function pickUnikey(res) {
  return res?.data?.unikey ?? res?.unikey ?? ''
}

function pickQrImg(res) {
  const img = res?.data?.qrimg ?? res?.qrimg ?? ''
  if (!img) return ''
  if (img.startsWith('data:')) return img
  return `data:image/png;base64,${img}`
}

function pickResCode(res) {
  return res?.code ?? res?.data?.code
}

function pickCookie(res) {
  return res?.cookie ?? res?.data?.cookie ?? ''
}

function pickMsg(res) {
  return res?.message || res?.msg || ''
}

function stopPoll() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

async function applyCookieAndGo(cookie) {
  if (!cookie) throw new Error('响应中未包含 cookie')
  await store.dispatch('applyLoginCookie', cookie)
  router.replace({ name: 'mine' })
}

async function refreshQr() {
  stopPoll()
  qrError.value = false
  qrHint.value = '正在获取二维码…'
  qrImg.value = ''
  try {
    const keyRes = await fetchLoginQrKey()
    const unikey = pickUnikey(keyRes)
    if (!unikey) throw new Error('未获取到二维码 key')
    qrKey.value = unikey
    const createRes = await fetchLoginQrCreate(unikey)
    const img = pickQrImg(createRes)
    if (!img) throw new Error('未获取到二维码图片')
    qrImg.value = img
    qrHint.value = '请使用网易云音乐 App 扫码'
    pollTimer = setInterval(async () => {
      try {
        const st = await fetchLoginQrCheck(unikey)
        const code = pickResCode(st)
        const msg = pickMsg(st)
        if (code === 800) {
          qrError.value = true
          qrHint.value = msg || '二维码已过期，请点击刷新'
          stopPoll()
          return
        }
        if (code === 801) {
          qrHint.value = msg || '等待扫码'
          return
        }
        if (code === 802) {
          qrHint.value = msg || '请在手机上确认登录'
          return
        }
        if (code === 803) {
          const ck = pickCookie(st)
          qrHint.value = '登录成功，正在跳转…'
          stopPoll()
          await applyCookieAndGo(ck)
        }
      } catch (e) {
        qrError.value = true
        qrHint.value = e?.message || '轮询失败'
      }
    }, 2500)
  } catch (e) {
    qrError.value = true
    qrHint.value = e?.message || '获取二维码失败'
  }
}

function onTab(id) {
  tab.value = id
}

watch(tab, (v) => {
  if (v === 'qr') refreshQr()
  else stopPoll()
})

onMounted(() => {
  if (tab.value === 'qr') refreshQr()
})

onUnmounted(() => {
  stopPoll()
  if (capCountTimer) clearInterval(capCountTimer)
  if (regCountTimer) clearInterval(regCountTimer)
})

function startCountdown(refSec, total = 60) {
  refSec.value = total
  return setInterval(() => {
    refSec.value -= 1
    if (refSec.value < 0) refSec.value = 0
  }, 1000)
}

async function sendCapSms() {
  capMsg.value = ''
  if (!/^1\d{10}$/.test(capPhone.value)) {
    capMsg.value = '请输入 11 位中国大陆手机号'
    return
  }
  try {
    await captchaSent(capPhone.value)
    if (capCountTimer) clearInterval(capCountTimer)
    capCountTimer = startCountdown(capSentSec)
  } catch (e) {
    capMsg.value = e?.message || '发送失败'
  }
}

async function submitCaptchaLogin() {
  capMsg.value = ''
  capBusy.value = true
  try {
    if (!/^1\d{10}$/.test(capPhone.value)) throw new Error('手机号格式不正确')
    if (!capCode.value) throw new Error('请输入验证码')
    const res = await loginCellphone({ phone: capPhone.value, captcha: capCode.value })
    const ck = pickCookie(res)
    if (ck) await applyCookieAndGo(ck)
    else throw new Error(pickMsg(res) || '登录失败：未返回 cookie')
  } catch (e) {
    capMsg.value = e?.message || '登录失败'
  } finally {
    capBusy.value = false
  }
}

async function submitPhone() {
  phoneMsg.value = ''
  phoneBusy.value = true
  try {
    if (!/^1\d{10}$/.test(phone.value)) throw new Error('手机号格式不正确')
    if (!phonePassword.value) throw new Error('请输入密码')
    const res = await loginCellphone({ phone: phone.value, password: phonePassword.value })
    const ck = pickCookie(res)
    if (ck) await applyCookieAndGo(ck)
    else throw new Error(pickMsg(res) || '登录失败：未返回 cookie')
  } catch (e) {
    phoneMsg.value = e?.message || '登录失败'
  } finally {
    phoneBusy.value = false
  }
}

async function sendRegSms() {
  regMsg.value = ''
  regOk.value = false
  if (!/^1\d{10}$/.test(regPhone.value)) {
    regMsg.value = '请输入 11 位中国大陆手机号'
    return
  }
  try {
    await captchaSent(regPhone.value)
    if (regCountTimer) clearInterval(regCountTimer)
    regCountTimer = startCountdown(regSentSec)
    regMsg.value = '验证码已发送'
    regOk.value = true
  } catch (e) {
    regMsg.value = e?.message || '发送失败'
    regOk.value = false
  }
}

async function verifyRegCaptcha() {
  regMsg.value = ''
  regOk.value = false
  try {
    if (!/^1\d{10}$/.test(regPhone.value)) throw new Error('手机号格式不正确')
    if (!regCaptcha.value) throw new Error('请输入验证码')
    await captchaVerify(regPhone.value, regCaptcha.value)
    regMsg.value = '验证码校验通过'
    regOk.value = true
  } catch (e) {
    regMsg.value = e?.message || '校验失败'
    regOk.value = false
  }
}

async function submitRegister() {
  regMsg.value = ''
  regOk.value = false
  regBusy.value = true
  try {
    if (!/^1\d{10}$/.test(regPhone.value)) throw new Error('手机号格式不正确')
    if (!regCaptcha.value) throw new Error('请输入短信验证码')
    if (!regNickname.value) throw new Error('请输入昵称')
    if (!regPassword.value) throw new Error('请输入密码')
    const res = await registerCellphone({
      phone: regPhone.value,
      captcha: regCaptcha.value,
      password: regPassword.value,
      nickname: regNickname.value
    })
    const ck = pickCookie(res)
    if (ck) {
      regMsg.value = '注册成功，正在登录…'
      regOk.value = true
      await applyCookieAndGo(ck)
    } else {
      regMsg.value = pickMsg(res) || '注册完成，请使用密码或验证码登录'
      regOk.value = true
    }
  } catch (e) {
    regMsg.value = e?.message || '注册失败'
    regOk.value = false
  } finally {
    regBusy.value = false
  }
}
</script>

<style scoped>
.auth {
  max-width: 420px;
  margin: 0 auto;
  padding: 24px 20px 48px;
}

.auth__title {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 30px;
}

/* .auth__hint {
  margin: 0 0 20px;
  font-size: 13px;
  color: #666;
  line-height: 1.6;
} */

.auth__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.auth__tab {
  padding: 8px 14px;
  border: 1px solid var(--wyy-border, #e0e0e0);
  border-radius: 20px;
  background: #fafafa;
  cursor: pointer;
  font-size: 13px;
}

.auth__tab--active {
  border-color: var(--wyy-red, #c62828);
  background: #fff5f5;
  color: var(--wyy-red, #c62828);
  font-weight: 500;
}

.auth__panel {
  background: #fff;
  border: 1px solid var(--wyy-border, #eee);
  border-radius: 12px;
  padding: 20px;
}

.auth__qr-wrap {
  display: flex;
  justify-content: center;
  margin: 12px 0;
}

.auth__qr {
  width: 200px;
  height: 200px;
  object-fit: contain;
}

.auth__field {
  display: block;
  margin-bottom: 14px;
}

.auth__field--row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.auth__grow {
  flex: 1;
  min-width: 0;
}

.auth__label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 6px;
}

.auth__input {
  width: 100%;
  box-sizing: border-box;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--wyy-border, #ddd);
  border-radius: 8px;
  font-size: 14px;
}

.auth__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 0 18px;
  margin-top: 8px;
  border: none;
  border-radius: 8px;
  background: var(--wyy-red, #c62828);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.auth__btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.auth__btn--ghost {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
  margin-top: 0;
  flex-shrink: 0;
  white-space: nowrap;
}

.auth__msg {
  margin: 0 0 10px;
  font-size: 13px;
  color: #2e7d32;
}

.auth__msg--err {
  color: #c62828;
}

.auth__tip {
  margin: 12px 0 0;
  font-size: 12px;
  color: #888;
  line-height: 1.5;
}
</style>
