import { useEffect, useState } from 'react'
import { ArrowUpRight, CheckCheck, ListTodo, Workflow } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { LoginPanel } from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import { useApp } from '@/context/app-context'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'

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
const teamCopy = 'Our project manager naps through stand-up, judges every task title, and still has fewer overdue tasks than the humans. Somehow, every project stays on track when this much professional supervision is involved.'
const teamWords = teamCopy.split(' ')
const heroVideoUrl = 'https://ocjrpsmmdweoodbkmest.supabase.co/storage/v1/object/public/task-manager-assets/coverr-flicking-through-a-book-9807-1080p.mp4'
const heroVideoUrl2= 'https://ocjrpsmmdweoodbkmest.supabase.co/storage/v1/object/public/task-manager-assets/coverr-a-guy-crosses-a-road-in-a-city-1246-1080p.mp4'

function LandingPage() {
  const { currentUser } = useApp()
  const [scrollProgress, setScrollProgress] = useState(0)
  const [teamScrollProgress, setTeamScrollProgress] = useState(0)
  const [visibleCards, setVisibleCards] = useState<number[]>([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (searchParams.get('signin') === '1') {
      setLoginOpen(true)
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('signin')
      setSearchParams(nextParams, { replace: true })
    }
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (!location.hash) return
    window.requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
  }, [location.hash])

  useEffect(() => {
    const updateProgress = () => {
      const getProgress = (id: string) => {
        const section = document.getElementById(id)
        if (!section) return 0
        const bounds = section.getBoundingClientRect()
        const progress = (window.innerHeight * 0.85 - bounds.top) / (bounds.height + window.innerHeight * 0.2)
        return Math.min(1, Math.max(0, progress))
      }
      setScrollProgress(getProgress('flow'))
      setTeamScrollProgress(getProgress('team'))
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

  const handleLoginOpenChange = (open: boolean) => {
    setLoginOpen(open)
    if (!open && searchParams.has('signin')) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('signin')
      setSearchParams(nextParams, { replace: true })
    }
  }

  const openLogin = () => setLoginOpen(true)

  return (
    <main className="overflow-x-clip bg-still-cream text-still-ink">
      <section id="top" className="landing-hero relative min-h-[max(100svh,36rem)] overflow-hidden bg-gradient-to-br from-studio-stone via-studio-clay to-studio-bark text-still-cream">
        {heroVideoUrl && (
          <video className="absolute inset-0 size-full object-cover" autoPlay muted loop playsInline aria-hidden="true">
            <source src={heroVideoUrl} />
          </video>
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-still-ink/35 via-still-ink/15 to-still-ink/50" />

        <nav className="absolute right-4 top-4 z-20 flex items-start gap-1 bg-still-ink/15 p-1 backdrop-blur-sm sm:right-8 sm:top-8">
          <div className="hidden items-center gap-1 md:flex">
            <a href="#ideas" className="px-3 py-2 text-sm transition-colors hover:bg-still-cream/15">Features</a>
            <a href="#flow" className="px-3 py-2 text-sm transition-colors hover:bg-still-cream/15">How it works</a>
            <a href="#studio" className="px-3 py-2 text-sm transition-colors hover:bg-still-cream/15">About</a>
          </div>
          <div className="relative md:hidden">
            <button type="button" aria-expanded={menuOpen} aria-controls="hero-menu" onClick={() => setMenuOpen((open) => !open)} className="bg-still-ink/40 px-4 py-2.5 text-sm font-medium text-still-cream transition-colors hover:bg-still-ink/60">{menuOpen ? 'Close' : 'Menu'}</button>
            {menuOpen && <div id="hero-menu" className="absolute right-0 top-full mt-1 grid min-w-40 gap-1 bg-still-ink/90 p-2 text-sm shadow-lg backdrop-blur-sm">
              <a href="#ideas" onClick={() => setMenuOpen(false)} className="px-3 py-2 hover:bg-still-cream/10">Features</a>
              <a href="#flow" onClick={() => setMenuOpen(false)} className="px-3 py-2 hover:bg-still-cream/10">How it works</a>
              <a href="#studio" onClick={() => setMenuOpen(false)} className="px-3 py-2 hover:bg-still-cream/10">About</a>
            </div>}
          </div>
          <button type="button" onClick={openLogin} className="inline-flex items-center gap-2 bg-still-cream px-3 py-2.5 text-sm font-medium text-still-ink transition-colors hover:bg-still-sand sm:px-4">Sign in <ArrowUpRight className="size-4" /></button>
        </nav>

        <h1 className="pointer-events-none absolute inset-0 font-heading leading-[0.78] tracking-[-0.04em] text-still-cream">
          <span className="absolute left-4 top-16 text-[clamp(4.25rem,17vw,17rem)] sm:left-8 sm:top-10 lg:left-12">TASK</span>
        </h1>

        <div className="absolute inset-x-3 bottom-8 z-10 flex items-end justify-between gap-2 sm:inset-x-8 sm:bottom-10 md:inset-x-12 md:bottom-12">
          <div className="max-w-[52%] md:max-w-[min(32vw,24rem)]">
            <p className="mb-3 text-sm leading-tight drop-shadow sm:mb-4 sm:text-base md:text-lg"><span className="block">Plan tasks clearly.</span><span className="block">Keep projects moving.</span></p>
            <button type="button" onClick={openLogin} className="inline-flex items-center gap-1 whitespace-nowrap bg-still-cream px-2.5 py-2.5 text-[10px] font-medium text-still-ink transition-transform hover:-translate-y-0.5 sm:gap-2 sm:px-4 sm:text-sm">Open your Task Manager <ArrowUpRight className="size-3.5 sm:size-4" /></button>
          </div>
          <span aria-hidden="true" className="whitespace-nowrap text-right font-heading text-[clamp(1.5rem,9vw,9rem)] leading-[0.78] tracking-[-0.04em] sm:text-[clamp(3rem,9vw,9rem)]">MANAGER</span>
        </div>

      </section>

      <section id="flow" className="landing-section bg-still-ink text-still-cream">
        <div className="landing-container landing-flow-content">
        <p aria-label={manifesto} className="ml-auto max-w-6xl text-right text-4xl leading-[1.04] tracking-tight sm:text-6xl lg:text-8xl">
          {words.map((word, index) => {
            const opacity = Math.max(0.18, Math.min(1, scrollProgress * words.length * 1.25 - index + 1))
            return <span key={`${word}-${index}`} aria-hidden="true" className="mr-[0.22em] inline-block transition-opacity duration-200 motion-reduce:transition-none" style={{ opacity }}>{word}</span>
          })}
        </p>
        </div>
      </section>

      <section id="ideas" className="landing-section">
        <div className="landing-container">
          <p className="mb-4 text-[10px] uppercase tracking-[0.2em] text-still-terracotta-dark sm:mb-5 sm:text-xs">A simple task workflow</p>
          <h2 className="mb-8 max-w-5xl font-heading text-5xl leading-[0.95] tracking-tight sm:mb-14 sm:text-7xl lg:mb-20 lg:text-9xl">From to-do to done</h2>
        </div>
        <div className="landing-container grid gap-4 md:grid-cols-3 md:items-start">
          {principles.map(({ number, title, description, icon: Icon, surface }, index) => {
            const visible = visibleCards.includes(index)
            return (
              <article
                key={number}
                data-principle-card={index}
                className={`relative flex flex-col gap-10 p-6 transition-all duration-700 motion-reduce:transition-none sm:gap-12 sm:p-8 md:min-h-[34rem] md:justify-between md:gap-8 md:p-10 ${surface} ${index === 1 ? 'md:mt-4' : ''} ${index === 2 ? 'md:mt-8' : ''} ${visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
              >
                <span className="absolute right-6 top-6 grid size-8 place-items-center bg-still-cream/10 text-[10px] sm:right-8 sm:top-8 sm:size-9 sm:text-xs md:right-10 md:top-10">{number}</span>
                <Icon aria-hidden="true" className="size-16 stroke-[1.1] sm:size-20 md:size-28" />
                <div>
                  <h3 className="mb-3 font-heading text-3xl leading-tight sm:mb-4 sm:text-4xl md:text-5xl">{title}</h3>
                  <p className="max-w-sm text-base leading-relaxed sm:text-lg md:text-xl">{description}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section id="studio" className="landing-section landing-cta relative isolate flex min-h-[72svh] items-center justify-center overflow-hidden bg-still-ink text-still-cream">
        <video className="absolute inset-0 z-0 size-full object-cover" autoPlay muted loop playsInline aria-hidden="true">
          <source src={heroVideoUrl2} />
        </video>
        <div aria-hidden="true" className="absolute inset-0 z-0 bg-still-ink/50" />
        <div className="relative z-10 flex flex-col items-center gap-8 text-center sm:gap-10">
          <h2 className="max-w-5xl font-heading text-5xl leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">Ready to get organized?</h2>
          <button type="button" onClick={openLogin} className="inline-flex min-h-12 items-center justify-center gap-2 bg-still-cream px-7 py-3 font-medium text-still-ink transition-colors hover:bg-still-sand">
            Sign in <ArrowUpRight className="size-4" />
          </button>
        </div>
      </section>

      <section id="team" className="landing-section landing-team relative isolate grid min-h-svh grid-cols-1 grid-rows-[auto_auto_auto] overflow-hidden bg-still-cream text-still-ink lg:min-h-0 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)] lg:gap-x-10 lg:pr-0">
        <h2 className="order-1 mb-6 max-w-5xl pl-5 font-heading text-5xl leading-[0.95] tracking-tight sm:mb-14 sm:pl-10 sm:text-7xl lg:col-start-1 lg:row-start-1 lg:mb-0 lg:self-start lg:pl-12 lg:text-9xl">Team HQ</h2>
        <figure className="landing-team-image relative order-2 mx-0 self-end overflow-hidden bg-still-sand lg:col-start-2 lg:row-start-1 lg:ml-0 lg:mr-0 lg:aspect-auto lg:h-full lg:min-h-0">
          <img
            src="/images/project-manager-cat.webp"
            alt="A very serious tabby cat in a suit working at a laptop."
            className="size-full object-cover"
            loading="lazy"
          />
          <figcaption className="sr-only">
            <a href="https://easy-peasy.ai/ai-image-generator/images/professional-cat-working-laptop-office">Image source: Easy-Peasy.AI</a>
          </figcaption>
        </figure>
        <div className="landing-team-copy order-3 flex flex-col justify-end lg:col-start-1 lg:row-start-1 lg:self-end">
          <p aria-label={teamCopy} className="max-w-6xl text-left text-3xl leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            {teamWords.map((word, index) => {
              const opacity = Math.max(0.18, Math.min(1, teamScrollProgress * teamWords.length * 1.25 - index + 1))
              return <span key={`${word}-${index}`} aria-hidden="true" className="mr-[0.22em] inline-block transition-opacity duration-200 motion-reduce:transition-none" style={{ opacity }}>{word}</span>
            })}
          </p>
          <button type="button" onClick={openLogin} className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 bg-still-ink px-4 py-3 text-sm font-medium text-still-cream transition-colors hover:bg-still-terracotta-dark sm:mt-8">Give the cat a task <ArrowUpRight className="size-4" /></button>
        </div>
      </section>

      <footer aria-label="Site footer" className="landing-footer relative flex min-h-[82svh] flex-col justify-between overflow-hidden bg-still-terracotta text-still-cream">
        <div className="relative z-10 flex items-start justify-between gap-6">
          <a href="#top" className="font-heading text-xl tracking-tight text-still-ink sm:text-2xl">TASK MANAGER<span className="ml-2 inline-block size-2 rounded-full bg-studio-blue align-middle" /></a>
          <button type="button" onClick={openLogin} className="inline-flex items-center gap-2 bg-still-ink px-3 py-2 text-xs font-medium text-still-cream transition-colors hover:bg-still-ink-secondary sm:px-4 sm:text-sm">Sign in <ArrowUpRight className="size-4" /></button>
        </div>

        <div className="relative z-10 grid gap-9 py-16 sm:grid-cols-2 sm:gap-8 sm:py-20 lg:grid-cols-3 lg:py-24">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-still-cream/90"><span className="grid size-7 place-items-center bg-still-cream/15">1</span><span className="rounded-full bg-still-cream/15 px-3 py-1.5">Explore</span></p>
            <nav aria-label="Explore" className="grid justify-items-start gap-1">
              <a href="#ideas" className="font-sans text-2xl tracking-tight transition-opacity hover:opacity-70 sm:text-3xl">Features</a>
              <a href="#flow" className="font-sans text-2xl tracking-tight transition-opacity hover:opacity-70 sm:text-3xl">How it works</a>
              <a href="#studio" className="font-sans text-2xl tracking-tight transition-opacity hover:opacity-70 sm:text-3xl">Get started</a>
            </nav>
          </div>

          <div>
            <p className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-still-cream/90"><span className="grid size-7 place-items-center bg-still-cream/15">2</span><span className="rounded-full bg-still-cream/15 px-3 py-1.5">Your workspace</span></p>
            <nav aria-label="Workspace" className="grid justify-items-start gap-1">
              <button type="button" onClick={openLogin} className="font-sans text-left text-2xl tracking-tight transition-opacity hover:opacity-70 sm:text-3xl">Plan tasks</button>
              <button type="button" onClick={openLogin} className="font-sans text-left text-2xl tracking-tight transition-opacity hover:opacity-70 sm:text-3xl">Track progress</button>
            </nav>
          </div>

          <div>
            <p className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-still-cream/90"><span className="grid size-7 place-items-center bg-still-cream/15">3</span><span className="rounded-full bg-still-cream/15 px-3 py-1.5">Say hello</span></p>
            <p className="max-w-sm font-sans text-2xl leading-tight tracking-tight sm:text-3xl">Ready to get your team organized?</p>
            <button type="button" onClick={openLogin} className="mt-5 inline-flex items-center gap-2 border-b border-still-cream/60 pb-1 text-sm font-medium transition-opacity hover:opacity-70">Open your workspace <ArrowUpRight className="size-4" /></button>
          </div>
        </div>

        <div className="pointer-events-none relative w-full overflow-hidden" aria-hidden="true">
          <div className="flex w-max animate-marquee whitespace-nowrap font-heading text-[clamp(5.5rem,20vw,20rem)] leading-[0.72] tracking-[-0.07em] text-still-cream motion-reduce:animate-none">
            <span className="pr-[0.25em]">TASK MANAGER</span>
            <span className="pr-[0.25em]">TASK MANAGER</span>
          </div>
        </div>

        <div className="relative z-10 mt-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-still-cream/25 pt-4 text-xs text-still-cream/90 sm:text-sm">
          <span>© {new Date().getFullYear()} Task Manager</span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#top" className="transition-opacity hover:opacity-70">Back to top</a>
            <button type="button" onClick={openLogin} className="transition-opacity hover:opacity-70">Sign in</button>
          </div>
        </div>
      </footer>

      <Dialog open={loginOpen} onOpenChange={handleLoginOpenChange}>
        <DialogContent className="max-w-md border-0 bg-transparent p-0 shadow-none sm:max-w-md">
          <DialogTitle className="sr-only">Sign in to Task Manager</DialogTitle>
          <LoginPanel onSuccess={() => {
            setLoginOpen(false)
            navigate('/dashboard', { replace: true })
          }} />
        </DialogContent>
      </Dialog>

    </main>
  )
}

export default LandingPage
