'use client'

import { useEffect, useRef, useState } from 'react'

interface FloralShowcaseSceneProps {
  progressRef: React.RefObject<number>
}

interface ShowcaseItem {
  id: string
  tag: string
  title: string
  subtitle: string
  image: string
  badge: string
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'bouquet',
    tag: 'دسته‌گل ژورنالی',
    title: 'دسته‌گل پیوند بلانش',
    subtitle: 'رزهای مخملی سرخ و اکالیپتوس در کاور کرافت فرانسوی',
    image: '/hero/showcase-bouquet.webp',
    badge: 'انتخاب محبوب',
  },
  {
    id: 'box',
    tag: 'باکس گل مخملی',
    title: 'باکس استوانه‌ای نایت‌ولوت',
    subtitle: 'چیدمان گنبدی متراکم رزهای ممتاز در جعبه مخمل با طلاکوب',
    image: '/hero/showcase-box.webp',
    badge: 'مدرن و لوکس',
  },
  {
    id: 'basket',
    tag: 'سبد گل آرتیزان',
    title: 'سبد حصیری بهاره پیونی',
    subtitle: 'بافت دست‌ساز با گل‌های فصلی معطر و شاخه‌های رونده',
    image: '/hero/showcase-basket.webp',
    badge: 'هنری و باوقار',
  },
]

function lerp(start: number, end: number, t: number) {
  return start + (end - start) * Math.max(0, Math.min(1, t))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function easeInOutSine(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  return -(Math.cos(Math.PI * clamped) - 1) / 2
}

function easeInQuad(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  return clamped * clamped
}

/**
 * Maps scroll progress cleanly to carousel camera index [0..2]
 * with natural focus plateaus so each arrangement locks crisply in center
 * before gliding to the next, both scrolling down and up.
 */
function computeCarouselCamera(progress: number): number {
  if (progress <= 0.065) return 0
  if (progress < 0.155) {
    return easeInOutSine((progress - 0.065) / 0.09)
  }
  if (progress <= 0.185) return 1
  if (progress < 0.275) {
    return 1 + easeInOutSine((progress - 0.185) / 0.09)
  }
  return 2
}

export default function FloralShowcaseScene({ progressRef }: FloralShowcaseSceneProps) {
  const [isTouchDevice, setIsTouchDevice] = useState(false)

  // Direct DOM refs — zero React re-renders during scroll!
  const rootRef = useRef<HTMLDivElement | null>(null)
  const promptRef = useRef<HTMLDivElement | null>(null)
  const dotsWrapRef = useRef<HTMLDivElement | null>(null)
  const dotRefs = useRef<(HTMLDivElement | null)[]>([])
  const stageRef = useRef<HTMLDivElement | null>(null)
  const tiltRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const glowRefs = useRef<(HTMLDivElement | null)[]>([])
  const imgRefs = useRef<(HTMLImageElement | null)[]>([])
  const plaqueRefs = useRef<(HTMLDivElement | null)[]>([])

  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const windowWidthRef = useRef(1200)

  useEffect(() => {
    const isTouch =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768)
    setIsTouchDevice(isTouch)
    windowWidthRef.current = window.innerWidth || 1200

    const handleResize = () => {
      windowWidthRef.current = window.innerWidth || 1200
    }
    window.addEventListener('resize', handleResize, { passive: true })

    const handleMouseMove = (e: MouseEvent) => {
      if (isTouch) return
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1
      mouseRef.current.targetY = (e.clientY / window.innerHeight) * 2 - 1
    }
    if (!isTouch) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true })
    }

    let lastRenderedProgress = -1
    let lastActiveIdx = -1
    let rafId: number

    const updateScene = () => {
      const progress = progressRef.current
      const m = mouseRef.current
      const mouseMoving = !isTouch && (Math.abs(m.targetX - m.x) > 0.001 || Math.abs(m.targetY - m.y) > 0.001)

      if (mouseMoving) {
        m.x += (m.targetX - m.x) * 0.08
        m.y += (m.targetY - m.y) * 0.08
        if (tiltRef.current) {
          const tx = m.y * -3
          const ty = m.x * 4
          tiltRef.current.style.transform = `translate3d(${(ty * 2.2).toFixed(2)}px, ${(tx * -2.2).toFixed(2)}px, 0)`
        }
      }

      if (Math.abs(progress - lastRenderedProgress) > 0.0001) {
        lastRenderedProgress = progress
        const root = rootRef.current

        if (root) {
          if (progress > 0.38) {
            root.style.display = 'none'
          } else {
            root.style.display = 'block'

            const liftT = progress > 0.29 ? smoothstep(0.29, 0.365, progress) : 0
            const exitLiftY = -liftT * 115
            root.style.transform = `translate3d(0, ${exitLiftY.toFixed(2)}vh, 0)`
            root.style.opacity = Math.max(0, 1 - liftT * 1.45).toFixed(3)

            // 1. Prompt
            if (promptRef.current) {
              const promptT = Math.min(progress / 0.048, 1)
              const promptOpacity = Math.max(0, 1 - promptT)
              if (promptOpacity <= 0.01) {
                promptRef.current.style.display = 'none'
              } else {
                promptRef.current.style.display = 'flex'
                const promptTranslateY = -easeInQuad(promptT) * 36
                const promptScale = 1 - promptT * 0.07
                promptRef.current.style.opacity = promptOpacity.toFixed(3)
                promptRef.current.style.transform = `translate3d(0, ${promptTranslateY.toFixed(1)}px, 0) scale(${promptScale.toFixed(4)})`
              }
            }

            // 2. Stage entrance & Pagination dots
            const introEase = smoothstep(0.005, 0.06, progress)
            if (dotsWrapRef.current) {
              dotsWrapRef.current.style.opacity = introEase.toFixed(3)
            }

            const carouselCamera = computeCarouselCamera(progress)
            const activeIndex = Math.min(
              Math.max(Math.round(carouselCamera), 0),
              SHOWCASE_ITEMS.length - 1,
            )

            if (activeIndex !== lastActiveIdx) {
              lastActiveIdx = activeIndex
              dotRefs.current.forEach((dot, idx) => {
                if (!dot) return
                if (idx === activeIndex) {
                  dot.style.width = '28px'
                  dot.style.backgroundColor = '#fcd34d'
                  dot.style.boxShadow = '0 0 12px rgba(252,211,77,0.85)'
                } else {
                  dot.style.width = '8px'
                  dot.style.backgroundColor = 'rgba(255,255,255,0.3)'
                  dot.style.boxShadow = 'none'
                }
              })
            }

            if (stageRef.current) {
              const showcaseScale = lerp(0.76, 1.0, introEase)
              const showcaseOpacity = lerp(0.42, 1.0, introEase)
              const showcaseTranslateY = lerp(42, 0, introEase)
              stageRef.current.style.transform = `translate3d(0, ${showcaseTranslateY.toFixed(1)}px, 0) scale(${showcaseScale.toFixed(4)})`
              stageRef.current.style.opacity = showcaseOpacity.toFixed(3)
            }

            // 3. Individual Showcase Cards (Pure GPU 2D transforms + light blur)
            const showcaseBlur = lerp(9, 0, introEase)
            const isMobile = windowWidthRef.current < 768
            const itemSpacing = isMobile ? 290 : 420

            for (let index = 0; index < SHOWCASE_ITEMS.length; index++) {
              const card = cardRefs.current[index]
              if (!card) continue

              const distance = index - carouselCamera
              const absDistance = Math.abs(distance)
              const focusEase = 1 - smoothstep(0, 0.85, absDistance)

              const translateX = distance * itemSpacing
              const itemScale = lerp(0.74, 1.05, focusEase)
              const itemBlur = absDistance <= 0.05 ? 0 : smoothstep(0.05, 1.0, absDistance) * 7.5
              const totalBlur = showcaseBlur + itemBlur

              const itemBrightness = lerp(0.45, 1.0, focusEase)
              const itemOpacity = lerp(0.3, 1.0, focusEase)
              const zIndex = Math.round(30 - absDistance * 10)

              card.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, 0) scale(${itemScale.toFixed(4)})`
              card.style.opacity = itemOpacity.toFixed(3)
              card.style.zIndex = String(zIndex)
              card.style.filter = totalBlur > 0.15
                ? `blur(${totalBlur.toFixed(1)}px) brightness(${itemBrightness.toFixed(2)})`
                : itemBrightness < 0.99
                  ? `brightness(${itemBrightness.toFixed(2)})`
                  : 'none'

              const glow = glowRefs.current[index]
              if (glow) {
                glow.style.opacity = focusEase.toFixed(3)
              }

              const img = imgRefs.current[index]
              if (img) {
                const imgScale = lerp(0.95, 1.04, focusEase)
                img.style.transform = `scale(${imgScale.toFixed(4)})`
              }

              const plaque = plaqueRefs.current[index]
              if (plaque) {
                plaque.style.borderColor = `rgba(255, 255, 255, ${lerp(0.1, 0.25, focusEase).toFixed(2)})`
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(updateScene)
    }

    rafId = requestAnimationFrame(updateScene)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (!isTouch) {
        window.removeEventListener('mousemove', handleMouseMove)
      }
      cancelAnimationFrame(rafId)
    }
  }, [progressRef])

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="absolute inset-0 z-20 pointer-events-none select-none overflow-hidden"
      style={{
        willChange: 'transform, opacity',
      }}
    >
      {/* 1. INITIAL CENTERED PROMPT */}
      <div
        ref={promptRef}
        className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-50 pointer-events-auto"
        style={{
          willChange: 'transform, opacity',
        }}
      >
        <div className="max-w-lg px-8 py-6 rounded-3xl bg-black/80 backdrop-blur-md border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col items-center">
          {isTouchDevice ? (
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-amber-300 animate-bounce mb-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                <path d="M12 4v16m0 0l-5-5m5 5l5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          ) : (
            <div className="w-6 h-9 rounded-full border-2 border-amber-300/90 flex items-start justify-center p-1 mb-3">
              <div className="w-1.5 h-2.5 rounded-full bg-amber-300 animate-[bounce_1.4s_infinite]" />
            </div>
          )}

          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
            {isTouchDevice ? 'به سمت پایین بکشید تا ویترین ورق بخورد' : 'برای مرور ویترین گل‌ها، اسکرول کنید'}
          </h2>

          <p className="mt-2 text-white/75 text-xs sm:text-sm font-light tracking-wide">
            هنر و رایحهٔ منتخب‌ترین گلفروشی‌های اطراف شما
          </p>
        </div>
      </div>

      {/* 2. SLENDER PAGINATION INDICATOR */}
      <div
        ref={dotsWrapRef}
        className="absolute top-20 sm:top-24 inset-x-0 flex items-center justify-center pointer-events-none z-30"
        style={{ opacity: 0 }}
      >
        <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-black/60 border border-white/15">
          {SHOWCASE_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                dotRefs.current[idx] = el
              }}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: idx === 0 ? '28px' : '8px',
                backgroundColor: idx === 0 ? '#fcd34d' : 'rgba(255,255,255,0.3)',
              }}
            />
          ))}
        </div>
      </div>

      {/* 3. SHOWCASE CAROUSEL */}
      <div
        ref={stageRef}
        className="relative w-full h-full flex items-center justify-center"
        style={{
          willChange: 'transform, opacity',
        }}
      >
        <div
          ref={tiltRef}
          className="relative w-full h-full flex items-center justify-center"
        >
          {SHOWCASE_ITEMS.map((item, index) => (
            <div
              key={item.id}
              ref={(el) => {
                cardRefs.current[index] = el
              }}
              className="absolute flex flex-col items-center justify-center"
              style={{
                willChange: 'transform, opacity',
              }}
            >
              <div className="relative w-[290px] sm:w-[350px] md:w-[400px] flex flex-col items-center">
                {/* Ambient Radiant Glow */}
                <div
                  ref={(el) => {
                    glowRefs.current[index] = el
                  }}
                  className="absolute -top-12 w-72 h-72 rounded-full pointer-events-none -z-10"
                  style={{
                    opacity: index === 0 ? 1 : 0,
                    background: 'radial-gradient(circle, rgba(251,191,36,0.2) 0%, rgba(244,114,182,0.1) 45%, transparent 72%)',
                  }}
                />

                {/* Flower Product Image Container (No expensive alpha drop-shadow!) */}
                <div className="relative w-64 h-80 sm:w-72 sm:h-96 md:w-80 md:h-[400px] flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      imgRefs.current[index] = el
                    }}
                    alt={item.title}
                    className="max-w-full max-h-full object-contain"
                    decoding="async"
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    loading="eager"
                    src={item.image}
                    style={{
                      willChange: 'transform',
                    }}
                  />

                  {/* Lightweight Ground Shadow */}
                  <div
                    className="absolute -bottom-5 inset-x-10 h-8 pointer-events-none"
                    style={{
                      background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.7) 0%, transparent 70%)',
                    }}
                  />
                </div>

                {/* Dark Glass Pedestal Plaque (No heavy per-frame backdrop-blur!) */}
                <div
                  ref={(el) => {
                    plaqueRefs.current[index] = el
                  }}
                  className="mt-4 w-full px-5 py-3.5 rounded-2xl text-center bg-gradient-to-b from-zinc-900/90 to-black/95 border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.75)]"
                  dir="rtl"
                >
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 mb-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="text-[10px] sm:text-xs font-light text-amber-200 tracking-wider">
                      {item.tag} • {item.badge}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl md:text-2xl font-black text-white tracking-tight">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-white/75 text-xs sm:text-sm font-light leading-relaxed line-clamp-1">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
