import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, CheckCheck, CircleDot, ListTodo, Workflow } from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardPage from '@/pages/DashboardPage'
import { useApp } from '@/context/app-context'

const principles = [
  {
    number: '01',
    title: 'Plan tasks',
    description: 'Break projects into clear tasks. Add an owner, priority and due date so everyone knows what needs to happen next.',
    icon: ListTodo,
    surface: 'bg-still-ink text-still-terracotta',
  },
  {
    number: '02',
    title: 'Track progress',
    description: 'Move tasks through Todo, In Progress and Completed. Use the board or list to see where the work stands.',
    icon: Workflow,
    surface: 'bg-still-terracotta text-still-cream',
  },
  {
    number: '03',
    title: 'Finish together',
    description: 'Keep projects, assignees and deadlines in view. Your team can spot blockers and celebrate what is done.',
    icon: CheckCheck,
    surface: 'bg-still-sand text-still-ink-secondary',
  },
]

const manifesto = 'Turn project plans into clear tasks. Assign owners, set priorities, track progress and know what needs attention next.'
const words = manifesto.split(' ')
const heroVideoUrl = 'https://ocjrpsmmdweoodbkmest.supabase.co/storage/v1/object/public/task-manager-assets/coverr-flicking-through-a-book-9807-1080p.mp4'

function LandingPage() {
  const { currentUser } = useApp()
  const [scrollProgress, setScrollProgress] = useState(0)
  const [visibleCards, setVisibleCards] = useState<number[]>([])

  useEffect(() => {
    const updateProgress = () => {
      const section = document.getElementById('flow')
      if (!section) return
      const bounds = section.getBoundingClientRect()
      const progress = (window.innerHeight * 0.85 - bounds.top) / (bounds.height + window.innerHeight * 0.2)
      setScrollProgress(Math.min(1, Math.max(0, progress)))
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])

  useEffect(() => {
    const cards = document.querySelectorAll('[data-principle-card]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setVisibleCards([0, 1, 2])
      return
    }

    const observer = new IntersectionObserver((entries) => {
      setVisibleCards((visible) => {
        const next = new Set(visible)
        entries.forEach((entry) => {
          if (entry.isIntersecting) next.add(Number((entry.target as HTMLElement).dataset.principleCard))
        })
        return [...next]
      })
    }, { threshold: 0.35 })

    cards.forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [])

  if (currentUser) return <DashboardPage />

  return (
    <main className="overflow-x-clip bg-still-cream text-still-ink">
      <section id="top" className="relative min-h-screen overflow-hidden bg-gradient-to-br from-studio-stone via-studio-clay to-studio-bark text-still-cream">
        {heroVideoUrl && (
          <video className="absolute inset-0 size-full object-cover" autoPlay muted loop playsInline aria-hidden="true">
            <source src={heroVideoUrl} />
          </video>
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-still-ink/35 via-still-ink/15 to-still-ink/50" />

        <nav className="absolute right-5 top-5 z-20 flex items-center gap-1 bg-still-ink/15 p-1 backdrop-blur-sm sm:right-8 sm:top-8">
          <a href="#ideas" className="hidden px-3 py-2 text-sm transition-colors hover:bg-still-cream/15 sm:inline-flex">Features</a>
          <a href="#flow" className="hidden px-3 py-2 text-sm transition-colors hover:bg-still-cream/15 sm:inline-flex">How it works</a>
          <a href="#studio" className="hidden px-3 py-2 text-sm transition-colors hover:bg-still-cream/15 sm:inline-flex">About</a>
          <Link to="/login" className="inline-flex items-center gap-2 bg-still-cream px-4 py-2.5 text-sm font-medium text-still-ink transition-colors hover:bg-still-sand">Sign in <ArrowUpRight className="size-4" /></Link>
        </nav>

        <h1 className="pointer-events-none absolute inset-0 font-heading leading-[0.78] tracking-[-0.04em] text-still-cream">
          <span className="absolute left-5 top-8 text-[clamp(4rem,16vw,16rem)] sm:left-8 sm:top-10 lg:left-12">TASK</span>
          <span className="absolute bottom-8 right-5 text-right text-[clamp(3.5rem,14vw,14rem)] sm:bottom-10 sm:right-8 lg:bottom-12 lg:right-12">MANAGER</span>
        </h1>

        <div className="absolute bottom-36 left-5 z-10 max-w-[min(30rem,82vw)] sm:bottom-12 sm:left-8 sm:max-w-[28rem] lg:bottom-16 lg:left-12">
          <p className="mb-5 text-xl leading-tight drop-shadow sm:text-2xl lg:text-3xl">One clear place to plan tasks, manage projects and keep your team moving.</p>
          <Link to="/login" className="inline-flex items-center gap-2 bg-still-cream px-4 py-3 text-sm font-medium text-still-ink transition-transform hover:-translate-y-0.5 sm:px-5">Open your task manager <ArrowUpRight className="size-4" /></Link>
        </div>

        <a href="#flow" className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-xs uppercase tracking-[0.2em] text-still-cream/80 transition-colors hover:text-white sm:flex">Scroll to explore <ArrowDown className="size-4" /></a>
      </section>

      <section id="flow" className="bg-still-ink px-6 py-32 text-still-cream sm:px-10 sm:py-48 lg:px-12 lg:py-56">
        <p aria-label={manifesto} className="ml-auto max-w-6xl text-right text-4xl leading-[1.04] tracking-tight sm:text-6xl lg:text-8xl">
          {words.map((word, index) => {
            const opacity = Math.max(0.18, Math.min(1, scrollProgress * words.length * 1.25 - index + 1))
            return <span key={`${word}-${index}`} aria-hidden="true" className="mr-[0.22em] inline-block transition-opacity duration-200 motion-reduce:transition-none" style={{ opacity }}>{word}</span>
          })}
        </p>
        <p className="mt-12 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-still-cream/55"><CircleDot className="size-4 text-still-terracotta" /> Tasks with owners, priorities and clear next steps</p>
      </section>

      <section id="ideas" className="px-6 py-24 sm:px-10 sm:py-36 lg:px-12">
        <p className="mb-5 text-xs uppercase tracking-[0.2em] text-still-terracotta-dark">A simple task workflow</p>
        <h2 className="mb-14 max-w-5xl text-6xl leading-[0.95] tracking-tight sm:mb-20 sm:text-8xl lg:text-9xl">From to-do to done</h2>
        <div className="grid gap-4 md:grid-cols-3 md:items-start">
          {principles.map(({ number, title, description, icon: Icon, surface }, index) => {
            const visible = visibleCards.includes(index)
            return (
              <article
                key={number}
                data-principle-card={index}
                className={`relative flex min-h-[28rem] flex-col justify-between p-7 transition-all duration-700 motion-reduce:transition-none sm:min-h-[34rem] sm:p-10 ${surface} ${index === 1 ? 'md:mt-4' : ''} ${index === 2 ? 'md:mt-8' : ''} ${visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
              >
                <span className="absolute right-7 top-7 grid size-9 place-items-center bg-still-cream/10 text-xs sm:right-10 sm:top-10">{number}</span>
                <Icon aria-hidden="true" className="size-20 stroke-[1.1] sm:size-28" />
                <div>
                  <h3 className="mb-4 text-4xl leading-tight sm:text-5xl">{title}</h3>
                  <p className="max-w-sm text-lg leading-relaxed sm:text-xl">{description}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section id="studio" className="px-6 pt-12 sm:px-10 sm:pt-20 lg:px-12">
        <p className="mb-16 ml-auto max-w-6xl text-right text-4xl leading-[1.02] tracking-tight text-still-ink-secondary sm:mb-28 sm:text-6xl lg:text-8xl">Keep every task clear and every project moving.</p>
        <div className="relative mx-auto flex min-h-[80vh] max-w-[1500px] items-center justify-center overflow-hidden rounded-t-[4rem] bg-gradient-to-br from-[#E7D8B4] via-[#B49C77] to-[#6B5540] px-5 py-16 sm:rounded-t-[8rem] sm:px-10">
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            <div className="absolute left-[12%] top-[10%] h-2/3 w-[10%] -skew-x-12 animate-pulse bg-still-cream/20 blur-md" />
            <div className="absolute left-[25%] top-[10%] h-2/3 w-[10%] -skew-x-12 animate-pulse bg-still-cream/15 blur-md [animation-delay:700ms]" />
            <div className="absolute bottom-0 h-1/3 w-full bg-gradient-to-t from-studio-bark/30 to-transparent" />
          </div>
          <div className="relative z-10 w-full max-w-xl border border-still-ink/10 bg-still-paper p-8 shadow-2xl sm:p-12">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-still-terracotta-dark">Tasks, projects and teamwork</p>
            <h2 className="mb-4 text-5xl leading-tight sm:text-6xl">Ready to get organized?</h2>
            <p className="mb-8 max-w-md text-muted-foreground">Sign in to assign tasks, follow progress and keep your whole team on the same page.</p>
            <Link to="/login" className="flex min-h-12 w-full items-center justify-center gap-2 bg-still-terracotta-dark px-5 py-3 font-medium text-still-paper transition-colors hover:bg-still-ink">
              Open your task manager <ArrowUpRight className="size-4" />
            </Link>
            <p className="mt-5 text-center text-xs text-still-muted">Demo accounts are available on the sign-in page.</p>
          </div>
        </div>
      </section>

      <footer className="flex flex-col gap-4 px-6 py-8 text-sm text-still-muted sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12">
        <span className="inline-flex items-center gap-2 font-heading text-lg text-still-ink"><ListTodo className="size-5" /> Task Manager</span>
        <span>Plan tasks. Track progress. Finish together.</span>
        <a href="#top" className="inline-flex items-center gap-2 transition-colors hover:text-still-ink">Back to the beginning <ArrowUpRight className="size-4" /></a>
      </footer>
    </main>
  )
}

export default LandingPage
