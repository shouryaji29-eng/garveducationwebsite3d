import { useEffect, useRef, useSyncExternalStore } from 'react'
import { motion, useSpring, useReducedMotion } from 'framer-motion'
import { SkipForward } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// In the static page, keep styles in CSS. Motion writes individual CSS properties after hydration.
const subscribe = () => () => {}
const inBrowser = () => true
const prerender = () => false
function useHydrated() {
  return useSyncExternalStore(subscribe, inBrowser, prerender)
}

export function Tilt({ children, className }) {
  const reduced = useReducedMotion()
  const options = { stiffness: 190, damping: 22 }
  const rotateX = useSpring(0, options)
  const rotateY = useSpring(0, options)
  function move(e) {
    if (reduced || e.pointerType !== 'mouse') return
    const b = e.currentTarget.getBoundingClientRect()
    rotateX.set((0.5 - (e.clientY - b.top) / b.height) * 7.5)
    rotateY.set(((e.clientX - b.left) / b.width - 0.5) * 9)
  }
  return (
    <motion.article
      className={className}
      style={useHydrated() ? { rotateX, rotateY, transformPerspective: 950 } : undefined}
      onPointerMove={move}
      onPointerLeave={() => {
        rotateX.set(0)
        rotateY.set(0)
      }}
    >
      {children}
    </motion.article>
  )
}

export function Magnet({ children, className, ...props }) {
  const reduced = useReducedMotion()
  const x = useSpring(0, { stiffness: 390, damping: 22 }),
    y = useSpring(0, { stiffness: 390, damping: 22 })
  return (
    <motion.a
      {...props}
      className={className}
      style={useHydrated() ? { x, y } : undefined}
      whileTap={reduced ? undefined : { scale: 0.96 }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.x - r.width / 2) * 0.075)
        y.set((e.clientY - r.y - r.height / 2) * 0.14)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.a>
  )
}

function hasGPU() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    if (!context) return false
    const info = context.getExtension('WEBGL_debug_renderer_info')
    const gpu = info ? context.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|software|softpipe/i.test(gpu)
  } catch {
    return false
  }
}

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger)

export function Counter({ value }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current,
      counter = { n: 0 }
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        gsap.to(counter, {
          n: value,
          duration: 1.15,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = Math.floor(counter.n)
          },
        })
      })
      function begin() {
        observer.observe(el)
      }
      if (document.documentElement.classList.contains('booting'))
        window.addEventListener('bootComplete', begin)
      else begin()
      return () => {
        window.removeEventListener('bootComplete', begin)
        observer.disconnect()
        gsap.killTweensOf(counter)
        el.textContent = value
      }
    })
    return () => media.revert()
  }, [value])
  return <span ref={ref}>{value}</span>
}

function pageMotion(stage, state, hardware) {
  const hero = document.querySelector('.hero')
  const scroll = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 }
  gsap.to(state, { progress: 1, ease: 'none', scrollTrigger: scroll })
  gsap.to('.model-shift', { yPercent: 19, xPercent: 4, scale: 1.07, ease: 'none', scrollTrigger: scroll })
  if (!hardware)
    gsap.to('.poster', {
      rotationY: -21,
      rotationX: 15,
      rotationZ: -5,
      transformPerspective: 1150,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: scroll,
    })
  gsap.to('.aura', { yPercent: 31, xPercent: -12, ease: 'none', scrollTrigger: scroll })
  gsap.fromTo(
    '.ambient',
    { yPercent: 20, xPercent: 14, rotation: -8, scale: 1.06 },
    {
      yPercent: -18,
      xPercent: -39,
      rotation: 9,
      scale: 1.5,
      ease: 'none',
      scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: 1 },
    },
  )
  gsap.utils.toArray('h2').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 34, x: 14 },
      {
        y: -19,
        x: -7,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 },
      },
    )
  })
  gsap.utils.toArray('.pillar, .review, .highlights, #instagram .container, .contact-grid').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 45, opacity: 0.38 },
      {
        y: 0,
        opacity: 1,
        ease: 'power1.out',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 63%', scrub: 1 },
      },
    )
  })
  const light = document.querySelector('.spotlight')
  const glide = (el, prop) => gsap.quickTo(el, prop, { duration: 0.75, ease: 'power3.out' })
  const moveX = glide(light, 'x'),
    moveY = glide(light, 'y')
  const rotateX = glide(stage, 'rotationX'),
    rotateY = glide(stage, 'rotationY')
  function follow(e) {
    if (e.pointerType !== 'mouse') return
    state.x = (e.clientX / innerWidth) * 2 - 1
    state.y = (e.clientY / innerHeight) * 2 - 1
    moveX(e.clientX)
    moveY(e.clientY)
    light.style.opacity = 1
    if (!hardware) {
      rotateX(-state.y * 5)
      rotateY(state.x * 8)
    }
  }
  function reset() {
    state.x = state.y = 0
    if (!hardware) {
      rotateX(0)
      rotateY(0)
    }
    light.style.opacity = 0
  }
  window.addEventListener('pointermove', follow)
  document.addEventListener('pointerleave', reset)
  return () => {
    window.removeEventListener('pointermove', follow)
    document.removeEventListener('pointerleave', reset)
    reset()
  }
}

export function Computer() {
  const host = useRef(null),
    video = useRef(null),
    skip = useRef(null)
  useEffect(() => {
    const html = document.documentElement,
      stage = host.current,
      player = video.current
    const media = gsap.matchMedia()
    clearTimeout(window.bootTimer)
    media.add(
      { animate: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' },
      (context) => {
        let disposed = false,
          dispose,
          timeout,
          frame
        const state = {
          intro: html.classList.contains('booting'),
          progress: 0,
          x: 0,
          y: 0,
          sleep: false,
          finish() {
            clearTimeout(timeout)
            cancelAnimationFrame(frame)
            if (!state.intro) return
            state.intro = false
            html.classList.remove('booting', 'fading')
            player.pause()
            window.dispatchEvent(new Event('bootComplete'))
          },
          fade() {
            if (state.intro) html.classList.add('fading')
          },
        }
        if (context.conditions.reduced) {
          state.finish()
          return
        }
        function key(e) {
          if (['Escape', 'Tab'].includes(e.key)) state.finish()
        }
        skip.current = state.finish
        window.addEventListener('keydown', key)
        const hardware = hasGPU()
        const release = pageMotion(stage, state, hardware)
        const observer = new IntersectionObserver(
          ([entry]) => {
            state.sleep = !entry.isIntersecting
            if (!state.sleep) state.wake?.()
          },
          { rootMargin: '100px' },
        )
        observer.observe(stage)
        if (state.intro) timeout = setTimeout(state.finish, 4600)
        function fallback() {
          if (!state.intro || disposed) return
          player.src = '/boot.mp4'
          player.onended = state.finish
          player.onerror = state.finish
          function step() {
            if (!state.intro) return
            if (player.currentTime >= 2.71) {
              state.fade()
              return
            }
            frame = requestAnimationFrame(step)
          }
          player.play().then(step).catch(state.finish)
        }
        if (hardware)
          import('./scene')
            .then(async ({ startScene }) => {
              if (disposed) return
              dispose = await startScene(stage, state)
              if (disposed) dispose()
            })
            .catch(fallback)
        else fallback()
        return () => {
          disposed = true
          state.finish()
          observer.disconnect()
          dispose?.()
          release()
          window.removeEventListener('keydown', key)
        }
      },
    )
    return () => media.revert()
  }, [])
  return (
    <>
      <div className="boot-bg">
        <video ref={video} muted playsInline aria-hidden="true" />
      </div>
      <button className="skip" onClick={() => skip.current?.()}>
        Skip <SkipForward size={14} />
      </button>
      <div aria-hidden="true" className="aura" />
      <div className="model-shift" aria-hidden="true">
        <div ref={host} className="computer">
          <img
            className="poster"
            width="1650"
            height="1100"
            fetchPriority="high"
            src="/desktop.webp"
            alt=""
          />
        </div>
      </div>
    </>
  )
}

export function useCourseMotion(filter) {
  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.entry').forEach((item) => {
        gsap.fromTo(
          item,
          { y: 46, rotationX: -8, transformPerspective: 1000, opacity: 0.55 },
          {
            y: 0,
            rotationX: 0,
            opacity: 1,
            ease: 'power1.out',
            scrollTrigger: { trigger: item, start: 'top bottom', end: 'top 68%', scrub: 1 },
          },
        )
      })
    })
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cancelAnimationFrame(frame)
      media.revert()
    }
  }, [filter])
}
