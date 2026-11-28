import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Clock3, Heart, MapPin, Music2, Share2, VolumeX } from 'lucide-react';
import GanpatiPhoto from './components/GanpatiPhoto';
import { Divider, VenueArt } from './components/Ornaments';
import { eventStatus, events, formatCountdown, toMarathiDigits, VENUE_MAP_URL, type WeddingEvent } from './lib/events';
import { useWeddingMusic } from './lib/useWeddingMusic';

const coupleArt = '/assets/pavan-nikita-couple.webp';

const navLinks = [
  { id: 'invitation', label: 'निमंत्रण' },
  { id: 'events', label: 'मंगल कार्यक्रम' },
  { id: 'venue', label: 'विवाहस्थळ' },
];

const petals = [
  { left: '8%', size: 13, delay: '0s', duration: '17s', tone: 'blush' },
  { left: '21%', size: 10, delay: '5s', duration: '21s', tone: 'marigold' },
  { left: '37%', size: 12, delay: '11s', duration: '19s', tone: 'blush' },
  { left: '54%', size: 9, delay: '2s', duration: '23s', tone: 'marigold' },
  { left: '68%', size: 13, delay: '8s', duration: '18s', tone: 'blush' },
  { left: '82%', size: 10, delay: '14s', duration: '22s', tone: 'marigold' },
  { left: '93%', size: 12, delay: '4s', duration: '20s', tone: 'blush' },
];

const share = {
  title: 'पवन ♥ निकिता · शुभविवाह सोहळा',
  text: '॥ श्री गणेशाय नमः ॥\nपवन आणि निकिता यांच्या शुभविवाह सोहळ्यास आपण सहकुटुंब उपस्थित राहावे, ही सस्नेह विनंती.',
};

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

function Countdown({ target, now }: { target: string; now: number }) {
  const remaining = formatCountdown(target, now);
  if (!remaining) return null;
  const units: [string, number][] = [
    ['दिवस', remaining.days],
    ['तास', remaining.hours],
    ['मिनिटे', remaining.minutes],
    ['सेकंद', remaining.seconds],
  ];
  return (
    <div className="countdown" role="timer" aria-label="सोहळ्यास उरलेला वेळ">
      <p className="countdown-caption">सोहळ्यास उरलेला वेळ</p>
      <div className="countdown-units">
        {units.map(([label, value]) => (
          <div className="countdown-unit" key={label}>
            <strong>{toMarathiDigits(value, 2)}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EventCard({ event, now }: { event: WeddingEvent; now: number }) {
  const status = eventStatus(event.start, new Date(now));
  return (
    <article className={`event-card event-card--${event.theme}`} data-reveal>
      <div className="event-band" aria-hidden="true" />
      <div className="event-body">
        <h3>{event.title}</h3>
        <p className="event-date">{event.dateLabel}</p>
        <p className="event-weekday">{event.weekday}</p>
        <p className="event-time"><Clock3 size={17} aria-hidden="true" />{event.timeLabel}</p>
        {status === 'upcoming' && <Countdown target={event.start} now={now} />}
        {status === 'today' && <p className="event-status">आजचा मंगल दिवस</p>}
        {status === 'past' && <p className="event-status">सोहळा संपन्न झाला</p>}
        <a className="event-link" href={VENUE_MAP_URL} target="_blank" rel="noopener noreferrer">
          <MapPin size={15} aria-hidden="true" /> स्थळाचा मार्ग पहा
        </a>
      </div>
    </article>
  );
}

function EventsSection() {
  const now = useNow(1000);
  return (
    <section id="events" className="section events-section">
      <header className="section-head" data-reveal>
        <h2>मंगल कार्यक्रम</h2>
        <p>आपल्या आशीर्वादाची आम्ही आतुरतेने वाट पाहत आहोत.</p>
        <Divider />
      </header>
      <div className="event-grid">
        {events.map((event) => <EventCard key={event.id} event={event} now={now} />)}
      </div>
    </section>
  );
}

function MusicButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <>
      <button
        type="button"
        className={`music-fab ${on ? 'is-on' : ''}`}
        onClick={onToggle}
        aria-pressed={on}
        aria-label={on ? 'संगीत बंद करा' : 'संगीत सुरू करा'}
        title={on ? 'संगीत बंद करा' : 'संगीत सुरू करा'}
      >
        {on ? <Music2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status">{on ? 'संगीत सुरू आहे.' : ''}</span>
    </>
  );
}

export default function App() {
  const [introOpen, setIntroOpen] = useState(true);
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState(false);
  const [shareNotice, setShareNotice] = useState('');
  const timers = useRef<number[]>([]);
  const music = useWeddingMusic();
  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  useEffect(() => {
    document.body.style.overflow = introOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [introOpen]);

  // Gentle reveal of sections as they scroll into view.
  useEffect(() => {
    if (introOpen || typeof IntersectionObserver === 'undefined' || reduceMotion) return;
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('js-reveal');
    };
  }, [introOpen, reduceMotion]);

  const openInvitation = useCallback(() => {
    void music.begin(); // runs inside the guest's tap so the browser allows sound
    const finish = () => {
      setIntroOpen(false);
      setOpening(false);
      window.scrollTo({ top: 0 });
    };
    if (reduceMotion) {
      setOpened(true);
      finish();
      return;
    }
    setOpening(true);
    timers.current.push(window.setTimeout(() => setOpened(true), 650));
    timers.current.push(window.setTimeout(finish, 1500));
  }, [music, reduceMotion]);

  async function shareInvitation() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: share.title, text: share.text, url });
        return;
      }
      const popup = window.open(`https://wa.me/?text=${encodeURIComponent(`${share.text}\n${url}`)}`, '_blank', 'noopener,noreferrer');
      if (!popup) {
        await navigator.clipboard.writeText(`${share.text}\n${url}`);
        setShareNotice('आमंत्रणाचा मजकूर कॉपी केला आहे.');
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        setShareNotice('येथे शेअर करता आले नाही. कृपया ब्राउझरमधील लिंक कॉपी करा.');
      }
    }
  }

  return (
    <div className={`site-shell ${opened ? 'is-open' : ''}`}>
      {introOpen && (
        <div className={`intro ${opening ? 'intro--opening' : ''}`} role="dialog" aria-modal="true" aria-label="आमंत्रण पत्रिका">
          <div className="intro-glow" aria-hidden="true" />
          <div className="intro-frame" aria-hidden="true" />
          <div className="intro-inner">
            <p className="mantra">॥ श्री गणेशाय नमः ॥</p>
            <GanpatiPhoto variant="intro" className="intro-ganpati" />
            <p className="intro-line">सस्नेह निमंत्रण</p>
            <p className="intro-names">पवन आणि निकिता</p>
            <button type="button" className="button button-maroon" onClick={openInvitation} disabled={opening}>
              आमंत्रण उघडा
            </button>
          </div>
        </div>
      )}

      <header className="site-nav">
        <a className="brand" href="#welcome" aria-label="आमंत्रणाच्या सुरुवातीला जा">
          पवन <Heart size={13} fill="currentColor" aria-hidden="true" /> निकिता
        </a>
        <nav aria-label="मुख्य विभाग">
          {navLinks.map((link) => <a key={link.id} href={`#${link.id}`}>{link.label}</a>)}
        </nav>
      </header>

      <main>
        <section id="welcome" className="hero">
          <div className="hero-petals" aria-hidden="true">
            {petals.map((petal, index) => (
              <i
                key={index}
                className={`petal petal--${petal.tone}`}
                style={{ left: petal.left, width: petal.size, height: petal.size * 1.35, animationDelay: petal.delay, animationDuration: petal.duration }}
              />
            ))}
          </div>
          <p className="mantra hero-mantra">॥ श्री गणेशाय नमः ॥</p>
          <GanpatiPhoto variant="hero" className="hero-ganpati" />
          <h1 className="hero-names" aria-label="पवन आणि निकिता">
            <span>पवन</span>
            <Heart className="hero-heart" fill="currentColor" aria-hidden="true" />
            <span>निकिता</span>
          </h1>
          <p className="hero-title">शुभविवाह सोहळा</p>
          <p className="hero-date"><span aria-hidden="true" />३० नोव्हेंबर २०२६<span aria-hidden="true" /></p>
          <a className="scroll-cue" href="#invitation">निमंत्रण पाहा <ArrowDown size={15} aria-hidden="true" /></a>
          <div className="band" aria-hidden="true" />
        </section>

        <section id="invitation" className="section invitation-section">
          <div className="invitation-card" data-reveal>
            <p className="blessing">॥ शुभमंगल सावधान ॥</p>
            <h2>सस्नेह निमंत्रण</h2>
            <p className="invitation-opening">श्री गणेशाच्या कृपाशीर्वादाने,</p>
            <p className="invitation-lead">
              आमच्या कुटुंबातील आनंदाचा आणि मंगलमय क्षण असलेल्या पवन आणि निकिता यांच्या शुभविवाह सोहळ्यास
              आपण सहकुटुंब उपस्थित राहून वधू-वरांना शुभाशीर्वाद द्यावेत, ही प्रेमपूर्वक विनंती.
            </p>
            <div className="couple-arch">
              <img src={coupleArt} width="700" height="1050" loading="lazy" decoding="async" alt="पारंपरिक महाराष्ट्रीयन वेशातील वधू-वरांचे चित्र" />
            </div>
            <div className="couple-names">
              <p className="role">चिरंजीव</p>
              <p className="full-name">पवन रविकांत अडकुरकर</p>
              <p className="and">आणि</p>
              <p className="role">सौभाग्यकांक्षिणी</p>
              <p className="full-name">निकिता हनमंत पाटील</p>
            </div>
            <p className="invitation-close">यांच्या शुभविवाह सोहळ्यास आपण आवर्जून उपस्थित राहावे.</p>
          </div>
        </section>

        <EventsSection />

        <section id="venue" className="section venue-section">
          <div className="venue-card" data-reveal>
            <VenueArt />
            <h2>विवाहस्थळ</h2>
            <p>विवाहस्थळाचा मार्ग गुगल मॅप्सवर पाहण्यासाठी खालील बटण दाबा.</p>
            <a className="button button-maroon" href={VENUE_MAP_URL} target="_blank" rel="noopener noreferrer">
              <MapPin size={18} aria-hidden="true" /> स्थळाचा मार्ग पहा <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section id="closing" className="section closing-section">
          <div className="closing-card" data-reveal>
            <Divider className="divider--light" />
            <h2>आपली उपस्थिती हाच आमच्यासाठी अनमोल आशीर्वाद!</h2>
            <p className="closing-lead">या मंगलमय प्रसंगी आपण उपस्थित राहून आमच्या आनंदात सहभागी व्हावे, ही आग्रहाची विनंती.</p>
            <p className="signoff">सस्नेह निमंत्रक,</p>
            <p className="family">पवन व निकिता यांचे परिवार</p>
            <button type="button" className="button button-gold" onClick={shareInvitation}>
              <Share2 size={17} aria-hidden="true" /> आमंत्रण शेअर करा
            </button>
            {shareNotice && <p className="share-notice" role="status">{shareNotice}</p>}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>पवन आणि निकिता · २९–३० नोव्हेंबर २०२६</p>
        <a href="#welcome">वर जा ↑</a>
      </footer>

      {!introOpen && music.available && <MusicButton on={music.on} onToggle={() => void music.toggle()} />}
    </div>
  );
}
