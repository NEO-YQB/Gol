'use client'

import { useEffect, useRef, useState } from 'react'

interface FloralShowcaseSceneProps {
  progress: number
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

export default function FloralShowcaseScene({ progress }: FloralShowcaseSceneProps) {
  const [isTouchDevice, setIsTouchDevice] = useState(false)
  const [windowWidth, setWindowWidth] = useState(1200)
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const tiltRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const isTouch =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768)
    setIsTouchDevice(isTouch)
    setWindowWidth(window.innerWidth || 1200)

    const handleResize = () => setWindowWidth(window.innerWidth || 1200)
    window.addEventListener('resize', handleResize)

    if (isTouch) {
      return () => window.removeEventListener('resize', handleResize)
    }

    let rafId: number | null = null

    const stepTilt = () => {
      const m = mouseRef.current
      const dx = m.targetX - m.x
      const dy = m.targetY - m.y
      m.x += dx * 0.08
      m.y += dy * 0.08

      if (tiltRef.current) {
        const tiltX = m.y * -3.5
        const tiltY = m.x * 5
        tiltRef.current.style.transform = `rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg)`
      }

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        rafId = requestAnimationFrame(stepTilt)
      } else {
        rafId = null
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1
      mouseRef.current.targetY = (e.clientY / window.innerHeight) * 2 - 1
      if (rafId === null) {
        rafId = requestAnimationFrame(stepTilt)
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [])

  // Once beyond this sequence, unmount
  if (progress > 0.38) {
    return null
  }

  // =========================================================================
  // CHOREOGRAPHY PROGRESS TIMELINE:
  // Phase 1 (0.00 -> 0.055):
  //   - FOCUS is on the invitation text ("برای مرور ویترین گل‌ها، اسکرول کنید")
  //   - The showcase sits deeply in the background: scale 0.76, blur 14px, opacity 0.42
  // Phase 2 (0.005 -> 0.06):
  //   - Invitation text dissolves and glides upward
  //   - Showcase glides FORWARD from depth into razor-sharp focus before carousel moves
  // Phase 3 (0.065 -> 0.285):
  //   - Active 3D carousel traversal with smooth focus plateaus and progressive optical bokeh
  // Phase 4 (0.29 -> 0.36):
  //   - Smooth upward ascension of showcase as the narrative continues
  // =========================================================================

  // Entrance of showcase from depth into foreground (finishes cleanly at 0.06)
  const introEase = smoothstep(0.005, 0.06, progress)

  // Initial text prompt opacity & motion (full focus at start, dissolves smoothly on scroll)
  const promptT = Math.min(progress / 0.048, 1)
  const promptOpacity = Math.max(0, 1 - promptT)
  const promptTranslateY = -easeInQuad(promptT) * 36
  const promptScale = 1 - promptT * 0.07

  // Showcase depth entrance values
  const showcaseScale = lerp(0.76, 1.0, introEase)
  const showcaseBlur = lerp(14, 0, introEase)
  const showcaseOpacity = lerp(0.42, 1.0, introEase)
  const showcaseTranslateY = lerp(42, 0, introEase)

  // Carousel Virtual Camera Position (0.0 -> 2.0) with natural focus dwell
  const carouselCamera = computeCarouselCamera(progress)

  // Exit ascension
  const liftT = progress > 0.29 ? smoothstep(0.29, 0.365, progress) : 0
  const exitLiftY = -liftT * 115

  const isMobile = windowWidth < 768
  const itemSpacing = isMobile ? 300 : 440

  const activeIndex = Math.min(
    Math.max(Math.round(carouselCamera), 0),
    SHOWCASE_ITEMS.length - 1,
  )

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-20 pointer-events-none select-none overflow-hidden"
      style={{
        transform: `translate3d(0, ${exitLiftY}vh, 0)`,
        opacity: Math.max(0, 1 - liftT * 1.45),
        willChange: 'transform, opacity',
      }}
    >
      {/* =========================================================================
          1. INITIAL CENTERED PROMPT (Full focus at start, high contrast card)
          ========================================================================= */}
      {promptOpacity > 0.01 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-50 pointer-events-auto"
          style={{
            opacity: promptOpacity,
            transform: `translate3d(0, ${promptTranslateY}px, 0) scale(${promptScale})`,
            willChange: 'transform, opacity',
          }}
        >
          <div className="max-w-lg px-8 py-6 rounded-3xl bg-black/65 backdrop-blur-2xl border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.9)] flex flex-col items-center">
            {isTouchDevice ? (
              // Mobile Hand Swipe Down Indicator
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-amber-300 animate-bounce mb-3 shadow-[0_0_20px_rgba(252,211,77,0.4)]">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                  <path d="M12 4v16m0 0l-5-5m5 5l5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            ) : (
              // Desktop Mouse Scroll Wheel Indicator
              <div className="w-6 h-9 rounded-full border-2 border-amber-300/90 flex items-start justify-center p-1 mb-3 shadow-[0_0_16px_rgba(252,211,77,0.3)]">
                <div className="w-1.5 h-2.5 rounded-full bg-amber-300 animate-[bounce_1.4s_infinite]" />
              </div>
            )}

            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] tracking-tight">
              {isTouchDevice ? 'به سمت پایین بکشید تا ویترین ورق بخورد' : 'برای مرور ویترین گل‌ها، اسکرول کنید'}
            </h2>

            <p className="mt-2 text-white/75 text-xs sm:text-sm font-light tracking-wide">
              هنر و رایحهٔ منتخب‌ترین گلفروشی‌های اطراف شما
            </p>
          </div>
        </div>
      )}

      {/* =========================================================================
          2. SLENDER GLASS PAGINATION INDICATOR (Visible once showcase enters)
          ========================================================================= */}
      <div
        className="absolute top-20 sm:top-24 inset-x-0 flex items-center justify-center pointer-events-none z-30"
        style={{
          opacity: introEase,
        }}
      >
        <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
          {SHOWCASE_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'w-7 bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.9)]'
                  : 'w-2 bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* =========================================================================
          3. 3D SHOWCASE CAROUSEL (No CSS transitions fighting rAF; per-item blur)
          ========================================================================= */}
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{
          transform: `translate3d(0, ${showcaseTranslateY}px, 0) scale(${showcaseScale})`,
          opacity: showcaseOpacity,
          perspective: '1400px',
          willChange: 'transform, opacity',
        }}
      >
        <div
          ref={tiltRef}
          className="relative w-full h-full flex items-center justify-center will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {SHOWCASE_ITEMS.map((item, index) => {
            // Continuous distance from current camera position
            const distance = index - carouselCamera
            const absDistance = Math.abs(distance)

            // Smooth bell curve [0..1] for center focus (1 when centered, 0 when >= 0.85 away)
            const focusEase = 1 - smoothstep(0, 0.85, absDistance)

            const translateX = distance * itemSpacing
            const translateZ = -Math.pow(absDistance, 1.35) * (isMobile ? 170 : 250)
            const itemScale = lerp(0.75, 1.05, focusEase)

            // Progressive optical bokeh: razor-sharp (0px) when centered, smooth ramp outward
            const itemBlur = absDistance <= 0.05 ? 0 : smoothstep(0.05, 1.0, absDistance) * 11
            const totalBlur = showcaseBlur + itemBlur

            const itemBrightness = lerp(0.45, 1.0, focusEase)
            const itemOpacity = lerp(0.3, 1.0, focusEase)
            const zIndex = Math.round(30 - absDistance * 10)
            const imgScale = lerp(0.95, 1.04, focusEase)

            return (
              <div
                key={item.id}
                className="absolute flex flex-col items-center justify-center will-change-transform"
                style={{
                  transform: `translate3d(${translateX}px, 0, ${translateZ}px) scale(${itemScale})`,
                  filter: totalBlur > 0.05
                    ? `blur(${totalBlur.toFixed(2)}px) brightness(${itemBrightness.toFixed(3)})`
                    : `brightness(${itemBrightness.toFixed(3)})`,
                  opacity: itemOpacity,
                  zIndex,
                }}
              >
                {/* -------------------------------------------------------------
                    GLASS SHOWCASE CARD
                    ------------------------------------------------------------- */}
                <div className="relative w-[290px] sm:w-[350px] md:w-[400px] flex flex-col items-center">

                  {/* Ambient Radiant Glow behind the focused centerpiece (continuous opacity) */}
                  <div
                    className="absolute -top-12 w-80 h-80 rounded-full pointer-events-none -z-10"
                    style={{
                      opacity: focusEase,
                      transform: `scale(${lerp(0.85, 1.05, focusEase)})`,
                      background: 'radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(244,114,182,0.12) 40%, transparent 75%)',
                    }}
                  />

                  {/* Flower Product Image Container */}
                  <div className="relative w-64 h-80 sm:w-72 sm:h-96 md:w-80 md:h-[400px] flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={item.title}
                      className="max-w-full max-h-full object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.9)]"
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      loading="eager"
                      src={item.image}
                      style={{
                        transform: `scale(${imgScale})`,
                        willChange: 'transform',
                      }}
                    />

                    {/* Floor Reflection Mirror below item */}
                    <div
                      className="absolute -bottom-6 inset-x-8 h-10 pointer-events-none opacity-20 blur-sm overflow-hidden"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.4) 0%, transparent 70%)',
                        transform: 'scaleY(0.4)',
                      }}
                    />
                  </div>

                  {/* Glass Pedestal Plaque (continuous opacity/border, no abrupt CSS snap) */}
                  <div
                    className="mt-4 w-full px-5 py-3.5 rounded-2xl text-center backdrop-blur-xl"
                    style={{
                      backgroundColor: `rgba(0, 0, 0, ${lerp(0.3, 0.65, focusEase).toFixed(2)})`,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: `rgba(255, 255, 255, ${lerp(0.1, 0.25, focusEase).toFixed(2)})`,
                      boxShadow: focusEase > 0.2
                        ? `0 16px 45px rgba(0, 0, 0, ${(0.85 * focusEase).toFixed(2)})`
                        : 'none',
                    }}
                    dir="rtl"
                  >
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 mb-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
                      <span className="text-[10px] sm:text-xs font-light text-amber-200 tracking-wider">
                        {item.tag} • {item.badge}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl md:text-2xl font-black text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] tracking-tight">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-white/75 text-xs sm:text-sm font-light leading-relaxed drop-shadow-sm line-clamp-1">
                      {item.subtitle}
                    </p>
                  </div>

                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
