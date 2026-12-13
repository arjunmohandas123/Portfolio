// Vercel Analytics
window.va = window.va || function(){(window.vaq=window.vaq||[]).push(arguments)};

// Mobile menu
function toggleMenu(){document.getElementById('mobileMenu').classList.toggle('open')}
function closeMenu(){document.getElementById('mobileMenu').classList.remove('open')}
document.addEventListener('click',e=>{
  if(!e.target.closest('nav')&&!e.target.closest('#mobileMenu'))closeMenu()
});

// Mark active nav link
(function(){
  const page = location.pathname.split('/').pop() || 'index.html'
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a=>{
    const href = a.getAttribute('href')
    if(href===page||(page===''&&href==='index.html')) a.classList.add('active')
  })
})();


// ═══════════════════════════════════════════════════
// EFFECTS: scroll progress, reveals, counters, bars,
// card spotlight/tilt, magnetic buttons, cursor glow,
// hero particle network, smooth page transitions
// ═══════════════════════════════════════════════════
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s))
  const ready = fn => document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', fn) : fn()

  ready(function(){

    /* 1. scroll progress bar + nav shadow */
    const bar = document.createElement('div')
    bar.className = 'scroll-progress'
    document.body.appendChild(bar)
    const nav = document.querySelector('nav')
    let queued = false
    const update = () => {
      const h = document.documentElement.scrollHeight - innerHeight
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(scrollY / h, 1) : 0) + ')'
      if (nav) nav.classList.toggle('scrolled', scrollY > 8)
      queued = false
    }
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update) } }, { passive: true })
    update()

    /* 2. card spotlight (+ gentle tilt on small cards) */
    $$('.card:not(.card-flat)').forEach(c => {
      const tilt = fine && !reduce && c.matches('.cert-card,.stat-box,.lang-card')
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
        c.style.setProperty('--mx', x + 'px')
        c.style.setProperty('--my', y + 'px')
        if (tilt) c.style.transform = 'perspective(900px) rotateX(' + ((.5 - y / r.height) * 5) + 'deg) rotateY(' + ((x / r.width - .5) * 5) + 'deg) translateY(-3px)'
      })
      c.addEventListener('mouseleave', () => { c.style.transform = '' })
    })

    /* 3. page transitions between pages */
    if (!reduce) {
      document.addEventListener('click', e => {
        const a = e.target.closest && e.target.closest('a')
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const h = a.getAttribute('href')
        if (!h || h[0] === '#' || /^(mailto:|tel:)/.test(h) || a.target === '_blank' || a.hasAttribute('download')) return
        const u = new URL(a.href, location.href)
        if (u.origin !== location.origin || u.pathname === location.pathname) return
        e.preventDefault()
        document.body.classList.add('leaving')
        setTimeout(() => { location.href = u.href }, 200)
      })
      addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('leaving') })
    }

    if (reduce) return   // everything below is motion-only

    /* 4. scroll reveal with stagger */
    if ('IntersectionObserver' in window) {
      let els = $$('.sec-eyebrow,.sec-heading,.sec-sub,.card,.tl-item,.skill-block,.tool-tag,.divider')
        .filter(e => !e.closest('.hero,.page-band'))
      els = els.filter(e => !els.some(o => o !== e && o.contains(e)))
      els.forEach(e => e.classList.add('reveal'))
      const io = new IntersectionObserver(entries => {
        entries.filter(x => x.isIntersecting)
          .sort((a, b) => (a.target.compareDocumentPosition(b.target) & 2) ? 1 : -1)
          .forEach((x, i) => {
            x.target.style.setProperty('--d', Math.min(i * .08, .4) + 's')
            x.target.classList.add('in')
            io.unobserve(x.target)
          })
      }, { threshold: .12, rootMargin: '0px 0px -40px 0px' })
      els.forEach(e => io.observe(e))

      /* timeline line draws in */
      const tio = new IntersectionObserver(es => es.forEach(x => {
        if (x.isIntersecting) { x.target.classList.add('in'); tio.unobserve(x.target) }
      }), { threshold: .05 })
      $$('.timeline').forEach(t => tio.observe(t))

      /* skill / language bars fill when scrolled into view */
      const bio = new IntersectionObserver(es => es.forEach((x, i) => {
        if (!x.isIntersecting) return
        const f = x.target._fill
        f.style.transitionDelay = (i * .06) + 's'
        requestAnimationFrame(() => { f.style.width = f.dataset.w })
        bio.unobserve(x.target)
      }), { threshold: .3 })
      $$('.bar-fill,.lang-bar-fill').forEach(f => {
        f.dataset.w = f.style.width
        f.style.width = '0%'
        f.parentElement._fill = f
        bio.observe(f.parentElement)
      })

      /* number count-up */
      const cio = new IntersectionObserver(es => es.forEach(x => {
        if (!x.isIntersecting) return
        const el = x.target, end = el._end, suf = el._suf, t0 = performance.now(), dur = 1300
        const step = t => {
          const p = Math.min((t - t0) / dur, 1), v = 1 - Math.pow(1 - p, 3)
          el.textContent = Math.round(end * v) + suf
          if (p < 1) requestAnimationFrame(step)
        }
        setTimeout(() => requestAnimationFrame(step), 350)
        cio.unobserve(el)
      }), { threshold: .6 })
      $$('.meta-num,.stat-num').forEach(el => {
        const m = el.textContent.trim().match(/^(\d+)(\D*)$/)
        if (!m) return
        el._end = +m[1]; el._suf = m[2]
        el.textContent = '0' + m[2]
        cio.observe(el)
      })
    }

    /* 5. magnetic hero buttons */
    if (fine) {
      $$('.hero-btns .btn').forEach(b => {
        b.addEventListener('mousemove', e => {
          const r = b.getBoundingClientRect()
          b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3) + 'px)'
        })
        b.addEventListener('mouseleave', () => { b.style.transform = '' })
      })

      /* 6. soft glow that follows the cursor */
      const g = document.createElement('div')
      g.className = 'cursor-glow'
      document.body.appendChild(g)
      let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty
      addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; g.style.opacity = 1 }, { passive: true })
      document.documentElement.addEventListener('mouseleave', () => { g.style.opacity = 0 })
      ;(function loop(){
        x += (tx - x) * .12; y += (ty - y) * .12
        g.style.transform = 'translate(' + (x - 210) + 'px,' + (y - 210) + 'px)'
        requestAnimationFrame(loop)
      })()
    }

    /* 7. hero particle network (home page) */
    const hero = document.querySelector('.hero')
    if (hero) {
      const cv = document.createElement('canvas')
      cv.className = 'hero-canvas'
      hero.prepend(cv)
      const ctx = cv.getContext('2d')
      let W = 0, H = 0, pts = [], raf = 0, visible = true
      const mouse = { x: -999, y: -999 }
      const size = () => {
        const dpr = Math.min(devicePixelRatio || 1, 2), r = hero.getBoundingClientRect()
        W = r.width; H = r.height
        cv.width = W * dpr; cv.height = H * dpr
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        const n = Math.min(Math.round(W * H / 16000), innerWidth < 768 ? 26 : 80)
        pts = Array.from({ length: n }, () => ({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
          r: Math.random() * 1.5 + 1
        }))
      }
      size()
      addEventListener('resize', size)
      hero.addEventListener('mousemove', e => {
        const r = hero.getBoundingClientRect()
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top
      })
      hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999 })
      const draw = () => {
        if (!visible) { raf = 0; return }
        ctx.clearRect(0, 0, W, H)
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy
          if (p.x < 0 || p.x > W) p.vx *= -1
          if (p.y < 0 || p.y > H) p.vy *= -1
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy)
          if (d < 110 && d > 0) { p.x += dx / d * 1.1; p.y += dy / d * 1.1 }
        }
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i]
          for (let j = i + 1; j < pts.length; j++) {
            const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y)
            if (d < 125) {
              ctx.strokeStyle = 'rgba(35,83,232,' + ((1 - d / 125) * .2) + ')'
              ctx.lineWidth = 1
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
            }
          }
          const md = Math.hypot(a.x - mouse.x, a.y - mouse.y)
          if (md < 160) {
            ctx.strokeStyle = 'rgba(35,83,232,' + ((1 - md / 160) * .38) + ')'
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke()
          }
          ctx.fillStyle = 'rgba(35,83,232,.42)'
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill()
        }
        raf = requestAnimationFrame(draw)
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => {
          visible = es[0].isIntersecting
          if (visible && !raf) draw()
        }).observe(hero)
      }
      draw()
    }
  })
})()
