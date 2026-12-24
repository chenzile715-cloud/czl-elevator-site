import { nextTick } from 'vue'
import { APPS, VIDEO_URL } from './cordex-data'

// Preserve the reference timeline, seeking curve and gesture thresholds.
export function createCordexMotion(root, state) {
  const video = root.querySelector('#heroVideo')
  const heroLayer = root.querySelector('#heroLayer')
  const appsLayer = root.querySelector('#appsLayer')
  const track = root.querySelector('#track')
  const menu = root.querySelector('#menu')
  const opts = [...menu.querySelectorAll('.opt')]
  const MOBILE_BP = 900
  const STEPS = APPS.length - 1
  const HERO_VH = 4.4
  const FADE_VH = 1.0
  const STEP_VH = 1.0
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
  const range = (value, a, b) => clamp((value - a) / (b - a), 0, 1)
  const listeners = []
  const timers = new Set()
  const previousVh = document.documentElement.style.getPropertyValue('--vh')
  const controller = 'AbortController' in window ? new AbortController() : null
  let vh = innerHeight
  let lastW = innerWidth
  let heroLen = 0
  let fadeLen = 0
  let appsLen = 0
  let appsStart = 0
  let heroTarget = 0
  let seekAt = 0
  let dur = 6
  let ready = false
  let raf = 0
  let index = -1
  let wheelLock = false
  let started = false
  let attached = false
  let destroyed = false
  let objectUrl = null
  let lastFade = -1
  let lastOnApps = null
  let touchY = null
  let touchX = null

  function listen(target, event, handler, options) {
    target.addEventListener(event, handler, options)
    listeners.push(() => target.removeEventListener(event, handler, options))
  }
  function later(handler, delay) {
    const timer = setTimeout(() => {
      timers.delete(timer)
      if (!destroyed) handler()
    }, delay)
    timers.add(timer)
    return timer
  }
  function layout(force) {
    const h = Math.max(1, innerHeight)
    if (!force && innerWidth === lastW && Math.abs(h - vh) < 120) return
    vh = h
    lastW = innerWidth
    document.documentElement.style.setProperty('--vh', `${h}px`)
    heroLen = HERO_VH * vh
    fadeLen = FADE_VH * vh
    appsLen = STEP_VH * STEPS * vh
    appsStart = heroLen + fadeLen
    track.style.height = `${appsStart + appsLen + vh}px`
  }
  function start() {
    if (started || destroyed) return
    started = true
    ready = true
    state.setLoaded()
    heroTarget = clamp((scrollY || 0) / heroLen, 0, 1)
    seekAt = heroTarget * dur
    paintUI()
  }
  function attach(src) {
    if (attached || destroyed) return
    attached = true
    listen(video, 'loadedmetadata', () => {
      dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 6
      video.pause()
      heroTarget = clamp((scrollY || 0) / heroLen, 0, 1)
      seekAt = heroTarget * dur
      try { video.currentTime = seekAt } catch { /* Metadata may be changing. */ }
    })
    listen(video, 'loadeddata', start)
    listen(video, 'canplaythrough', start)
    listen(video, 'error', start)
    video.src = src
    video.load()
    later(start, 12000)
  }
  async function preload() {
    const bail = later(() => {
      if (attached) return
      controller?.abort()
      state.setProgress(1)
      attach(VIDEO_URL)
    }, 15000)
    try {
      const response = await fetch(VIDEO_URL, controller ? { signal: controller.signal } : undefined)
      if (!response.ok || !response.body) throw new Error('no stream')
      const total = +response.headers.get('content-length') || 0
      let received = 0
      const chunks = []
      const reader = response.body.getReader()
      while (!destroyed) {
        const chunk = await reader.read()
        if (chunk.done) break
        chunks.push(chunk.value)
        received += chunk.value.length
        state.setProgress(total ? received / total : Math.min(received / 6.5e6, 0.95))
      }
      clearTimeout(bail)
      timers.delete(bail)
      if (destroyed || attached) return
      objectUrl = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }))
      state.setProgress(1)
      attach(objectUrl)
    } catch {
      clearTimeout(bail)
      timers.delete(bail)
      if (destroyed) return
      state.setProgress(1)
      attach(VIDEO_URL)
    }
  }
  function unlock() {
    const play = video.play()
    if (play?.then) play.then(() => video.pause()).catch(() => {})
    else video.pause()
  }
  function setIndex(i, fromScroll) {
    if (!Number.isFinite(i) || destroyed) return
    const next = clamp(i, 0, STEPS)
    if (next !== index) {
      index = next
      state.setIndex(index)
      if (innerWidth <= MOBILE_BP) {
        nextTick(() => {
          if (destroyed) return
          const active = opts[index]
          if (!active) return
          const m = menu.getBoundingClientRect()
          const a = active.getBoundingClientRect()
          menu.scrollBy({ left: a.left + a.width / 2 - (m.left + m.width / 2), behavior: 'smooth' })
        })
      }
    }
    if (!fromScroll) scrollTo({ top: appsStart + (index / STEPS) * appsLen, behavior: 'smooth' })
  }
  function paintUI() {
    const y = scrollY || pageYOffset
    const fadeP = range(y, heroLen, appsStart)
    if (fadeP !== lastFade) {
      lastFade = fadeP
      heroLayer.style.opacity = 1 - fadeP
      appsLayer.style.opacity = fadeP
      heroLayer.style.visibility = fadeP === 1 ? 'hidden' : 'visible'
      appsLayer.style.visibility = fadeP === 0 ? 'hidden' : 'visible'
    }
    setIndex(Math.round(range(y, appsStart, appsStart + appsLen) * STEPS), true)
    const onApps = fadeP > 0.5
    if (onApps !== lastOnApps) {
      lastOnApps = onApps
      state.setMode(onApps)
    }
  }
  function frame() {
    if (destroyed) return
    if (ready && dur) {
      const gap = heroTarget * dur - seekAt
      if (Math.abs(gap) > 0.0008) {
        seekAt += gap * 0.115
        if (video.readyState >= 2 && !video.seeking) {
          try { video.currentTime = seekAt } catch { /* Wait for a decodable frame. */ }
        }
      }
    }
    paintUI()
    raf = requestAnimationFrame(frame)
  }
  function updateTarget() {
    heroTarget = clamp((scrollY || 0) / heroLen, 0, 1)
  }
  function inAppsZone() {
    const y = scrollY || pageYOffset
    return y >= appsStart - 1 && y <= appsStart + appsLen + 1
  }
  for (const event of ['touchstart', 'pointerdown', 'wheel', 'keydown']) {
    listen(window, event, unlock, { once: true, passive: true })
  }
  listen(window, 'scroll', updateTarget, { passive: true })
  listen(window, 'resize', () => { layout(false); updateTarget() })
  listen(window, 'orientationchange', () => { layout(true); updateTarget() })
  listen(window, 'wheel', (event) => {
    if (!inAppsZone() || wheelLock) return
    const down = event.deltaY > 0
    if ((down && index >= STEPS) || (!down && index <= 0)) return
    event.preventDefault()
    wheelLock = true
    setIndex(index + (down ? 1 : -1), false)
    later(() => { wheelLock = false }, 620)
  }, { passive: false })
  listen(window, 'touchstart', (event) => {
    touchY = event.touches[0].clientY
    touchX = event.touches[0].clientX
  }, { passive: true })
  listen(window, 'touchend', (event) => {
    if (touchY == null) return
    const dy = touchY - event.changedTouches[0].clientY
    const dx = Math.abs(touchX - event.changedTouches[0].clientX)
    touchY = null
    touchX = null
    if (Math.abs(dy) < 40 || dx > 60 || !inAppsZone()) return
    const down = dy > 0
    if ((down && index >= STEPS) || (!down && index <= 0)) return
    setIndex(index + (down ? 1 : -1), false)
  }, { passive: true })
  listen(document, 'visibilitychange', () => {
    cancelAnimationFrame(raf)
    if (!document.hidden) raf = requestAnimationFrame(frame)
  })

  video.pause()
  video.muted = true
  layout(true)
  paintUI()
  preload()
  raf = requestAnimationFrame(frame)

  return {
    select: (i) => setIndex(i, false),
    showFull: () => scrollTo({ top: 0, behavior: 'smooth' }),
    showOverview: () => scrollTo({ top: appsStart, behavior: 'smooth' }),
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      controller?.abort()
      timers.forEach(clearTimeout)
      listeners.forEach((remove) => remove())
      video.pause()
      video.removeAttribute('src')
      video.load()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
      if (previousVh) document.documentElement.style.setProperty('--vh', previousVh)
      else document.documentElement.style.removeProperty('--vh')
    },
  }
}
