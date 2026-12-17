import { useState, useRef, useEffect } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import {
  Phone,
  ArrowUpRight,
  Instagram,
  MapPin,
  Landmark,
  CalendarDays,
  Star,
  GraduationCap,
  MonitorCheck,
  Menu,
  X,
  Clock3,
  BookOpen,
  Keyboard,
  Calculator,
  Table2,
  Monitor,
  Code2,
  Braces,
  Megaphone,
  PenTool,
  ChevronDown,
  BadgeCheck,
  Users,
  CalendarClock,
  CircleParking,
  ArrowUp,
  UserRound,
  Award,
  MapPinned,
} from 'lucide-react'
import { prepareEnquiry, limits } from './enquiry.js'
import { contact, courses, categories, reviews } from './data'
import { Computer, Magnet, Tilt, Counter, useCourseMotion } from './Effects'

const links = [
  ['Courses', 'courses'],
  ['Why Us', 'why-us'],
  ['Reviews', 'reviews'],
  ['Visit Us', 'enquiry'],
]
const blank = { target: '_blank', rel: 'noopener noreferrer' }
const courseIcons = [
  GraduationCap,
  MonitorCheck,
  Keyboard,
  Calculator,
  Table2,
  Monitor,
  Code2,
  Braces,
  Megaphone,
  PenTool,
]
const benefits = [
  [Award, '20+ Years Legacy', 'Teaching practical computer skills in Indore since 2005.'],
  [Users, 'Supportive Faculty', 'Dedicated instructors guiding you live in the lab.'],
  [CalendarClock, 'Flexible Batches', 'Online & offline options plus practical internships.'],
  [MapPin, 'Navlakha Location', '159, Chitawad Rd, Sajan Nagar, with free on-site parking.'],
]

function WhatsApp() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M12 1a10.9 10.9 0 0 0-9.47 16.25L1 23l5.87-1.52A10.93 10.93 0 1 0 12 1Zm0 1.94a8.98 8.98 0 1 1-4.57 16.71l-.34-.19-3.37.88.9-3.28-.22-.36A8.99 8.99 0 0 1 12 2.94Zm-2.67 4c-.2-.45-.42-.46-.65-.46h-.55c-.24 0-.59.08-.91.42-.31.34-1.18 1.16-1.18 2.82 0 1.67 1.22 3.27 1.39 3.49.17.22 2.36 3.78 5.84 5.06 2.89 1.1 3.5.64 4.13.59.63-.06 2.04-.83 2.31-1.63.29-.8.29-1.49.21-1.63-.09-.14-.31-.23-.66-.4l-2.34-1.12c-.31-.11-.54-.17-.77.17-.22.34-.88 1.12-1.07 1.35-.19.23-.39.25-.73.08-.34-.16-1.43-.52-2.72-1.67-.99-.88-1.66-1.97-1.86-2.31-.2-.34 0-.51.15-.69l.5-.58c.18-.2.23-.34.35-.57.11-.22.05-.42-.03-.59Z"
        transform="scale(.98)"
      />
    </svg>
  )
}

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Garv Education Centre, Since 2005 — Home">
      <img src="/logo.webp" alt="Garv Education Centre logo" width="62" height="50" />
      <span>
        Garv Education Centre<small>Since 2005</small>
      </span>
    </a>
  )
}

function Actions({ compact = false, primaryFirst = false }) {
  const enquire = (
    <Magnet href="#enquiry" className="button primary">
      Enquire Now <ArrowUpRight />
    </Magnet>
  )
  return (
    <div className="actions">
      {primaryFirst && enquire}
      <Magnet href={contact.call} className="button call">
        <Phone />
        Call Now
      </Magnet>
      <Magnet href={contact.whatsapp} {...blank} className="button whatsapp">
        <WhatsApp />
        WhatsApp
      </Magnet>
      {!compact && (
        <Magnet href={contact.instagram} {...blank} className="button instagram">
          <Instagram />
          Instagram
        </Magnet>
      )}
      {!compact && !primaryFirst && enquire}
    </div>
  )
}

function Header() {
  const [open, toggle] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    const sections = [...document.querySelectorAll('section[id]')]
    function mark() {
      const top = document.querySelector('header').offsetHeight + 90
      setActive(sections.filter((node) => node.getBoundingClientRect().top <= top).at(-1)?.id || '')
    }
    function close(e) {
      if (
        e.key === 'Escape' ||
        (e.target instanceof Element && !e.target.closest('.nav-trigger') && e.type === 'click')
      )
        toggle(false)
    }
    mark()
    window.addEventListener('scroll', mark, { passive: true })
    document.addEventListener('click', close)
    document.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', mark)
      document.removeEventListener('click', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <header>
      <div className="container bar">
        <Brand />
        <button
          className="nav-trigger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="navigation"
          onClick={(e) => {
            e.stopPropagation()
            toggle(!open)
          }}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={open ? 'opened' : ''} aria-label="Main">
          {links.map(([label, id]) => (
            <a href={'#' + id} key={id} aria-current={id === active ? 'location' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <Actions />
      </div>
    </header>
  )
}

function Stats() {
  return (
    <ul className="stats container">
      {[
        [CalendarDays, 'Since 2005', '20+ Years Legacy'],
        [
          Star,
          <>
            4.8 <span className="gold">★</span> Rating
          </>,
          <>
            <Counter value={373} />+ Google Reviews
          </>,
        ],
        [GraduationCap, 'MCU Affiliated', 'Recognized Diplomas'],
        [MonitorCheck, 'Practical Lab', 'Offline, Online & Internships'],
      ].map(([Icon, title, desc], i) => (
        <li key={i}>
          <div className={'stat-icon stat' + i}>
            <Icon aria-hidden="true" strokeWidth={1.7} />
          </div>
          <div>
            <strong>{title}</strong>
            <p>{desc}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Hero() {
  return (
    <section aria-labelledby="headline" className="hero">
      <div className="container">
        <div className="lead">
          <div className="copy">
            <div className="location eyebrow">
              <MapPin size={16} strokeWidth={2.4} />
              Navlakha, Indore
            </div>
            <h1 id="headline">
              20+ Years of Practical
              <br /> <em>Computer &amp; Career</em>
              <br /> Education in Indore
            </h1>
            <p className="description">
              Trusted since 2005. University-recognized diplomas, government exam prep, and job-ready coding
              &amp; accounting courses with practical lab training, internships, and online/offline classes.
            </p>
            <Actions primaryFirst />
            <div className="affiliation">
              <Landmark size={23} strokeWidth={1.8} />
              <span>{contact.affiliation}</span>
            </div>
          </div>
          <Computer />
        </div>
      </div>
      <div className="stat-band">
        <Stats />
      </div>
    </section>
  )
}

function Course({ course, select, index }) {
  const Icon = courseIcons[index]
  const [expanded, toggle] = useState(false)
  return (
    <div className="entry">
      <Tilt className="panel course">
        <div className="course-top">
          <div className="course-icon">
            <Icon />
          </div>
          <span>
            <Clock3 size={15} />
            {course.duration}
          </span>
        </div>
        <h3>{course.name}</h3>
        <div className="course-info">
          <div hidden={expanded}>
            <p className="eligibility">
              <strong>Eligibility</strong> {course.eligibility}
            </p>
            <p className="outcome">
              <strong>Career outcome</strong> {course.outcome}
            </p>
          </div>
          <div hidden={!expanded} className="topics" id={'subjects' + index} tabIndex={0}>
            <strong>Course topics</strong>
            {course.topics}
          </div>
        </div>
        <button
          className="subject-toggle"
          aria-expanded={expanded}
          aria-controls={'subjects' + index}
          onClick={() => toggle(!expanded)}
        >
          <BookOpen size={16} />
          {expanded ? 'Hide topics' : 'View topics'} <ChevronDown size={16} />
        </button>
        <a className="course-link" href="#enquiry" onClick={() => select(course.name)}>
          Enquire for this Course <ArrowUpRight size={18} />
        </a>
      </Tilt>
    </div>
  )
}

function Courses({ select }) {
  const [filter, choose] = useState(0)
  useCourseMotion(filter)
  return (
    <section className="container section" id="courses">
      <div className="courses-heading">
        <h2>
          Our <span>Courses</span>
        </h2>
        <div className="filters" role="group" aria-label="Filter courses">
          {categories.map((name, i) => (
            <motion.button key={name} onClick={() => choose(i)} aria-pressed={i === filter}>
              {filter === i && (
                <motion.span
                  className="tab-bg"
                  layoutId="category"
                  transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                />
              )}
              <span>{name}</span>
            </motion.button>
          ))}
        </div>
      </div>
      <div className="courses" key={filter} aria-label={categories[filter]}>
        {courses.map(
          (course, index) =>
            (!filter || filter === course.category) && (
              <Course key={course.name} {...{ course, index, select }} />
            ),
        )}
      </div>
    </section>
  )
}

function WhyUs() {
  return (
    <section id="why-us" className="section">
      <div className="container">
        <h2>
          Why Choose <span>Garv Education Centre?</span>
        </h2>
        <div className="benefits">
          {benefits.map(([Icon, name, desc], i) => (
            <div className="pillar" key={name}>
              <Tilt className="panel">
                <Icon size={36} strokeWidth={1.45} />
                <h3>
                  {i === 0 ? (
                    <>
                      <Counter value={20} />+ Years Legacy
                    </>
                  ) : (
                    name
                  )}
                </h3>
                <p>{desc}</p>
              </Tilt>
            </div>
          ))}
        </div>
        <div className="highlights">
          <div>
            <MonitorCheck />
            <span>
              <strong>
                <Counter value={100} />%
              </strong>{' '}
              Practical Lab Focus
            </span>
          </div>
          <div>
            <BadgeCheck />
            <span>
              <strong>MCU Affiliated</strong> Recognized Diplomas
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function InstagramLink() {
  return (
    <section id="instagram" aria-label="Instagram">
      <div className="container">
        <Magnet href={contact.instagram} {...blank} className="button instagram">
          <Instagram />
          <span>See Full Photos, Reels &amp; Updates on Instagram</span>
          <ArrowUpRight />
        </Magnet>
      </div>
    </section>
  )
}

function Reviews() {
  return (
    <section id="reviews" className="container section">
      <div>
        <div className="heading">
          <div>
            <h2>
              Student <span>Reviews</span>
            </h2>
            <p>
              4.8 <span className="gold">★</span> Rated across 373+ Reviews on Google
            </p>
          </div>
          <Magnet href={contact.maps} {...blank} className="button outline">
            <MapPin />
            View on Google Maps
            <ArrowUpRight />
          </Magnet>
        </div>
        <div className="reviews">
          {reviews.map(([name, quote]) => (
            <Tilt className="panel review" key={name}>
              <div className="gold" aria-label="Five stars">
                ★★★★★
              </div>
              <blockquote>“{quote}”</blockquote>
              <div>
                <strong>{name}</strong>
                <span>Sample review</span>
              </div>
            </Tilt>
          ))}
        </div>
      </div>
    </section>
  )
}

function LocationMap() {
  const [offline, setOffline] = useState(false)
  const target = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    function check() {
      // Cross-origin iframes fire "load" even if a browser blocks the request.
      if (!navigator.onLine) return setOffline(true)
      fetch(contact.embed, { mode: 'no-cors', signal: controller.signal, credentials: 'omit' })
        .then(() => setOffline(false))
        .catch(() => {
          if (!controller.signal.aborted) setOffline(true)
        })
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          check()
          watch.disconnect()
        }
      },
      { rootMargin: '450px' },
    )
    watch.observe(target.current)
    window.addEventListener('offline', check)
    window.addEventListener('online', check)
    return () => {
      controller.abort()
      watch.disconnect()
      window.removeEventListener('offline', check)
      window.removeEventListener('online', check)
    }
  }, [])
  return (
    <div className="location-map" ref={target}>
      {offline ? (
        <a className="map-fallback" href={contact.maps} {...blank}>
          <MapPin size={38} />
          <strong>Navlakha, Indore</strong>
          <span>22.69388° N · 75.88090° E</span>
          <span>
            Open in Google Maps <ArrowUpRight size={16} />
          </span>
        </a>
      ) : (
        <iframe
          src={contact.embed}
          loading="lazy"
          title="Map of Garv Education Centre in Navlakha, Indore"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </div>
  )
}

function Enquiry({ course, select }) {
  const [ready, setReady] = useState(false)
  const [prepared, setPrepared] = useState(false)
  useEffect(() => setReady(true), [])
  useEffect(() => setPrepared(false), [course])
  function submit(e) {
    e.preventDefault()
    if (!ready) return
    const form = e.currentTarget
    const result = prepareEnquiry(new FormData(form))
    if (result.error) {
      const input = form.elements.namedItem(result.field)
      if (input?.setCustomValidity) {
        input.setCustomValidity(result.error)
        input.reportValidity()
        input.setCustomValidity('')
      }
      return
    }
    window.open(result.url, '_blank', 'noopener,noreferrer')
    setPrepared(true)
  }
  return (
    <section className="section container" id="enquiry">
      <h2>
        Enquiry <span>&amp; Location</span>
      </h2>
      <div className="contact-grid">
        <form className="panel" method="post" onSubmit={submit} onChange={() => setPrepared(false)}>
          <fieldset disabled={!ready}>
            <h3>Admission Enquiry</h3>
            <label>
              Student Name
              <span>
                <UserRound />
                <input
                  name="student"
                  required
                  placeholder="Enter your full name"
                  maxLength={limits.student}
                  autoComplete="name"
                  pattern=".*\S.*"
                />
              </span>
            </label>
            <label>
              Phone Number
              <span>
                <Phone />
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="Enter your mobile number"
                  maxLength={limits.phone}
                  pattern="(?:\+?91[ ]?)?(?:[0-9][ ]?){10}"
                  title="Enter a 10-digit number, optionally starting with +91"
                />
              </span>
            </label>
            <label>
              Address / Area
              <span>
                <MapPin />
                <input
                  name="area"
                  required
                  placeholder="Enter your address or area"
                  maxLength={limits.area}
                  autoComplete="address-line1"
                  pattern=".*\S.*"
                />
              </span>
            </label>
            <label>
              Select Course
              <span>
                <GraduationCap />
                <select required name="course" value={course} onChange={(e) => select(e.target.value)}>
                  <option disabled value="">
                    Choose a course
                  </option>
                  {courses.map(({ name }) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
                <ChevronDown />
              </span>
            </label>
            <button className="button send" type="submit">
              <WhatsApp />
              Enquire on WhatsApp <ArrowUpRight />
            </button>
            <p role="status">
              {prepared
                ? 'Review your draft in WhatsApp. If it did not open, allow pop-ups and try again.'
                : 'Your four details will open in WhatsApp for review before you send.'}
            </p>
          </fieldset>
          <noscript>Enable JavaScript to prepare your enquiry or use the WhatsApp link.</noscript>
        </form>
        <div className="details">
          <h3>Garv Education Centre</h3>
          <address>
            <a href={contact.maps} {...blank}>
              <MapPinned />
              {contact.address}
            </a>
            <a href={contact.call}>
              <Phone />
              {contact.phone}
            </a>
            <span>
              <Clock3 />
              Mon – Sat: Opens 8:00 AM (Closed Sunday)
            </span>
            <span>
              <CircleParking />
              On-site / Free Parking Available
            </span>
          </address>
          <Actions compact />
          <LocationMap />
          <a href={contact.maps} {...blank} className="map-link">
            Get directions <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [course, select] = useState('')
  return (
    <MotionConfig reducedMotion="user">
      <div id="home" />
      <div className="backstage" aria-hidden="true">
        <div className="ambient" />
      </div>
      <div className="spotlight" aria-hidden="true" />
      <Header />
      <main>
        <Hero />
        <Courses select={select} />
        <WhyUs />
        <InstagramLink />
        <Reviews />
        <Enquiry course={course} select={select} />
      </main>
      <footer>
        <div className="container">
          <Brand />
          <div>
            {links.map(([title, id]) => (
              <a href={'#' + id} key={id}>
                {title}
              </a>
            ))}
          </div>
          <div className="foot-links">
            <a href={contact.instagram} {...blank} aria-label="Instagram">
              <Instagram />
            </a>
            <a href={contact.whatsapp} {...blank} aria-label="WhatsApp">
              <WhatsApp />
            </a>
            <a href="#home" aria-label="Back to top">
              <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
    </MotionConfig>
  )
}
