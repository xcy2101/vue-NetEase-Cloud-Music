import request from './request'

function ts() {
  return Date.now()
}

/** 二维码 key（需带时间戳防缓存） */
export function fetchLoginQrKey() {
  return request.get('/login/qr/key', { params: { timestamp: ts() } })
}

/** 生成二维码（qrimg=true 返回 base64 图） */
export function fetchLoginQrCreate(key) {
  return request.get('/login/qr/create', {
    params: { key, qrimg: true, timestamp: ts() }
  })
}

/** 轮询扫码状态：800 过期 801 待扫 802 待确认 803 成功（含 cookie） */
export function fetchLoginQrCheck(key) {
  return request.get('/login/qr/check', { params: { key, timestamp: ts() } })
}

/** 发送短信验证码 */
export function captchaSent(phone, ctcode = 86) {
  return request.get('/captcha/sent', { params: { phone, ctcode, timestamp: ts() } })
}

/** 校验短信验证码 */
export function captchaVerify(phone, captcha, ctcode = 86) {
  return request.get('/captcha/verify', { params: { phone, captcha, ctcode, timestamp: ts() } })
}

/** 手机号注册（需先 captcha/sent） */
export function registerCellphone({ phone, captcha, password, nickname, countrycode = '86' }) {
  return request.get('/register/cellphone', {
    params: { phone, captcha, password, nickname, countrycode, timestamp: ts() }
  })
}

/** 手机号登录（密码或验证码二选一，与接口文档一致） */
export function loginCellphone({ phone, password, captcha, countrycode = '86' }) {
  const params = { phone, countrycode, timestamp: ts() }
  if (captcha) params.captcha = captcha
  else params.password = password
  return request.get('/login/cellphone', { params })
}

/** 当前登录用户信息 */
export function fetchUserAccount() {
  return request.get('/user/account', { params: { timestamp: ts() } })
}

/** 刷新登录态（部分环境返回新 cookie） */
export function fetchLoginRefresh() {
  return request.get('/login/refresh', { params: { timestamp: ts() } })
}
