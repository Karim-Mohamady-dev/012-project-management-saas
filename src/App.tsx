import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { en, ar } from './i18n.ts'
import { ArrowRight, ArrowUp, Check, CheckCircle, Globe, List, Plus, X } from '@phosphor-icons/react'

type Dict = typeof en
type Lang = 'en' | 'ar'
type Legal = 'privacy' | 'terms' | 'cookies' | null
type DemoTask = { title: string; meta: string; status: number }

const SLUG = '012-project-management-saas'
const BRAND = 'Taskline'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-visible')
            io.disconnect()
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-7 w-7 place-items-center rounded-[7px] bg-amber" aria-hidden="true">
        <span className="absolute left-[7px] top-[7px] h-[5px] w-[12px] rounded-full bg-[#0a0f18]" />
        <span className="absolute left-[7px] top-[15px] h-[5px] w-[8px] rounded-full bg-[#0a0f18]" />
      </span>
      <span className="text-[15px] font-semibold tracking-[-0.01em]">{BRAND}</span>
    </span>
  )
}

function Avatar({ src, alt, size = 34 }: { src: string; alt: string; size?: number }) {
  return (
    <img
      src={`/photos/${src}`}
      alt={alt}
      loading="lazy"
      className="rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return (localStorage.getItem(`lang-${SLUG}`) as Lang) || 'en'
    } catch {
      return 'en'
    }
  })
  const t: Dict = (lang === 'ar' ? ar : en) as unknown as Dict
  const rtl = lang === 'ar'

  const [menuOpen, setMenuOpen] = useState(false)
  const [heroTab, setHeroTab] = useState(0)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [yearly, setYearly] = useState(false)
  const [legal, setLegal] = useState<Legal>(null)
  const [cookie, setCookie] = useState<string | null>(() => {
    try {
      return localStorage.getItem(`cookie-${SLUG}`)
    } catch {
      return null
    }
  })

  const [tasks, setTasks] = useState<DemoTask[]>(() => (en.demo.tasks as unknown as DemoTask[]).map((x) => ({ ...x })))
  const [draft, setDraft] = useState('')
  const [draftError, setDraftError] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.title = t.meta.title
    try {
      localStorage.setItem(`lang-${SLUG}`, lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang, rtl, t.meta.title])

  const navLinks = [
    { href: '#product', label: t.nav.product },
    { href: '#how', label: t.nav.how },
    { href: '#demo', label: t.nav.demo },
    { href: '#pricing', label: t.nav.pricing },
    { href: '#faq', label: t.nav.faq },
  ]

  const moveTask = (index: number, delta: number) => {
    setTasks((prev) =>
      prev.map((task, i) => (i === index ? { ...task, status: Math.min(2, Math.max(0, task.status + delta)) } : task)),
    )
  }

  const removeTask = (index: number) => setTasks((prev) => prev.filter((_, i) => i !== index))

  const addTask = () => {
    const value = draft.trim()
    if (value.length < 3) {
      setDraftError(t.demo.error)
      return
    }
    setDraftError('')
    setTasks((prev) => [...prev, { title: value, meta: t.demo.newTask, status: 0 }])
    setDraft('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: { name?: string; email?: string } = {}
    if (!name.trim()) next.name = t.form.errorName
    if (!EMAIL_RE.test(email.trim())) next.email = t.form.errorEmail
    setErrors(next)
    if (Object.keys(next).length === 0) setSubmitted(true)
  }

  const setCookieChoice = (v: string) => {
    try {
      localStorage.setItem(`cookie-${SLUG}`, v)
    } catch {
      /* storage unavailable */
    }
    setCookie(v)
  }

  const rows = t.hero.rows as unknown as { label: string; owner: string; start: number; span: number; tone: string }[]
  const heroTasks = t.hero.board.tasks as unknown as { title: string; owner: string; status: string; due: string }[]
  const benefits = t.benefits.items as unknown as { title: string; text: string }[]
  const steps = t.how.steps as unknown as { title: string; text: string }[]
  const quotes = t.social.items as unknown as { quote: string; name: string; role: string; avatar: string }[]
  const tiers = t.pricing.tiers as unknown as {
    name: string
    desc: string
    priceM: string
    priceY: string
    period: string
    features: string[]
    cta: string
  }[]
  const faqs = t.faq.items as unknown as { q: string; a: string }[]
  const columns = t.demo.columns as unknown as string[]

  return (
    <div className="min-h-screen bg-page text-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-amber focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0a0f18]"
      >
        {t.nav.skip}
      </a>

      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5">
          <a href="#top" aria-label={BRAND}>
            <Logo />
          </a>
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="label !text-[0.72rem] transition-colors duration-200 hover:!text-fg">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              aria-label="Language"
              className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[12px] font-medium text-mute transition-colors duration-200 hover:text-fg"
            >
              <Globe size={13} aria-hidden="true" />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <span className="hidden sm:block">
              <a href="#trial" className="btn btn-amber !px-3.5 !py-2 text-[13px]">
                {t.nav.cta}
              </a>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              className="grid h-8 w-8 place-items-center rounded-md border border-line md:hidden"
            >
              {menuOpen ? <X size={16} aria-hidden="true" /> : <List size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile" className="border-t border-line px-5 py-3 md:hidden">
            <div className="flex flex-col">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-line/60 py-3 text-[14px] text-mute"
                >
                  {l.label}
                </a>
              ))}
              <a href="#trial" onClick={() => setMenuOpen(false)} className="btn btn-amber mt-3">
                {t.nav.cta}
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section id="top" className="relative overflow-hidden px-5 pt-14 pb-16 sm:pt-20">
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background:
                'radial-gradient(60% 50% at 80% 0%, rgba(242,180,65,0.13), transparent 70%), radial-gradient(50% 45% at 10% 10%, rgba(111,227,196,0.08), transparent 70%)',
            }}
            aria-hidden="true"
          />
          <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
            <div>
              <Reveal>
                <p className="label inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                  {t.hero.badge}
                </p>
                <h1 className="display mt-6 max-w-[15ch]">
                  {t.hero.title}
                </h1>
                <p className="lead mt-6 max-w-[46ch]">{t.hero.subtitle}</p>
              </Reveal>
              <Reveal className="mt-8">
                <div className="flex flex-wrap items-center gap-3">
                  <a href="#trial" className="btn btn-amber">
                    {t.hero.cta}
                    <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </a>
                  <a href="#demo" className="btn btn-outline">
                    {t.hero.secondary}
                  </a>
                </div>
                <p className="label mt-5 !text-[0.7rem] !normal-case tracking-normal">{t.hero.proof}</p>
              </Reveal>
            </div>

            {/* timeline / board panel */}
            <Reveal>
              <div className="panel overflow-hidden shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
                  <div className="flex items-center gap-1">
                    {(t.hero.tabs as unknown as string[]).map((tab, i) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setHeroTab(i)}
                        aria-pressed={heroTab === i}
                        className={`rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-200 ${
                          heroTab === i ? 'bg-amber/15 text-amber' : 'text-mute hover:text-fg'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <span className="label !text-[0.62rem]">{t.misc.demo}</span>
                </div>

                {heroTab === 0 ? (
                  <div className="px-4 py-4">
                    {rows.map((row) => (
                      <div key={row.label} className="grid grid-cols-[92px_1fr] items-center gap-3 border-b border-line/60 py-2 last:border-0">
                        <div>
                          <p className="truncate text-[11.5px] font-medium text-fg">{row.label}</p>
                          <p className="text-[10px] text-mute">{row.owner}</p>
                        </div>
                        <div className="relative h-6 rounded bg-panel-2/60">
                          <span
                            className={`gantt-bar gantt-${row.tone}`}
                            style={{ insetInlineStart: `${row.start}%`, width: `${row.span}%` }}
                          />
                        </div>
                      </div>
                    ))}
                    <p className="label mt-3 !text-[0.62rem] !normal-case tracking-normal">{t.hero.caption}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 px-3 py-3">
                    {['todo', 'progress', 'review'].map((status) => (
                      <div key={status} className="rounded-lg bg-panel-2/60 p-2">
                        <p className="label !text-[0.58rem]">
                          {status === 'todo' ? t.hero.board.todo : status === 'progress' ? t.hero.board.progress : t.hero.board.review}
                        </p>
                        <div className="mt-2 space-y-2">
                          {heroTasks
                            .filter((task) => task.status === status)
                            .map((task) => (
                              <div key={task.title} className="rounded border border-line bg-panel p-2">
                                <p className="text-[11.5px] font-medium leading-snug">{task.title}</p>
                                <p className="mt-1 text-[10px] text-mute">
                                  {task.owner} · {task.due}
                                </p>
                              </div>
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Photo band ---------- */}
        <section className="px-5">
          <div className="mx-auto max-w-[1200px] overflow-hidden rounded-[14px] border border-line">
            <img
              src="/photos/band-team.jpg"
              alt={t.misc.photoAlt}
              className="h-[220px] w-full object-cover opacity-80 sm:h-[300px]"
              loading="lazy"
            />
          </div>
        </section>

        {/* ---------- Logos ---------- */}
        <section className="px-5 py-10">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-4 border-y border-line py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="label !text-[0.66rem]">{t.logos.label}</p>
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-2">
              {(t.logos.items as unknown as string[]).map((name) => (
                <li key={name} className="text-[13px] font-medium text-mute/80">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Benefits ---------- */}
        <section id="product" className="scroll-mt-20 px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px]">
            <Reveal className="max-w-[52ch]">
              <p className="label">{t.benefits.eyebrow}</p>
              <h2 className="h-section mt-4">{t.benefits.title}</h2>
              <p className="lead mt-4">{t.benefits.subtitle}</p>
            </Reveal>
            <div className="mt-12 grid border-t border-line sm:grid-cols-2">
              {benefits.map((item, i) => (
                <Reveal key={item.title}>
                  <article className="flex h-full gap-5 border-b border-line py-7 sm:pe-10">
                    <span className="label !text-[0.7rem] !text-amber">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="h-card">{item.title}</h3>
                      <p className="body-text mt-2">{item.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Live demo ---------- */}
        <section id="demo" className="scroll-mt-20 border-y border-line bg-panel/40 px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px]">
            <Reveal className="max-w-[52ch]">
              <p className="label">{t.demo.eyebrow}</p>
              <h2 className="h-section mt-4">{t.demo.title}</h2>
              <p className="lead mt-4">{t.demo.subtitle}</p>
            </Reveal>

            <Reveal className="mt-10">
              <div className="panel overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                  <p className="text-[13px] font-semibold">{t.demo.boardTitle}</p>
                  <span className="label !text-[0.62rem]">
                    {tasks.length} {t.demo.note}
                  </span>
                </div>
                <div className="grid gap-3 p-4 md:grid-cols-3">
                  {columns.map((col, ci) => (
                    <div key={col} className="rounded-lg border border-line/70 bg-page/60 p-2.5">
                      <p className="label !text-[0.6rem]">{col}</p>
                      <ul className="mt-2 space-y-2">
                        {tasks.map((task, index) =>
                          task.status === ci ? (
                            <li key={`${task.title}-${index}`} className="panel-2 p-2.5">
                              <p className="text-[13px] font-medium leading-snug">{task.title}</p>
                              <p className="mt-1 text-[11px] text-mute">{task.meta}</p>
                              <div className="mt-2 flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => moveTask(index, -1)}
                                  disabled={task.status === 0}
                                  aria-label={t.demo.moveBack}
                                  className="grid h-6 w-6 place-items-center rounded border border-line text-mute transition-colors hover:text-fg disabled:opacity-30"
                                >
                                  <ArrowRight size={11} className="rotate-180 rtl:rotate-0" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveTask(index, 1)}
                                  disabled={task.status === 2}
                                  aria-label={t.demo.moveForward}
                                  className="grid h-6 w-6 place-items-center rounded border border-line text-mute transition-colors hover:text-fg disabled:opacity-30"
                                >
                                  <ArrowRight size={11} className="rtl:rotate-180" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeTask(index)}
                                  aria-label={t.demo.remove}
                                  className="ms-auto grid h-6 w-6 place-items-center rounded border border-line text-mute transition-colors hover:text-fg"
                                >
                                  <X size={11} aria-hidden="true" />
                                </button>
                              </div>
                            </li>
                          ) : null,
                        )}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2 border-t border-line px-4 py-3 sm:flex-row">
                  <label htmlFor="demo-task" className="sr-only">
                    {t.demo.addPlaceholder}
                  </label>
                  <input
                    id="demo-task"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value)
                      setDraftError('')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addTask()
                    }}
                    placeholder={t.demo.addPlaceholder}
                    className="flex-1 rounded-md border border-line bg-page px-3 py-2 text-[13px] text-fg placeholder:text-mute/70 focus:border-amber/60 focus:outline-none"
                  />
                  <button type="button" onClick={addTask} className="btn btn-outline !py-2 text-[13px]">
                    <Plus size={13} weight="bold" aria-hidden="true" />
                    {t.demo.addButton}
                  </button>
                </div>
                {draftError && (
                  <p role="alert" className="px-4 pb-3 text-[12px] text-[#ff9b8a]">
                    {draftError}
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" className="scroll-mt-20 px-5 py-16 sm:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <Reveal>
              <p className="label">{t.how.eyebrow}</p>
              <h2 className="h-section mt-4">{t.how.title}</h2>
              <p className="lead mt-4">{t.how.subtitle}</p>
              <div className="mt-8 overflow-hidden rounded-[12px] border border-line">
                <img src="/photos/office.jpg" alt={t.misc.officeAlt} className="h-[240px] w-full object-cover opacity-85" loading="lazy" />
              </div>
            </Reveal>
            <Reveal>
              <ol className="border-t border-line">
                {steps.map((step, i) => (
                  <li key={step.title} className="flex gap-5 border-b border-line py-7">
                    <span className="label !text-[0.7rem] !text-amber">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="h-card">{step.title}</h3>
                      <p className="body-text mt-2">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* ---------- Customers ---------- */}
        <section className="border-y border-line bg-panel/40 px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px]">
            <Reveal className="max-w-[46ch]">
              <p className="label">{t.social.eyebrow}</p>
              <h2 className="h-section mt-4">{t.social.title}</h2>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {quotes.map((q) => (
                <Reveal key={q.name}>
                  <figure className="panel flex h-full flex-col justify-between p-6">
                    <blockquote className="text-[14.5px] leading-relaxed">“{q.quote}”</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                      <Avatar src={q.avatar} alt="" />
                      <div>
                        <p className="text-[13px] font-semibold">{q.name}</p>
                        <p className="text-[11.5px] text-mute">{q.role}</p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Pricing ---------- */}
        <section id="pricing" className="scroll-mt-20 px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px]">
            <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[46ch]">
                <p className="label">{t.pricing.eyebrow}</p>
                <h2 className="h-section mt-4">{t.pricing.title}</h2>
                <p className="lead mt-4">{t.pricing.subtitle}</p>
              </div>
              <div className="inline-flex items-center rounded-md border border-line p-0.5" role="group" aria-label="Billing period">
                <button
                  type="button"
                  onClick={() => setYearly(false)}
                  aria-pressed={!yearly}
                  className={`rounded px-3 py-1.5 text-[12px] font-medium transition-colors ${!yearly ? 'bg-amber text-[#0a0f18]' : 'text-mute'}`}
                >
                  {t.pricing.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => setYearly(true)}
                  aria-pressed={yearly}
                  className={`rounded px-3 py-1.5 text-[12px] font-medium transition-colors ${yearly ? 'bg-amber text-[#0a0f18]' : 'text-mute'}`}
                >
                  {t.pricing.yearly} · {t.pricing.save}
                </button>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {tiers.map((tier, i) => {
                const featured = i === 1
                return (
                  <Reveal key={tier.name}>
                    <article
                      className={`flex h-full flex-col rounded-[14px] border p-6 ${
                        featured ? 'border-amber/60 bg-panel-2' : 'border-line bg-panel'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] rtl:tracking-normal">{tier.name}</h3>
                        {featured && (
                          <span className="rounded bg-amber px-2 py-0.5 text-[10.5px] font-semibold text-[#0a0f18]">{t.pricing.popular}</span>
                        )}
                      </div>
                      <p className="mt-2 text-[13px] text-mute">{tier.desc}</p>
                      <p className="mt-5 flex items-baseline gap-1.5">
                        <span className="text-[2.1rem] font-semibold leading-none tracking-[-0.03em]">{yearly ? tier.priceY : tier.priceM}</span>
                        <span className="text-[11.5px] text-mute">{tier.period}</span>
                      </p>
                      <ul className="mt-5 flex-1 space-y-2 border-t border-line pt-4">
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <Check size={13} weight="bold" className="mt-1 shrink-0 text-amber" aria-hidden="true" />
                            <span className="text-[13px] leading-snug text-mute">{f}</span>
                          </li>
                        ))}
                      </ul>
                      <a href="#trial" className={`btn mt-6 w-full ${featured ? 'btn-amber' : 'btn-outline'}`}>
                        {tier.cta}
                      </a>
                    </article>
                  </Reveal>
                )
              })}
            </div>
            <p className="label mt-5 !text-[0.65rem] !normal-case tracking-normal">{t.pricing.note}</p>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-20 border-t border-line px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[760px]">
            <Reveal>
              <p className="label">{t.faq.eyebrow}</p>
              <h2 className="h-section mt-4">{t.faq.title}</h2>
            </Reveal>
            <div className="mt-8 border-t border-line">
              {faqs.map((item, i) => {
                const open = faqOpen === i
                return (
                  <div key={item.q} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => setFaqOpen(open ? null : i)}
                      aria-expanded={open}
                      aria-controls={`faq-${i}`}
                      className="flex w-full items-start justify-between gap-6 py-4 text-start"
                    >
                      <span className="flex gap-4">
                        <span className="label !text-[0.66rem] !text-amber">{String(i + 1).padStart(2, '0')}</span>
                        <span className="text-[14.5px] font-medium">{item.q}</span>
                      </span>
                      <Plus
                        size={14}
                        weight="bold"
                        aria-hidden="true"
                        className={`mt-1 shrink-0 text-mute transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
                      />
                    </button>
                    {open && (
                      <p id={`faq-${i}`} className="body-text pb-5 ps-10">
                        {item.a}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---------- Final ---------- */}
        <section id="trial" className="scroll-mt-20 px-5 pb-20">
          <div className="mx-auto max-w-[1200px]">
            <Reveal>
              <div className="relative overflow-hidden rounded-[14px] border border-line">
                <img src="/photos/cta.jpg" alt={t.final.photoAlt} className="absolute inset-0 h-full w-full object-cover opacity-40" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/80 to-[#070b14]/45" aria-hidden="true" />
                <div className="relative grid gap-8 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1fr_0.9fr] lg:items-center">
                  <div>
                    <h2 className="h-section max-w-[24ch]">{t.final.title}</h2>
                    <p className="lead mt-4 max-w-[46ch]">{t.final.text}</p>
                    <p className="label mt-4 !text-[0.65rem] !normal-case tracking-normal">{t.final.note}</p>
                  </div>
                  <div className="rounded-[12px] border border-line bg-page/80 p-5 backdrop-blur">
                    {submitted ? (
                      <p role="status" className="flex items-center gap-2 text-[14px] font-medium text-mint">
                        <CheckCircle size={18} aria-hidden="true" /> {t.form.success}
                      </p>
                    ) : (
                      <form onSubmit={submit} noValidate>
                        <label htmlFor="f-name" className="label !text-[0.62rem]">
                          {t.form.name}
                        </label>
                        <input
                          id="f-name"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value)
                            setErrors((p) => ({ ...p, name: undefined }))
                          }}
                          placeholder={t.form.namePlaceholder}
                          aria-invalid={!!errors.name}
                          className="mt-1.5 w-full rounded-md border border-line bg-panel px-3 py-2 text-[13.5px] focus:border-amber/60 focus:outline-none"
                        />
                        {errors.name && <p className="mt-1 text-[11.5px] text-[#ff9b8a]">{errors.name}</p>}
                        <label htmlFor="f-email" className="label mt-3 block !text-[0.62rem]">
                          {t.form.email}
                        </label>
                        <input
                          id="f-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            setErrors((p) => ({ ...p, email: undefined }))
                          }}
                          placeholder={t.form.emailPlaceholder}
                          aria-invalid={!!errors.email}
                          className="mt-1.5 w-full rounded-md border border-line bg-panel px-3 py-2 text-[13.5px] focus:border-amber/60 focus:outline-none"
                        />
                        {errors.email && <p className="mt-1 text-[11.5px] text-[#ff9b8a]">{errors.email}</p>}
                        <button type="submit" className="btn btn-amber mt-4 w-full">
                          {t.form.submit}
                          <ArrowRight size={14} weight="bold" aria-hidden="true" />
                        </button>
                        <p className="mt-2 text-[11px] text-mute">{t.form.privacyNote}</p>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-line px-5 py-12">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col gap-10 md:flex-row md:justify-between">
            <div className="max-w-[32ch]">
              <Logo />
              <p className="body-text mt-4">{t.footer.tagline}</p>
            </div>
            <div className="flex gap-14">
              <div>
                <p className="label !text-[0.62rem]">{t.footer.product}</p>
                <ul className="mt-3 space-y-2">
                  {navLinks.slice(0, 3).map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="text-[13px] text-mute transition-colors hover:text-fg">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="label !text-[0.62rem]">{t.footer.company}</p>
                <ul className="mt-3 space-y-2">
                  <li>
                    <button type="button" onClick={() => setLegal('privacy')} className="text-[13px] text-mute transition-colors hover:text-fg">
                      {t.footer.privacy}
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setLegal('terms')} className="text-[13px] text-mute transition-colors hover:text-fg">
                      {t.footer.terms}
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setLegal('cookies')} className="text-[13px] text-mute transition-colors hover:text-fg">
                      {t.footer.cookies}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <p className="label !text-[0.62rem] !normal-case tracking-normal">
              © 2026 {BRAND}. {t.footer.rights}
            </p>
            <a href="#top" className="flex items-center gap-1.5 text-[12px] text-mute transition-colors hover:text-fg">
              <ArrowUp size={13} aria-hidden="true" /> {t.misc.backTop}
            </a>
          </div>
        </div>
      </footer>

      {/* ---------- Cookie ---------- */}
      {cookie === null && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-[520px] flex-col gap-3 rounded-[12px] border border-line bg-panel p-4 shadow-2xl sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-[12.5px] leading-relaxed text-mute">{t.cookie.text}</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setCookieChoice('accepted')} className="btn btn-amber !px-3 !py-1.5 text-[12px]">
              {t.cookie.accept}
            </button>
            <button type="button" onClick={() => setCookieChoice('declined')} className="btn btn-outline !px-3 !py-1.5 text-[12px]">
              {t.cookie.decline}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Legal ---------- */}
      {legal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setLegal(null)}
        >
          <div className="w-full max-w-[460px] rounded-[12px] border border-line bg-panel p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="h-card">
                {legal === 'privacy' ? t.footer.privacy : legal === 'terms' ? t.footer.terms : t.footer.cookies}
              </h2>
              <button type="button" onClick={() => setLegal(null)} aria-label={t.nav.close} className="text-mute hover:text-fg">
                <X size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <p className="body-text mt-4">
              {legal === 'privacy' ? t.footer.privacyText : legal === 'terms' ? t.footer.termsText : t.footer.cookiesText}
            </p>
            <button type="button" onClick={() => setLegal(null)} className="btn btn-outline mt-5 w-full">
              {t.nav.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
