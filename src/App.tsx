import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import './App.css'

const github = 'https://github.com/Mekarthiakhi'
const linkedin = 'https://www.linkedin.com/in/akhilesh-mekarthi-a62501227/'
const email = 'akhileshmekarthi74@gmail.com' // Existing public portfolio address; confirm before publish.

const projects = [
  { id: 'autoJobApply', number: '01', title: 'AutoApply', category: 'Full stack', tagline: 'Making job search data useful.', description: 'Application tracking dashboard with activity KPIs, status filters and a typed REST API.', stack: ['React', 'TypeScript', 'Express'], kind: 'dashboard', details: 'A React/TypeScript dashboard backed by an Express API, designed to organize application activity and funnel status.', highlights: ['Application activity and funnel metrics', 'Typed REST API and dashboard filters', 'Status-oriented job tracking'] },
  { id: 'DSA-practice-visual', number: '02', title: 'AlgoVision IDE', category: 'Full stack', tagline: 'See algorithms in action.', description: 'A code editor and visual tracing environment for learning data structures and algorithms.', stack: ['React', 'TypeScript', 'Monaco', 'Web Workers'], kind: 'algorithm', details: 'The public project combines Monaco, visual data-structure rendering and a dedicated JavaScript Worker with execution timeouts. Optional language runtimes depend on their own configured service.', highlights: ['Visual array, tree and graph states', 'Worker-based JavaScript step tracing', 'Coding practice and runtime diagnostics'] },
  { id: 'Chat-App', number: '03', title: 'Real-time chat', category: 'Backend', tagline: 'Messages in the moment.', description: 'Public and private messaging with Socket.IO and a persistent message model.', stack: ['React', 'Node.js', 'Socket.IO', 'MongoDB'], kind: 'chat', details: 'Real-time client-to-server messaging and message-type handling, including public and private Socket.IO events.', highlights: ['Public and private message channels', 'Real-time Socket.IO event flow', 'Persistent message model'] },
  { id: 'loan-app', number: '04', title: 'Loan dashboard', category: 'Frontend', tagline: 'A clearer view of repayment.', description: 'A management dashboard with sortable records, balance tracking and CSV export.', stack: ['JavaScript', 'Firebase', 'HTML / CSS'], kind: 'loan', details: 'Sortable loan records and a CSV export give users a simple way to review outstanding balances.', highlights: ['Outstanding balance tracking', 'Name, date and balance sorting', 'CSV export'] },
  { id: 'LandingPage', number: '05', title: 'Real estate landing page', category: 'Frontend', tagline: 'An immersive, responsive web experience.', description: 'A React and TypeScript landing page with scroll transitions, residence selection and a mobile-first navigation experience.', stack: ['React', 'TypeScript', 'Vite', 'CSS'], kind: 'landing', details: 'The public source includes a hero, architecture and amenities sections, residence selection, a scroll-progress indicator and responsive call-to-action components.', highlights: ['Responsive storytelling layout', 'Scroll progress and page transitions', 'Interactive residence selection'] },
] as const

type Project = (typeof projects)[number]
type Category = 'All' | Project['category']
type RepoInfo = { name: string; language: string | null; pushed_at: string | null; stargazers_count: number }
type GithubState = 'loading' | 'live' | 'fallback'
type LiveDeployment = { url: string; mode: 'embed' | 'external' | 'unavailable' | 'demo'; note: string }
const deployments: Partial<Record<Project['id'], LiveDeployment>> = {
  autoJobApply: { url:'/demos/autoapply/index.html', mode:'demo', note:'Interactive preview built from the app interface with sample data. No logins, real applications or external submissions. The original backend is currently unavailable.' },
  'Chat-App': {url:'/demos/chat/index.html',mode:'demo',note:'Interactive preview of the messaging interface with sample contacts. Messages stay in this preview; it is not connected to the multi-user server.'},
  'DSA-practice-visual': { url:'https://dsa-practice-visual.vercel.app', mode:'embed', note:'The live deployed algorithm visualizer runs inside this card. No separate page is opened when you select a project.' },
  'loan-app': { url:'https://loan-app-chi-seven.vercel.app', mode:'embed', note:'Live deployed application. It may require sign-in; open the original app to access your account.' },
  LandingPage: { url:'https://landing-page-five-mu-47.vercel.app', mode:'embed', note:'Live deployed website. For external contact or navigation, open the original site.' },
}


function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? '↗' : '→'}</span>
}

function ProjectArt({ kind }: { kind: Project['kind'] }) {
  return (
    <div className={'project-art ' + kind} aria-hidden="true">
      <div className="art-grid" />
      {kind === 'dashboard' && <div className="mock-window dashboard-window">
        <div className="window-top"><i /><i /><i /><span>Application overview</span></div>
        <div className="mock-kpis"><div><small>Activity</small><b>▥</b></div><div><small>Pipeline</small><b>↗</b></div><div><small>Progress</small><b>✓</b></div></div>
        <div className="mock-chart"><div /><div /><div /><div /><div /><div /><div /><div /></div>
        <div className="mock-caption">Dashboard · conceptual preview</div>
      </div>}
      {kind === 'algorithm' && <div className="mock-window algorithm-window">
        <div className="window-top"><i /><i /><i /><span>Algorithm visualizer</span></div>
        <div className="mock-code"><span>for (let i = 0; i &lt; n; i++)</span><span>  compare(values[i], values[i+1])</span></div>
        <div className="mock-array">{[5,2,8,1].map((value,i)=><b key={i} className={i===1?'highlight':''}>{value}</b>)}</div>
        <div className="mock-caption">Execution tracing · conceptual preview</div>
      </div>}
      {kind === 'chat' && <div className="mock-window chat-window">
        <div className="window-top"><i /><i /><i /><span>Messages</span></div>
        <div className="mock-chat"><div><b>A</b><span /><span /></div><div><b>M</b><span /><span /></div><div><b>A</b><span /></div></div>
        <div className="mock-caption">Messaging · conceptual preview</div>
      </div>}
      {kind === 'landing' && <div className="mock-window landing-window">
        <div className="window-top"><i /><i /><i /><span>Property showcase</span></div>
        <div className="landing-mock-image"><div className="building-shape"/><div className="building-shape shorter"/><div className="building-shape"/></div>
        <div className="mock-caption">Landing page · conceptual preview</div>
      </div>}
      {kind === 'loan' && <div className="mock-window loan-window">
        <div className="window-top"><i /><i /><i /><span>Repayment tracker</span></div>
        <div className="loan-rows"><div><span>RECORD</span><span>STATUS</span><span>BALANCE</span></div>{['A', 'B', 'C'].map((v, i) => <div key={v}><span>Entry {v}</span><span><i /></span><span>{'—'.repeat(i + 1)}</span></div>)}</div>
        <div className="mock-caption">Finance dashboard · conceptual preview</div>
      </div>}
    </div>
  )
}

function LiveProjectPreview({ project, onClose }: { project: Project; onClose:()=>void }) {
  const deployment = deployments[project.id]
  const [frameLoaded, setFrameLoaded] = useState(false)
  const isDemo = deployment?.mode === 'demo'
  return <div className="live-project">
    <div className="live-preview-header">
      <div><span className="panel-overline">{isDemo ? "INTERACTIVE DEMO" : "LIVE DEPLOYMENT"}</span><h4>{project.title}</h4></div>
      <div className="live-header-actions">{deployment && deployment.mode!=='unavailable' && !isDemo && <a className="button secondary live-open" href={deployment.url} target="_blank" rel="noreferrer">Open original in new tab <Arrow diagonal/></a>}<button type="button" className="live-close" aria-label={"Close live preview for "+project.title} onClick={onClose}>×</button></div>
    </div>
    {(deployment?.mode==='embed'||deployment?.mode==='demo') ? <>
      <div className="live-browser-bar"><span className="browser-lights" aria-hidden="true"><i/><i/><i/></span><span>{isDemo ? 'Sandbox · sample data' : new URL(deployment.url).hostname}</span><span className="live-label">{isDemo?'DEMO':'LIVE'}</span></div>
      <div className="live-frame-wrap">
        {!frameLoaded&&<div className="live-loading" role="status">{isDemo?'Opening interactive demo…':'Opening live deployment…'}</div>}
        <iframe title={project.title+(isDemo?' interactive demo':' live deployed application')} src={deployment.url} loading="eager" referrerPolicy="no-referrer" sandbox={isDemo?"allow-scripts":"allow-scripts allow-same-origin allow-forms"} allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'" onLoad={()=>setFrameLoaded(true)}/>
      </div>
      <p className="live-note">{deployment.note}{!isDemo&&' If the host prevents the preview or it does not load, the separate Open original link is available.'}</p>
    </> : <div className="live-unavailable">
      <span className="live-unavailable-icon" aria-hidden="true">{deployment?.mode==='external'?'↗':'○'}</span>
      <div><strong>{deployment?.mode==='external'?'Inline preview blocked by hosting policy':deployment?.mode==='unavailable'?'Deployment currently unavailable':'Live deployment URL not verified'}</strong>
      <p>{deployment?.note??'The source repository is public, but a working public hosting URL has not been established.'}</p></div>
    </div>}
    <div className="live-source-row"><a href={github+'/'+project.id} target="_blank" rel="noreferrer">View source in new tab <Arrow diagonal/></a>{deployment?.mode==='unavailable'&&<a href={deployment.url} target="_blank" rel="noreferrer">Check deployment in new tab <Arrow diagonal/></a>}</div>
  </div>
}

type CarouselState = { start: boolean; end: boolean; first: number; last: number }
function ProjectShowcase({ category, setCategory, repoInfo, githubState, onRefresh }: {
  category: Category; setCategory: (value: Category)=>void; repoInfo: Record<string,RepoInfo>; githubState: GithubState; onRefresh:()=>void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [opened,setOpened] = useState<Project['id'] | null>(null)
  const [position,setPosition] = useState<CarouselState>({ start:true,end:false,first:1,last:1 })
  const visible=projects.filter(p=>category==='All'||p.category===category)
  const updatePosition=useCallback(()=>{
    const track=trackRef.current
    if (!track) return
    const bounds=track.getBoundingClientRect()
    const cards=[...track.querySelectorAll<HTMLElement>('.project-card')]
    const indices=cards.map((card,index)=>{
      const box=card.getBoundingClientRect()
      const width=Math.min(box.right,bounds.right)-Math.max(box.left,bounds.left)
      return width >= Math.min(box.width*.45,bounds.width*.45)?index+1:0
    }).filter(Boolean)
    setPosition({start:track.scrollLeft<=3,end:track.scrollLeft>=track.scrollWidth-track.clientWidth-3,first:indices[0]??1,last:indices[indices.length-1]??1})
  },[])
  useEffect(()=>{
    const track=trackRef.current
    if (!track) return
    track.scrollTo({left:0,behavior:'auto'})
    const frame=requestAnimationFrame(updatePosition)
    const resize='ResizeObserver' in window?new ResizeObserver(updatePosition):null
    resize?.observe(track)
    window.addEventListener('resize',updatePosition)
    return()=>{cancelAnimationFrame(frame);resize?.disconnect();window.removeEventListener('resize',updatePosition)}
  },[category,updatePosition])
  useEffect(()=>{
    if (!opened) return
    const frame=requestAnimationFrame(()=>{
      const track=trackRef.current
      const panel=document.getElementById('project-panel-'+opened)
      const card=panel?.closest<HTMLElement>('.showcase-card')
      if(!panel||!track||!card) return
      const rect=card.getBoundingClientRect()
      const bounds=track.getBoundingClientRect()
      track.scrollTo({left:track.scrollLeft+rect.left-bounds.left,behavior:'auto'})
      updatePosition()
    })
    return ()=>cancelAnimationFrame(frame)
  },[opened,updatePosition])
  function move(direction: number) {
    const track=trackRef.current
    if (!track) return
    const current=track.scrollLeft
    const left=track.getBoundingClientRect().left
    const positions=[...track.querySelectorAll<HTMLElement>('.project-card')].map(card=>current+card.getBoundingClientRect().left-left)
    const target=direction>0?positions.find(value=>value>current+4)??track.scrollWidth:[...positions].reverse().find(value=>value<current-4)??0
    track.scrollTo({left:Math.min(Math.max(0,target),track.scrollWidth-track.clientWidth),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if(event.currentTarget!==event.target) return
    if(event.key==='ArrowRight'||event.key==='ArrowLeft') {event.preventDefault();move(event.key==='ArrowRight'?1:-1)}
    if(event.key==='Home'||event.key==='End') {event.preventDefault();const track=trackRef.current;track?.scrollTo({left:event.key==='Home'?0:track.scrollWidth,behavior:'auto'})}
  }
  function toggleProject(id:Project['id']) {
    if(opened!==id) {setOpened(id);return}
    setOpened(null)
    requestAnimationFrame(()=>{
      const button=trackRef.current?.querySelector<HTMLButtonElement>('[data-project="'+id+'"] .card-hit-area')
      if(button) {
        button.focus({preventScroll:true})
        button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'})
      }
    })
  }

  return <>
    <div className="work-tools">
      <div className="filters" aria-label="Filter projects">{(['All','Full stack','Backend','Frontend'] as Category[]).map(item=><button type="button" key={item} aria-pressed={item===category} onClick={()=>{setOpened(null);setCategory(item)}} className={item===category?'filter selected':'filter'}>{item}</button>)}</div>
      <div className="github-status"><span className={githubState==='live'?'status-dot':'status-dot muted'}/><span role="status">{githubState==='loading'?'Checking GitHub':githubState==='live'?'GitHub metadata available':'Curated project links'}</span><button type="button" aria-label="Refresh GitHub repository information" disabled={githubState==='loading'} onClick={onRefresh}>↻</button></div>
    </div>
    <div className="carousel-toolbar">
      <p className="carousel-hint"><span aria-hidden="true">↔</span> Swipe cards or tap for an inline preview.</p>
      <div className="carousel-nav"><span className="carousel-count" aria-live="polite">{position.first===position.last?position.first:position.first+'–'+position.last} of {visible.length}</span><button className="carousel-button" aria-label="Previous projects" type="button" onClick={()=>move(-1)} disabled={position.start}>←</button><button className="carousel-button" aria-label="Next projects" type="button" onClick={()=>move(1)} disabled={position.end}>→</button></div>
    </div>
    <div ref={trackRef} className={"project-track"+(opened?" has-open":"")} role="region" aria-label="Project showcase, scroll horizontally" tabIndex={0} onScroll={updatePosition} onKeyDown={onKey}>
      {visible.map(p=>{
        const repo=repoInfo[p.id]
        const isOpen=opened===p.id
        return <article className={'project-card showcase-card'+(isOpen?' expanded':'')} data-project={p.id} key={p.id}>
          <div className="card-overview">
            <ProjectArt kind={p.kind}/>
            <div className="project-body">
              <div className="card-overline"><span>{p.category}</span><span>{p.number}</span></div>
              <h3 id={'project-title-'+p.id}>{p.title}</h3>
              <p className="tagline">{p.tagline}</p><p>{p.description}</p>
              <ul className="tags">{p.stack.map(s=><li key={s}>{s}</li>)}</ul>
              {repo?.pushed_at&&<small className="repo-meta">GitHub · {repo.language??'Source code'} · Updated {new Intl.DateTimeFormat('en-IN',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(repo.pushed_at))}</small>}
              <div className="expand-indicator"><span>{isOpen?'Close preview':'Open inline preview'}</span><span className="expand-icon" aria-hidden="true">{isOpen?'−':'+'}</span></div>
            </div>
            <button type="button" aria-label={(isOpen?'Close preview for ':'Open inline preview for ')+p.title} aria-expanded={isOpen} aria-controls={'project-panel-'+p.id} className="card-hit-area" onClick={()=>toggleProject(p.id)}></button>
          </div>
          <div id={'project-panel-'+p.id} className="project-panel" hidden={!isOpen}>
            {isOpen&&<div className="panel-content">
              <LiveProjectPreview project={p} onClose={()=>toggleProject(p.id)}/>
              <div className="live-project-overview">
                <span className="panel-overline">PROJECT OVERVIEW</span>
                <p>{p.details}</p>
                <ul className="project-highlights">{p.highlights.map(h=><li key={h}>{h}</li>)}</ul>
              </div>
            </div>}
          </div>
        </article>
      })}
    </div>
    <div className="all-work"><a href={github+'?tab=repositories'} target="_blank" rel="noreferrer">Explore all public repositories <Arrow diagonal/></a></div>
  </>
}

function App() {
  const [category, setCategory] = useState<Category>('All')
  const [repoInfo, setRepoInfo] = useState<Record<string, RepoInfo>>({})
  const [githubState, setGithubState] = useState<GithubState>('loading')
  const [refresh, setRefresh] = useState(0)
  const [formNotice, setFormNotice] = useState('')
  const pageRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const root = pageRef.current
    if (!root || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('arrived')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.09 })
    root.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element))
    const sectionObserver = new IntersectionObserver((entries) => {
      const current = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0]
      if (current) setActive(current.target.id)
    }, { rootMargin: '-20% 0px -48% 0px', threshold: 0 })
    root.querySelectorAll('section[id]').forEach(el => sectionObserver.observe(el))
    return () => { observer.disconnect(); sectionObserver.disconnect() }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let alive = true
    setGithubState('loading')
    const timeout = window.setTimeout(() => controller.abort(), 6500)
    async function load() {
      try {
        const result = await fetch('https://api.github.com/users/Mekarthiakhi/repos?type=owner&sort=updated&per_page=100', {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        })
        if (!result.ok) throw new Error('GitHub metadata unavailable')
        const data: unknown = await result.json()
        if (!Array.isArray(data)) throw new Error('Invalid GitHub response')
        const values: Record<string, RepoInfo> = {}
        for (const p of projects) {
          const repo = data.find((item: unknown) => {
            if (!item || typeof item !== 'object') return false
            const value = item as Record<string, unknown>
            return typeof value.name === 'string' && value.name.toLowerCase() === p.id.toLowerCase() && value.private === false
          }) as Record<string, unknown> | undefined
          if (repo && typeof repo.name === 'string') {
            const pushed = typeof repo.pushed_at === 'string' && !Number.isNaN(Date.parse(repo.pushed_at)) ? repo.pushed_at : null
            values[p.id] = { name: repo.name, language: typeof repo.language === 'string' ? repo.language : null, pushed_at: pushed, stargazers_count: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0 }
          }
        }
        if (alive) { setRepoInfo(values); setGithubState(Object.keys(values).length ? 'live' : 'fallback') }
      } catch {
        if (alive) { setRepoInfo({}); setGithubState('fallback') }
      } finally { window.clearTimeout(timeout) }
    }
    void load()
    return () => { alive = false; window.clearTimeout(timeout); controller.abort() }
  }, [refresh])

  function composeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const name = String(values.get('name') ?? '').trim()
    const reply = String(values.get('email') ?? '').trim()
    const message = String(values.get('message') ?? '').trim()
    if (!name || !reply || !message) { setFormNotice('Please complete all fields.'); return }
    const subject = encodeURIComponent('Portfolio enquiry from ' + name)
    const body = encodeURIComponent('Name: ' + name + '\nEmail: ' + reply + '\n\n' + message)
    setFormNotice('Opening your email app. Review and send the message there; nothing has been submitted yet.')
    window.location.href = 'mailto:' + email + '?subject=' + subject + '&body=' + body
  }

  return (
    <div ref={pageRef} className="site" id="top">
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="header">
        <div className="shell nav-wrap">
          <a className="brand" href="#home" aria-label="Akhilesh Mekarthi home"><span className="brand-mark">am<span>.</span></span><span className="brand-name">Akhilesh <b>Mekarthi</b></span></a>
          <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span></button>
          <nav id="main-navigation" className={menuOpen ? 'nav open' : 'nav'} aria-label="Primary">
            {[['home','Home'],['work','Work'],['experience','Experience'],['skills','Skills']].map(([id,label]) => <a key={id} href={'#'+id} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined} onClick={() => { setMenuOpen(false); setActive(id) }}>{label}</a>)}
            <a href="#contact" className="mobile-contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>
          <a href="#contact" className="nav-cta">Let's connect <Arrow diagonal /></a>
        </div>
      </header>
      <main id="main">
        <section id="home" className="hero shell">
          <div className="hero-copy">
            <div className="eyebrow hero-kicker"><span className="status-dot"/> FULL-STACK DEVELOPER <span className="divider"/> HYDERABAD, INDIA</div>
            <h1>Building software<br className="desktop-break"/> that <em>works.</em></h1>
            <p className="intro">I'm <strong>Akhilesh Mekarthi</strong>. I build reliable web applications, REST APIs and healthcare workflows that simplify the work people do every day.</p>
            <div className="cta-row">
              <a className="button primary" href="#work">Explore my work <Arrow /></a>
              <a className="button secondary" href={github} target="_blank" rel="noreferrer">GitHub <Arrow diagonal /></a>
            </div>
            <div className="stack-inline"><span>React</span><span>TypeScript</span><span>Node.js</span><span>SQL</span></div>
          </div>
          <div className="hero-visual">
            <div className="portrait-panel">
              <span className="panel-label"><span className="status-dot"/> ENGINEERING WITH PURPOSE</span>
              <div className="portrait-halo"/>
              <div className="portrait-frame"><img src="/akki.png" alt="Akhilesh Mekarthi" width="640" height="640" /></div>
              <div className="portrait-caption"><span>AKHILESH MEKARTHI</span><strong>Code. Care. Impact.</strong></div>

            </div>
            <div className="float-card"><span className="float-icon" aria-hidden="true">✳</span><div><strong>People-first software</strong><small>From interface to API</small></div></div>
          </div>
        </section>
        <div className="shell impact-strip" data-reveal>
          <div className="impact"><span className="metric">3<span> yrs</span></span><div>Software development<br/><small>Frontend &amp; backend</small></div></div>
          <div className="impact"><span className="metric">40<span>%</span></span><div>Less manual billing effort<br/><small>Medicover experience</small></div></div>
          <div className="impact"><span className="metric">30<span>%</span></span><div>API response improvement<br/><small>Database optimisation</small></div></div>
        </div>
        <section className="shell section" id="work">
          <div className="section-head" data-reveal><div><div className="eyebrow section-label"><span>01</span> SELECTED WORK</div><h2>Ideas, built into <em>products.</em></h2></div><p>Public projects that show how I approach interfaces, APIs and data.</p></div>
          <ProjectShowcase category={category} setCategory={setCategory} repoInfo={repoInfo} githubState={githubState} onRefresh={()=>setRefresh(v=>v+1)}/>
        </section>
        <section className="experience-section" id="experience">
          <div className="shell section experience-grid">
            <div data-reveal><div className="eyebrow section-label"><span>02</span> EXPERIENCE</div><h2>Tech that makes<br/>work <em>simpler.</em></h2><p className="section-description">I enjoy the intersection of thoughtful user experience and dependable backend systems, especially for healthcare teams.</p><a className="text-link" href="#contact">Let's talk about your project <Arrow /></a></div>
            <div className="experience-cards" data-reveal>
              <article className="exp-card"><div className="exp-icon" aria-hidden="true">✚</div><div><span className="eyebrow">HEALTHCARE SOFTWARE</span><h3>Software Developer</h3><p className="company">Medicover Hospitals · Hyderabad</p><ul><li>Developed hospital dashboards, REST APIs and billing automation.</li><li>Optimised MySQL queries, indexes and schemas.</li><li>Contributed to legacy PHP migration and Node.js services, FCM background workers and retries.</li></ul></div></article>
              <article className="exp-card"><div className="exp-icon" aria-hidden="true">◎</div><div><span className="eyebrow">RECENT ENGINEERING FOCUS</span><h3>Hospital workflows &amp; platform</h3><p>Developing electronic medical record workflows and database-per-tenant architecture, with a focus on tenant isolation, workflow reliability and clear staff interfaces.</p></div></article>
              <article className="exp-card"><div className="exp-icon" aria-hidden="true">⌘</div><div><span className="eyebrow">EDUCATION</span><h3>B.Tech, Computer Science &amp; Engineering</h3><p className="company">Chandigarh University · 2023</p></div></article>
            </div>
          </div>
        </section>
        <section className="shell section" id="skills">
          <div className="section-head" data-reveal><div><div className="eyebrow section-label"><span>03</span> TOOLKIT</div><h2>Built for <em>the full stack.</em></h2></div><p>The tools I use to solve real problems, from the browser through the database.</p></div>
          <div className="skills-grid">
            {[
              { icon: '⌘', title: 'Frontend', detail:'Accessible, responsive interfaces', list:['React','JavaScript','TypeScript','HTML / CSS','Redux','Tailwind CSS'] },
              { icon: '{ }', title: 'Backend', detail:'Reliable services and integration', list:['Node.js','Express','PHP','REST APIs','Webhooks','Background jobs'] },
              { icon: '▤', title: 'Data', detail:'Storage and query performance', list:['PostgreSQL','MySQL','SQL','MongoDB','Firebase','Indexing'] },
              { icon: '↗', title: 'Delivery', detail:'Building, testing and shipping', list:['Git','GitHub Actions','Docker','Vercel','Code review','Debugging'] },
            ].map(s => <article className="skill-card" data-reveal key={s.title}><div className="skill-icon" aria-hidden="true">{s.icon}</div><h3>{s.title}</h3><p>{s.detail}</p><ul className="tags">{s.list.map(t => <li key={t}>{t}</li>)}</ul></article>)}
          </div>
        </section>
        <section className="contact-section" id="contact">
          <div className="shell contact-grid">
            <div data-reveal><div className="eyebrow section-label light"><span>04</span> CONTACT</div><h2>Let's build<br/>something <em>useful.</em></h2><p>Open to remote full-stack and frontend opportunities, collaborations and meaningful projects.</p><div className="contact-links"><a href={'mailto:'+email}>Email me <Arrow diagonal/></a><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow diagonal/></a><a href={github} target="_blank" rel="noreferrer">GitHub <Arrow diagonal/></a></div><p className="location"><span className="status-dot"/> Based in Hyderabad, India</p></div>
            <form className="contact-form" onSubmit={composeEmail}><h3>Start a conversation</h3><p>Write a note and open it in your email app.</p><label>Your name<input name="name" autoComplete="name" required maxLength={100} placeholder="Jane Smith" /></label><label>Your email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="jane@example.com" /></label><label>Your message<textarea name="message" required maxLength={1600} rows={4} placeholder="Tell me a little about your project…" /></label><button type="submit" className="button primary">Compose email <Arrow /></button>{formNotice && <p role="status" className="form-notice">{formNotice}</p>}</form>
          </div>
        </section>
      </main>
      <footer className="shell footer"><a className="brand" href="#top"><span className="brand-mark">am<span>.</span></span><span>Akhilesh Mekarthi</span></a><p>Designed for people. Built with React &amp; TypeScript.</p><a href="#top">Back to top ↑</a></footer>
    </div>
  )
}

export default App
