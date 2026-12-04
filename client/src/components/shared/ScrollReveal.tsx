
import { useEffect, useRef, useState } from 'react'

type ScrollRevealProps = {
  children: React.ReactNode
  className?: string
  delay?: number
  distance?: number
  once?: boolean
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  distance = 28,
  once = true
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current

    if (!element) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0]

      if (entry.isIntersecting) {
        setVisible(true)

        if (once) {
          observer.unobserve(element)
        }
      } else if (!once) {
        setVisible(false)
      }
    }, {
      threshold: 0.16,
      rootMargin: '0px 0px -7% 0px'
    })

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [once])

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{
        '--reveal-distance': `${distance}px`,
        '--reveal-delay': `${delay}ms`
      } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
