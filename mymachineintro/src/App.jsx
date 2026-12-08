import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/* ---------- small helpers ---------- */
const Reveal = ({ children, delay = 0, y = 24, as = 'div', ...rest }) => {
  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}

/* animated counter for the hero telemetry panel */
function useTick(base, spread, step = 1400) {
  const [v, setV] = useState(base)
  useEffect(() => {
    const id = setInterval(() => {
      setV(base + Math.round((Math.random() - 0.5) * spread))
    }, step)
    return () => clearInterval(id)
  }, [base, spread, step])
  return v
}

/* ---------- data ---------- */
const ICONS = {
  layers: 'M12 2 2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5',
  wrench: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  signal: 'M5 12.55a11 11 0 0 1 14.08 0 M1.42 9a16 16 0 0 1 21.16 0 M8.53 16.11a6 6 0 0 1 6.95 0 M12 20h.01',
  package: 'M16.5 9.4 7.5 4.21 M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.27 6.96 12 12.01l8.73-5.05 M12 22.08V12',
  clipboard: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4',
}

const Icon = ({ d }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.split(' M').map((seg, i) => <path key={i} d={(i ? 'M' : '') + seg} />)}
  </svg>
)

const MODULES = [
  {
    ic: 'layers', no: '01', name: 'Fleet & Assets',
    desc: 'A single register for every machine you own — from a cutter-suction dredger to a hand-held survey instrument.',
    points: ['Asset register & classification', 'Fleet map with live positions', 'Documents & certificates'],
    detail: {
      overview: 'One source of truth for every asset in the group. Register each machine once — with its code, serial, make, model, year and value — then classify it into a category, type and sub-type so the whole fleet stays searchable and filterable.',
      capabilities: [
        { name: 'Asset register', desc: 'Unique asset codes, serial numbers, make/model, build year, purchase value and current status.' },
        { name: 'Classification tree', desc: 'Category → Type → Sub-Type hierarchy so dredgers, excavators and instruments are all organised consistently.' },
        { name: 'Fleet map', desc: 'See every tracked asset on a live map with its latest GPS position.' },
        { name: 'Documents & certificates', desc: 'Attach manuals, certificates and photos to each machine, with a responsible person assigned.' },
        { name: 'Multi-company scope', desc: 'Assets are scoped per company, so each business in the group sees only its own fleet.' },
      ],
    },
  },
  {
    ic: 'wrench', no: '02', name: 'Maintenance',
    desc: 'Jobs, procedures, schedules and work orders with full history — planned and breakdown, in one chain of custody.',
    points: ['Running-hours & calendar plans', 'Work orders & procedures', 'Complete service history'],
    detail: {
      overview: 'Plan every service before it falls due and record every job after it is done. Build a library of maintenance jobs with procedures, tools and spares, schedule them by running hours or calendar, and track each work order from raise to completion.',
      capabilities: [
        { name: 'Job library', desc: 'Reusable maintenance jobs with step-by-step procedures, required tools and spare parts.' },
        { name: 'Flexible schedules', desc: 'Trigger work by running hours, days/weeks/months, or condition-based thresholds.' },
        { name: 'Work orders', desc: 'Assign, prioritise, attach photos, record completion reports and capture spare usage.' },
        { name: 'Maintenance history', desc: 'A complete, auditable record of every service for reliability analysis.' },
        { name: 'Breakdown logging', desc: 'Capture failures and breakdowns so planned work and reactive work live side by side.' },
      ],
    },
  },
  {
    ic: 'signal', no: '03', name: 'IoT & Tracking',
    desc: 'Ingest live telemetry from on-board devices and turn it into alerts the right people actually see.',
    points: ['GPS, fuel & engine hours', 'Open ingest endpoint', 'Threshold alert rules'],
    detail: {
      overview: 'Bring every machine online. Register on-board devices, stream their readings into one endpoint, and watch temperature, fuel, engine hours and position in real time — with alert rules that notify the right role the moment a threshold is crossed.',
      capabilities: [
        { name: 'Device registry', desc: 'Register each on-board controller and link it to its machine.' },
        { name: 'Open ingest endpoint', desc: 'Devices POST readings straight to My Machine — no agent, no middleware.' },
        { name: 'GPS & fuel tracking', desc: 'Live positions on the fleet map plus fuel burn and consumption cost.' },
        { name: 'Engine hours', desc: 'Automatic running-hours capture that feeds maintenance schedules.' },
        { name: 'Alert rules', desc: 'Set thresholds on any signal and route notifications to the right role.' },
      ],
    },
  },
  {
    ic: 'package', no: '04', name: 'Spare Parts',
    desc: 'Stock levels, suppliers and transactions with low-stock alerts and auto-consumption on job completion.',
    points: ['Inventory & suppliers', 'Low-stock alerts', 'Auto-consume on close'],
    detail: {
      overview: 'Keep the right parts on the shelf and never over-order. Track stock levels and suppliers, record every transaction in and out, and let spares be consumed automatically when a work order is completed.',
      capabilities: [
        { name: 'Inventory', desc: 'Live stock levels per part, with location and minimum-stock thresholds.' },
        { name: 'Suppliers', desc: 'Supplier records with parts, pricing and purchase history.' },
        { name: 'Transactions', desc: 'Every stock movement logged — issue, receipt and adjustment.' },
        { name: 'Low-stock alerts', desc: 'Get warned before a critical part runs out.' },
        { name: 'Auto-consumption', desc: 'Parts used on a work order are deducted from stock on completion.' },
      ],
    },
  },
  {
    ic: 'clipboard', no: '05', name: 'Operations',
    desc: 'Assign assets to projects and operators, then measure utilisation and downtime against the plan.',
    points: ['Projects & allocation', 'Operator assignment', 'Utilisation & downtime'],
    detail: {
      overview: 'Put the right machine and the right operator on the right job — then measure how it actually performed. Allocate assets to projects, assign operators by shift, and track utilisation and downtime so you know what every machine earned its keep on.',
      capabilities: [
        { name: 'Projects', desc: 'Define sites and projects that assets and people are assigned to.' },
        { name: 'Asset allocation', desc: 'Move machines between projects and see what is deployed where.' },
        { name: 'Operator assignment', desc: 'Assign operators to machines by day or night shift.' },
        { name: 'Utilisation', desc: 'Track working vs idle hours against the plan.' },
        { name: 'Downtime', desc: 'Log and categorise downtime to find your worst offenders.' },
      ],
    },
  },
  {
    ic: 'shield', no: '06', name: 'Compliance',
    desc: 'Certificates, inspection checklists and records — so audits and surveys never catch you cold.',
    points: ['Certificate tracking', 'Inspection checklists', 'Audit-ready records'],
    detail: {
      overview: 'Stay survey-ready all year. Track every certificate and its expiry, run inspection checklists, and keep audit-ready records so nothing lapses and no survey catches you off guard.',
      capabilities: [
        { name: 'Certificate tracking', desc: 'Asset and vessel certificates with issue and expiry dates.' },
        { name: 'Expiry alerts', desc: 'Early warnings before a certificate or inspection lapses.' },
        { name: 'Inspection checklists', desc: 'Standardised checklists completed against each asset.' },
        { name: 'Compliance records', desc: 'A durable record of every inspection and its outcome.' },
        { name: 'Audit-ready exports', desc: 'Pull the evidence a surveyor or auditor needs in minutes.' },
      ],
    },
  },
]

const FLOW = [
  { n: '1', pin: 'connect', h: 'Register the machine', p: 'Add the asset and classify it — category, type, sub-type — in seconds.' },
  { n: '2', pin: 'stream', h: 'Wire up telemetry', p: 'Point the on-board device at one open ingest endpoint. Data lands instantly.' },
  { n: '3', pin: 'plan', h: 'Schedule the work', p: 'By running hours, by calendar, or by condition. The system watches the clock.' },
  { n: '4', pin: 'act', h: 'Close the loop', p: 'Raise work orders, consume spares, log history — ready for the next survey.' },
]

const CATEGORIES = ['Dredging & Marine', 'Earthmoving', 'Cranes & Lifting', 'HDPE Welding', 'Construction Plant', 'Survey & Support']

const CLIENTS = [
  { name: 'MEKA', logo: '/clients/meka.png' },
  { name: 'MEKA Infra', logo: '/clients/meka-infra.png' },
  { name: 'MEKA Dredging', logo: '/clients/meka-dredging.png' },
  { name: 'MEKA Realty', logo: '/clients/meka-realty.png' },
  { name: 'MEKA Heavy Engineering', logo: '/clients/meka-heavy.png' },
  { name: 'MEKA Consultants', logo: '/clients/meka-consultants.png' },
  { name: 'Amma Lines', logo: '/clients/amma-lines.png' },
  { name: 'India Ports', logo: '/clients/india-ports.png' },
  { name: 'Viraj', logo: '/clients/viraj.png' },
  { name: 'Infra Junction', logo: '/infra-junction-logo.svg' },
]
/* OEM makes actually operated across the fleet (factual). */
const OEMS = ['Caterpillar', 'Komatsu', 'Volvo', 'IHC Holland', 'Tata Hitachi', 'Larsen & Toubro', 'Atlas Copco', 'Liebherr']

const PROJECTS = [
  { tag: 'Dredging', title: 'Capital & maintenance dredging', body: 'Cutter-suction and backhoe fleets kept on-hours with scheduled servicing and live vibration checks.', stat: '12', unit: 'dredgers tracked' },
  { tag: 'Marine', title: 'Port & nearshore construction', body: 'Barges, tugs and crawler cranes coordinated across berths with allocation and downtime logging.', stat: '40+', unit: 'marine assets' },
  { tag: 'Pipeline', title: 'HDPE pipeline laying', body: 'Butt-fusion welders and support plant scheduled job-by-job, with spares consumed on completion.', stat: '2600', unit: 'mm max weld dia' },
]

/* Illustrative quotes — replace with real, attributed testimonials before launch. */
const QUOTES = [
  { q: 'Every machine is on one maintenance clock now. We stopped finding out about a service when it was already overdue.', who: 'Fleet Manager', role: 'Dredging Division' },
  { q: 'Telemetry lands in one place and the alerts reach the right engineer. Breakdowns are planned work now, not surprises.', who: 'Chief Engineer', role: 'Marine Operations' },
]

export default function App() {
  const online = useTick(126, 2)
  const msgs = useTick(48, 14)
  const load = useTick(62, 8)
  const bars = [38, 52, 44, 68, 59, 73, 48, 61, 55, 80, 66, 72]
  const temp = useTick(78, 5)
  const rpm = useTick(1450, 70)
  const fuel = useTick(64, 4)
  const vib = useTick(2, 1, 1700)
  const wave = [30, 46, 38, 60, 52, 72, 64, 58, 80, 70, 62, 76, 54, 68]

  // Theme: dark by default. ?theme=light|dark forces it; otherwise remembered choice.
  const [light, setLight] = useState(false)
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('theme')
    let saved = null
    try { saved = localStorage.getItem('mm-theme') } catch {}
    if (param === 'light' || param === 'dark') setLight(param === 'light')
    else if (saved) setLight(saved === 'light')
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('theme-light', light)
    try { localStorage.setItem('mm-theme', light ? 'light' : 'dark') } catch {}
  }, [light])

  const [active, setActive] = useState(null) // open module detail
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setActive(null) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = active !== null ? 'hidden' : ''
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [active])
  const m = active !== null ? MODULES[active] : null

  return (
    <>
      {/* MODULE DETAIL MODAL */}
      {m && (
        <div className="modal-backdrop" onClick={() => setActive(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <button className="modal-x" onClick={() => setActive(null)} aria-label="Close">✕</button>
            <div className="modal-head">
              <span className="modal-ic"><Icon d={ICONS[m.ic]} /></span>
              <div>
                <span className="modal-no">Module {m.no}</span>
                <h3>{m.name}</h3>
              </div>
            </div>
            <p className="modal-overview">{m.detail.overview}</p>
            <div className="modal-caps-label">What's inside</div>
            <div className="modal-caps">
              {m.detail.capabilities.map(c => (
                <div className="cap" key={c.name}>
                  <b>{c.name}</b>
                  <span>{c.desc}</span>
                </div>
              ))}
            </div>
            <div className="modal-foot">
              <a className="btn btn-primary" href="http://localhost:3001" target="_blank" rel="noreferrer">Open in console →</a>
              <button className="btn btn-ghost" type="button" onClick={() => setActive(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* NAV */}
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="#top">
            <img className="brand-logo" src="/mymachine-logo.webp" alt="MyMachine.in — Heavy Equipment Marketplace" />
          </a>
          <nav className="nav-links">
            <a href="#platform">Platform</a>
            <a href="#clients">Clients</a>
          </nav>
          <div className="nav-cta">
            <button className="theme-toggle" type="button" onClick={() => setLight(v => !v)} title={light ? 'Switch to dark' : 'Switch to light'} aria-label="Toggle theme">
              {light
                ? <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
                : <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              }
            </button>
            <a className="btn btn-ghost" href="http://localhost:3001" target="_blank" rel="noreferrer">Sign in</a>
            <a className="btn btn-primary" href="#start">Open console</a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="top">
        <div className="wrap hero-grid">
          <div>
            <motion.div className="tag-row"
              initial="hide" animate="show"
              variants={{ show: { transition: { staggerChildren: 0.08 } } }}>
              {[
                <span className="chip live" key="l"><b />Fleet online</span>,
                <span className="chip" key="1">Heavy equipment</span>,
                <span className="chip" key="2">Marine · Construction</span>,
              ].map((c, i) => (
                <motion.span key={i} variants={{ hide: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>{c}</motion.span>
              ))}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
              Run heavy iron<br />
              <span className="amber">like it</span> <span className="outline">never</span><br />
              breaks down.
            </motion.h1>

            <motion.p className="hero-sub"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 0.7 }}>
              <b>My Machine</b> is the maintenance &amp; asset platform for heavy fleets.
              Telemetry, work orders, spares and uptime — in one system.
            </motion.p>

            <motion.div className="hero-actions"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}>
              <a className="btn btn-primary" href="#start">Open the console →</a>
              <a className="btn btn-ghost" href="#platform">See the platform</a>
            </motion.div>

            <motion.div className="hero-meta"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.6 }}>
              <span>Role-based access</span>
              <span>Multi-tenant</span>
              <span>Audit logging</span>
            </motion.div>
          </div>

          {/* control panel */}
          <motion.div className="panel"
            initial={{ opacity: 0, scale: 0.96, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <div className="panel-top">
              <span>FLEET&nbsp;·&nbsp;CONTROL&nbsp;ROOM</span>
              <span className="panel-dots"><i /><i /><i /></span>
            </div>
            <div className="panel-body">
              <div className="readout">
                <div className="cell">
                  <div className="k">Assets online</div>
                  <div className="v signal">{online}<span style={{ fontSize: 18, color: 'var(--text-faint)' }}>/126</span></div>
                  <div className="u">all classes reporting</div>
                </div>
                <div className="cell">
                  <div className="k">Telemetry</div>
                  <div className="v amber">{msgs}k</div>
                  <div className="u">msgs / min ingested</div>
                </div>
              </div>

              <div className="cell" style={{ border: '1px solid var(--line)', borderRadius: 4, background: 'var(--bg-2)' }}>
                <div className="k">Fleet load · last 12h</div>
                <div className="bars">
                  {bars.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
                </div>
                <div className="u">avg {load}% utilisation</div>
              </div>

              <div className="ticker-row">
                <span>WO-2291 · Main engine 500h service</span>
                <span className="ok">● due</span>
              </div>
              <div className="ticker-row">
                <span>CSD MEKA-2 · vibration nominal</span>
                <span className="ok">● ok</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CATEGORY STRIP */}
      <div className="strip">
        <div className="strip-inner">
          {[...CATEGORIES, ...CATEGORIES].map((c, i) => <span key={i}>{c}</span>)}
        </div>
      </div>

      {/* STATS */}
      <section style={{ paddingTop: 72 }}>
        <div className="wrap">
          <Reveal>
            <div className="stats-grid">
              {[
                ['126', '', 'Machines managed'],
                ['6', '', 'Equipment classes'],
                ['10', '', 'Operational roles'],
                ['24', '/7', 'Live telemetry'],
              ].map(([n, u, l], i) => (
                <div className="stat" key={i}>
                  <div className="n">{n}<span className="u">{u}</span></div>
                  <div className="l">{l}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CLIENTS + OEM */}
      <section id="clients" style={{ paddingTop: 64, paddingBottom: 64 }}>
        <div className="wrap">
          <Reveal className="clients">
            <span className="eyebrow">Our clients</span>
            <h3 className="clients-h">The companies that run their fleets on My Machine.</h3>
            <div className="client-carousel">
              <div className="client-track">
                {[...CLIENTS, ...CLIENTS].map((c, i) => (
                  <span className="client-tile" key={i} title={c.name}>
                    <img src={c.logo} alt={c.name} loading="lazy" />
                  </span>
                ))}
              </div>
            </div>
            <div className="oem-line">
              <span className="oem-label">Runs the brands already in your yard</span>
              <div className="oem-wall">
                {OEMS.map((o, i) => <span className="oem-tile" key={i}>{o}</span>)}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PLATFORM / MODULES */}
      <section id="platform">
        <div className="wrap">
          <Reveal className="section-head">
            <span className="eyebrow">The platform</span>
            <h2>Everything a maintenance team actually needs — and nothing it doesn't.</h2>
            <p>Six connected modules that take a machine from the day it arrives on site to the day it's retired.</p>
          </Reveal>
          <div className="mod-grid">
            {MODULES.map((m, i) => (
              <Reveal className="mod" key={m.no} delay={(i % 3) * 0.08}>
                <div className="mod-head">
                  <span className="mod-ic"><Icon d={ICONS[m.ic]} /></span>
                  <span className="mod-no">{m.no}</span>
                </div>
                <h3>{m.name}</h3>
                <p>{m.desc}</p>
                <ul className="mod-feats">
                  {m.points.map(t => <li key={t}>{t}</li>)}
                </ul>
                <button className="mod-link" type="button" onClick={() => setActive(i)}>
                  Explore module <span className="arr">→</span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="start">
        <div className="wrap">
          <Reveal className="cta">
            <h2>Stop guessing.<br /><span className="amber">Start running.</span></h2>
            <p>Open the My Machine console and put your whole fleet on one maintenance clock.</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="http://localhost:3001" target="_blank" rel="noreferrer">Open console →</a>
              <a className="btn btn-ghost" href="#platform">Explore modules</a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <a className="brand" href="#top">
                <img className="brand-logo foot-brand-logo" src="/mymachine-logo.webp" alt="MyMachine.in — Heavy Equipment Marketplace" />
              </a>
              <p className="foot-note">Planned maintenance and asset management for heavy equipment, marine and construction fleets.</p>
            </div>
            <div className="foot-cols">
              <div className="foot-col">
                <h5>Platform</h5>
                <a href="#platform">Fleet &amp; Assets</a>
                <a href="#platform">Maintenance</a>
                <a href="#telemetry">IoT &amp; Tracking</a>
                <a href="#platform">Spare Parts</a>
              </div>
              <div className="foot-col">
                <h5>Company</h5>
                <a href="#fleet">The fleet</a>
                <a href="#how">How it works</a>
                <a href="http://localhost:3001" target="_blank" rel="noreferrer">Console</a>
              </div>
            </div>
          </div>
          <div className="foot-bottom">
            <span className="made-by">
              © {new Date().getFullYear()} My Machine ·
              <a className="made-link" href="http://bariumsodium.com/" target="_blank" rel="noreferrer noopener" title="Made by Barium Sodium">
                <span className="pt-tile ba"><i>56</i>Ba</span>
                <span className="pt-tile na"><i>11</i>Na</span>
                <span className="made-text"><em>Barium Sodium</em> <b>बना</b></span>
              </a>
            </span>
            <span>BUILT FOR MACHINES THAT WORK FOR A LIVING</span>
          </div>
        </div>
      </footer>
    </>
  )
}
