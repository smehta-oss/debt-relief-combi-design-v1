import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BILLS, PATHS, TOTAL, summarize } from './data.js';
import './style.css';

/* One live journey: the header, progress bar and "Your match" rail stay mounted,
   only the question animates, so every step change is a transition, not a page swap. */

const STORE = 'fa-journey-v1';
const OUT_MS = 180;      // question leaves
const AUTO_MS = 340;     // pause after a single-choice pick before moving on
const MATCH_TICK = 140;  // loader adds 4% per tick: about 3.5s, as in the original design

const EMPTY = { step: 0, start: 0, path: null, answers: { types: [] }, contact: { first: '', last: '', email: '', phone: '' }, consent: false };

function load(entry) {
  try {
    const s = JSON.parse(sessionStorage.getItem(STORE));
    if (s && typeof s.step === 'number') return { ...EMPTY, ...s };
  } catch (e) { /* storage unavailable */ }
  // "Get out of debt" on a landing page skips Q1 and goes straight into debt relief
  if (entry === 'relief') return { ...EMPTY, step: 1, start: 1, path: 'relief' };
  return EMPTY;
}
function save(s) {
  try { sessionStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
}

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- icons ---------- */
const Arrow = ({ back }) => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d={back ? 'M19 12H5M11 6l-6 6 6 6' : 'M5 12h14M13 6l6 6-6 6'} />
  </svg>
);
const Lock = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);
const Check = () => (
  <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
);
const Dot = () => (<svg viewBox="0 0 16 16" width="12" height="12"><circle cx="8" cy="8" r="4" fill="currentColor" /></svg>);
const Clock = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="8" cy="8" r="6.3" /><path d="M8 4.6V8l2.2 1.4" strokeLinecap="round" /></svg>
);
const Shield = () => (
  <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M8 1.8l5 2v4c0 3.2-2.2 5.3-5 6.4-2.8-1.1-5-3.2-5-6.4v-4z" /><path d="M5.8 8.2l1.6 1.6 3-3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Chev = () => (
  <svg className="fa-pill-chev" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
);

/* ---------- helpers ---------- */
function currentStep(path, step) {
  if (step === 0) return BILLS;
  return PATHS[path].steps[step - 1];
}
function answerOf(state, s) {
  return s.id === 'bills' ? state.answers.bills : state.answers[s.id];
}
function formatPhone(raw) {
  const d = raw.replace(/\D/g, '').slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}
function contactErrors(c, fields) {
  const e = {};
  if (!c.first.trim()) e.first = 'Enter your first name';
  if (!c.last.trim()) e.last = 'Enter your last name';
  if (fields.includes('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = 'Enter a valid email';
  if (fields.includes('phone') && c.phone.replace(/\D/g, '').length !== 10) e.phone = 'Enter a 10-digit phone number';
  return e;
}

/* ---------- rail ---------- */
function Rail({ state, onSwitch }) {
  const { step, path, answers, start } = state;
  const pct = Math.round(((step - start) / (TOTAL - start)) * 100);

  let title, sub, rows, tip, sw = null;
  if (step === 0 || !path) {
    title = 'Two ways we can help';
    sub = 'Your answer points you to a personal loan or debt relief.';
    const picked = summarize(BILLS, answers.bills);
    rows = [
      { k: 'Your bills', ok: picked, status: 'cur' },
      { k: 'Your best fit', status: 'wait', label: 'Loan or debt relief' },
      { k: 'A few details', status: 'wait', label: '3 questions' },
      { k: 'How to reach you', status: 'wait', label: 'Last step' },
    ];
    tip = 'About 2 minutes. No documents, and no hard credit check.';
  } else {
    const P = PATHS[path];
    title = P.name;
    sub = start === 1 && step === 1 && path === 'relief'
      ? 'You’re looking to get out of debt. A specialist can help you build a plan.'
      : P.rail[step - 1];
    tip = P.tip;
    rows = [
      ...(answers.bills ? [{ k: 'Your bills', ok: summarize(BILLS, answers.bills) }] : []),
      ...(path === 'relief' ? [] : [{ k: 'Your best fit', ok: P.name }]),  // relief: no "best fit" row
      ...P.steps.map((s, i) => {
        const n = i + 1;
        const val = s.type === 'contact' ? null : summarize(s, answers[s.id]);
        if (n < step && val) return { k: s.row, ok: val };
        if (n === step) return { k: s.row, ok: val, status: 'cur' };
        if (n === step + 1) return { k: s.row, status: 'wait', label: 'Next' };
        if (n === P.steps.length) return { k: s.row, status: 'wait', label: 'Last step' };
        return { k: s.row, status: 'wait', label: 'Needs info' };
      }),
    ];
    if (step < TOTAL - 1 && start === 0) sw = P.switchText;  // no switching when they chose relief up front
  }

  return (
    <aside className="fa-rail2">
      <h6><span>{step === 0 ? 'Your options' : 'Your match'}</span></h6>
      <div className="hd">
        <span className="arc">
          <svg viewBox="0 0 60 34">
            <path d="M5 30a25 25 0 0 1 50 0" fill="none" stroke="var(--line)" strokeWidth="5" strokeLinecap="round" />
            <path className="jy-arc" d="M5 30a25 25 0 0 1 50 0" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" pathLength="100" strokeDasharray={`${pct} 100`} opacity={pct ? 1 : 0} />
          </svg>
          <small><span key={pct} className="jy-num">{pct}%</span> built</small>
        </span>
        <div key={title} className="jy-fade"><b>{title}</b><span>{sub}</span></div>
      </div>
      <div className="bd">
        <div className="t">{step === 0 ? 'What we’ll ask' : 'What we’re matching on'}</div>
        <div className="rows">
          {rows.map((r) => (
            <div key={r.k} className={`rr ${r.ok ? 'ok' : ''}`}>
              <span>{r.k}</span>
              {r.ok
                ? <span key={r.ok} className="jy-pop"><Check /> {r.ok}</span>
                : r.status === 'cur'
                  ? <span><Dot /> This question</span>
                  : <span><Clock /> {r.label}</span>}
            </div>
          ))}
        </div>
        <div className="tip"><Shield /><span>{tip}</span></div>
      </div>
      {sw ? <p className="sw">{sw[0]} <a href="#" onClick={(e) => { e.preventDefault(); onSwitch(); }}>{sw[1]}</a></p> : null}
    </aside>
  );
}

/* ---------- question bodies ---------- */
function Options({ s, value, onPick }) {
  const multi = s.type === 'multi';
  return (
    <div className={`fa-opts ${s.layout || ''}`} role={multi ? 'group' : 'radiogroup'} aria-label={s.q}>
      {s.options.map((o, i) => {
        const on = multi ? (value || []).includes(o.v) : value === o.v;
        return (
          <button
            key={o.v}
            type="button"
            className="fa-opt jy-opt"
            style={{ '--i': i }}
            aria-pressed={on}
            onClick={() => onPick(o.v)}
          >
            {multi ? null : <span className="fa-lt">{String.fromCharCode(65 + i)}</span>}
            <span>{o.label}</span>
            {multi ? <span className="fa-ck" /> : <span className="fa-rd" />}
          </button>
        );
      })}
    </div>
  );
}

function Field({ id, label, type, value, onChange, error, show, hint, autoComplete, placeholder, inputMode }) {
  const bad = show && error;
  return (
    <div className="fa-field">
      <label htmlFor={`jy-${id}`}>{label}</label>
      <input
        id={`jy-${id}`}
        className={`fa-input jy-input ${bad ? 'bad' : ''}`}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={bad ? 'true' : 'false'}
        onChange={(e) => onChange(e.target.value)}
      />
      {bad ? <small className="jy-err">{error}</small> : hint ? <small>{hint}</small> : null}
    </div>
  );
}

function Contact({ s, state, setContact, setConsent, tried }) {
  const c = state.contact;
  const errs = contactErrors(c, s.fields);
  const f = {
    name: (
      <div className="fa-row" key="name">
        <Field id="first" label="First name" type="text" value={c.first} autoComplete="given-name" placeholder="Sam"
          onChange={(v) => setContact({ first: v })} error={errs.first} show={tried || c.first} />
        <Field id="last" label="Last name" type="text" value={c.last} autoComplete="family-name" placeholder="Rivera"
          onChange={(v) => setContact({ last: v })} error={errs.last} show={tried || c.last} />
      </div>
    ),
    email: (
      <Field key="email" id="email" label="Email" type="email" value={c.email} autoComplete="email" placeholder="you@example.com"
        onChange={(v) => setContact({ email: v })} error={errs.email} show={tried} />
    ),
    phone: (
      <Field key="phone" id="phone" label="Phone" type="tel" inputMode="tel" value={c.phone} autoComplete="tel-national" placeholder="(555) 000-0000"
        hint={s.phoneHint} onChange={(v) => setContact({ phone: formatPhone(v) })} error={errs.phone} show={tried} />
    ),
  };
  return (
    <>
      <div className="fa-form">{s.fields.map((k) => f[k])}</div>
      <label className={`fa-consent jy-consent ${tried && !state.consent ? 'bad' : ''}`}>
        <input type="checkbox" className="jy-sr" checked={state.consent} onChange={(e) => setConsent(e.target.checked)} />
        <span className="fa-ck" aria-checked={state.consent} />
        <span>{s.consent}</span>
      </label>
    </>
  );
}

/* ---------- headline word rise ----------
   Each word slides up inside its own mask (540ms, 40ms stagger).
   Keeps <em> accents on their words. Remounting the title replays it. */
function RiseTitle({ children, className = 'fa-q' }) {
  const toks = [];
  React.Children.toArray(children).forEach((c) => {
    const text = typeof c === 'string' || typeof c === 'number' ? String(c) : (c && c.props && typeof c.props.children === 'string' ? c.props.children : null);
    if (text == null) return;
    const Wrap = typeof c === 'object' ? c.type : null;
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) toks.push({ space: true });
      else toks.push({ text: part, Wrap });
    });
  });
  let i = 0;
  const label = toks.map((t) => (t.space ? ' ' : t.text)).join('');
  return (
    <h1 className={className} aria-label={label}>
      {toks.map((t, k) => {
        if (t.space) return ' ';
        const idx = i++;
        const inner = t.Wrap ? <t.Wrap>{t.text}</t.Wrap> : t.text;
        return <span key={k} className="jy-word" style={{ '--word-index': idx }} aria-hidden="true"><span>{inner}</span></span>;
      })}
    </h1>
  );
}

/* ---------- matching: the original "Finding your best match" loader ----------
   A % complete bar, then four rows that go waiting -> Checking… -> Completed. */
function Matching({ path, answers, onDone }) {
  const fast = reduceMotion();
  const [ld, setLd] = useState(fast ? 100 : 0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (fast) { const t = setTimeout(() => done.current(), 300); return () => clearTimeout(t); }
    let t;
    const iv = setInterval(() => setLd((n) => {
      const v = Math.min(100, n + 4);
      if (v >= 100) { clearInterval(iv); t = setTimeout(() => done.current(), 450); }
      return v;
    }), MATCH_TICK);
    return () => { clearInterval(iv); clearTimeout(t); };
  }, [fast]);
  const types = summarize(PATHS.relief.steps[1], answers.types);
  const rows = path === 'loan'
    ? ['Checking lenders who work with your credit', 'Comparing rates and terms', 'Comparing Forbes Advisor ratings', 'Lining up your offers']
    : ['Checking specialists licensed in your state', `Matching specialists who handle ${types ? types.toLowerCase().replace(/, ([^,]*)$/, ' and $1') : 'your debt'}`, 'Comparing Forbes Advisor ratings', 'Lining up your free call'];
  return (
    <div className="jy-q jy-in-fwd jy-matching">
      <div className="jy-wbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={ld}>
        <span className="jy-wtrack"><i style={{ width: `${ld}%` }}></i></span><b>{ld}% complete</b>
      </div>
      <p className="fa-eb">Matching</p>
      <RiseTitle>Finding your <em>{path === 'loan' ? 'best offers' : 'best match'}</em>…</RiseTitle>
      <p className="fa-help">We’re comparing {path === 'loan' ? 'lenders' : 'partners'} rated by Forbes Advisor against your answers.</p>
      <div className="jy-wait" aria-live="polite">
        {rows.map((label, i) => {
          const at = (i + 1) * 25, ok = ld >= at, now = !ok && ld >= at - 25;
          return (
            <div key={label} className={`r ${ok ? 'ok' : now ? 'now' : ''}`}>
              <i><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg></i>
              <span>{label}</span><em>{ok ? 'Completed' : now ? 'Checking…' : ''}</em>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- journey ---------- */
export default function Journey({ path: entry }) {
  const [state, setState] = useState(() => load(entry));
  const [phase, setPhase] = useState('in');      // in | out
  const [dir, setDir] = useState('fwd');         // fwd | back
  const [sheet, setSheet] = useState(false);
  const [tried, setTried] = useState(false);     // contact form submit attempted
  const [matching, setMatching] = useState(false);
  const timers = useRef([]);
  const busy = useRef(false);
  const auto = useRef(null);                     // pending auto-advance after a pick
  const mainRef = useRef(null);

  useEffect(() => { save(state); }, [state]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(auto.current); }, []);
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };

  const s = currentStep(state.path, state.step);
  const value = answerOf(state, s);
  const hasAnswer = s.type === 'multi' ? (value || []).some((v) => s.options.some((o) => o.v === v)) : s.type === 'contact' ? true : value != null;

  /* Animate the question out, swap state, animate the next one in */
  const goTo = useCallback((patch, direction) => {
    clearTimeout(auto.current);
    if (busy.current) return;
    busy.current = true;
    setDir(direction);
    setSheet(false);
    const swap = () => {
      setState((st) => ({ ...st, ...patch(st) }));
      setTried(false);
      setPhase('in');
      busy.current = false;
      const top = mainRef.current ? mainRef.current.getBoundingClientRect().top : 0;
      if (top < 0) window.scrollTo({ top: window.scrollY + top - 16, behavior: reduceMotion() ? 'auto' : 'smooth' });
    };
    if (reduceMotion()) { swap(); return; }
    setPhase('out');
    later(swap, OUT_MS);
  }, []);

  const next = useCallback(() => {
    goTo((st) => {
      if (st.step === 0) {
        const pick = BILLS.options.find((o) => o.v === st.answers.bills);
        return { step: 1, path: pick ? pick.path : 'loan' };
      }
      return { step: Math.min(st.step + 1, TOTAL - 1) };
    }, 'fwd');
  }, [goTo]);

  const back = () => {
    if (state.step > state.start) { goTo((st) => ({ step: st.step - 1 }), 'back'); return; }
    // From the first question, Back returns to this version's landing page
    if (reduceMotion()) { window.location.hash = '/'; return; }
    setDir('back');
    setPhase('out');
    later(() => { window.location.hash = '/'; }, OUT_MS);
  };
  const switchPath = () => goTo((st) => ({ path: st.path === 'loan' ? 'relief' : 'loan', step: 1 }), 'fwd');

  const pick = (v) => {
    if (busy.current || matching) return;
    if (s.type === 'multi') {
      setState((st) => {
        const cur = st.answers[s.id] || [];
        const nextVal = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
        return { ...st, answers: { ...st.answers, [s.id]: nextVal } };
      });
      return;
    }
    setState((st) => ({ ...st, answers: { ...st.answers, [s.id]: v } }));
    clearTimeout(auto.current);
    auto.current = setTimeout(next, AUTO_MS);  // single choice: show the selection, then move on
  };

  const submit = () => {
    if (s.type !== 'contact') { if (hasAnswer) next(); return; }
    const errs = contactErrors(state.contact, s.fields);
    if (Object.keys(errs).length || !state.consent) {
      setTried(true);
      // focus the first problem once the errors have rendered
      requestAnimationFrame(() => {
        const first = mainRef.current && mainRef.current.querySelector('[aria-invalid="true"], .jy-consent.bad input');
        if (first) first.focus();
      });
      return;
    }
    setMatching(true);
  };

  /* Keyboard: A–G picks an option, Enter continues */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && sheet) { setSheet(false); return; }
      if (e.metaKey || e.ctrlKey || e.altKey || matching || sheet) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === 'Enter' && hasAnswer && s.type !== 'contact' && tag !== 'button' && tag !== 'a') { e.preventDefault(); submit(); return; }
      if (s.type === 'single' && /^[a-z]$/i.test(e.key)) {
        const i = e.key.toUpperCase().charCodeAt(0) - 65;
        if (s.options[i]) { e.preventDefault(); pick(s.options[i].v); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const count = TOTAL - state.start;              // 4 questions when Q1 was skipped
  const num = state.step - state.start + 1;
  const progress = matching ? 100 : (num / count) * 100;
  const pillLabel = state.step === 0 ? 'Your bills' : state.step === TOTAL - 1 ? 'Last step' : 'A few details';
  const help = typeof s.help === 'function' ? s.help(state.answers, s) : s.help;
  const qKey = `${state.path || 'start'}-${state.step}`;

  return (
    <div className="scr scr-journey"><div className="j fa">
      <header className="j-hd"><a href="#/" aria-label="Home"><img src="/assets/img/forbes-advisor.svg" alt="Forbes Advisor" /></a><nav>Advertiser Disclosure</nav></header>
      <div className={`j-body has-report ${matching ? 'jy-solo' : ''}`}>
        <main ref={mainRef}>
          <div className={`fa-nav ${matching ? "jy-nav-off" : ""}`}>
            <button type="button" className={`fa-back jy-back ${matching ? 'off' : ''}`} onClick={back} disabled={matching} aria-label={state.step === state.start ? 'Back to home' : 'Previous question'}><Arrow back /></button>
            <span className="fa-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label="Progress">
              <i style={{ width: `${progress}%` }}></i>
            </span>
            <button type="button" className="fa-pill" aria-expanded={sheet} aria-controls="fa-sheet" onClick={() => setSheet((o) => !o)}>
              <span className="fa-ring"></span><b><span key={num} className="jy-num">{num}</span>/{count}</b> {pillLabel}<Chev />
            </button>
          </div>

          {matching ? (
            <Matching path={state.path} answers={state.answers} onDone={() => { window.location.hash = PATHS[state.path].results.slice(1); }} />
          ) : (
            <form key={qKey} className={`jy-q ${phase === 'out' ? `jy-out-${dir}` : `jy-in-${dir}`}`} onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
              <p className={`fa-eb ${state.step ? 'path' : ''}`}>{state.step ? <i></i> : null}{s.eyebrow(state.answers)}</p>
              <RiseTitle>{s.q}</RiseTitle>
              <p className="fa-help">{help}</p>
              <div className="fa-div">
                {s.type === 'contact'
                  ? <Contact s={s} state={state} tried={tried}
                      setContact={(p) => setState((st) => ({ ...st, contact: { ...st.contact, ...p } }))}
                      setConsent={(v) => setState((st) => ({ ...st, consent: v }))} />
                  : <Options s={s} value={value} onPick={pick} />}
                {s.info ? <p className="fa-claims jy-info"><span><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>{s.info}</span></p> : null}
              </div>
              {s.note ? <div className="gap"><div className="fa-note"><span className="fa-mark">F</span><span><b>{s.note[0]}</b> {s.note[1]}</span></div></div> : null}
              {s.type === 'single' ? null : (
                <button type="submit" className="fa-btn jy-btn" aria-disabled={!hasAnswer}>
                  {s.cta || 'Continue'} <Arrow />
                </button>
              )}
              <p className="fa-claims c"><span><Lock />Checking your options won’t affect your credit score</span></p>
            </form>
          )}
        </main>
        {matching ? null : <Rail state={state} onSwitch={switchPath} />}
      </div>
      <footer className="j-ft"><span>Secured by Forbes Advisor</span><span><span>Privacy Policy</span><span>Terms</span><span>Licenses</span></span></footer>
      {sheet ? (
        <div className="fa-seat">
          <button type="button" className="fa-scrim" aria-label="Close" onClick={() => setSheet(false)}></button>
          <div id="fa-sheet" className="fa-sheet" role="dialog" aria-modal="true" aria-label="Your progress">
            <button type="button" className="fa-sheet-x" aria-label="Close" onClick={() => setSheet(false)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
            <Rail state={state} onSwitch={switchPath} />
          </div>
        </div>
      ) : null}
    </div></div>
  );
}

/* Start a fresh journey (used by the landing CTAs) */
export function resetJourney() {
  try { sessionStorage.removeItem(STORE); } catch (e) { /* storage unavailable */ }
}
