import React, { useEffect, useState, Suspense, lazy, useMemo } from 'react';
import { SCREENS, AB_VARIANTS } from './screens.js';
import Journey, { resetJourney } from './journey/Journey.jsx';

/* Two apps, one codebase. The Vite mode picks which landing page this app opens on:
   `npm run dev:a` (mode "borrow", :5173) and `npm run dev:b` (mode "bento", :5174).
   Both landing pages send people into the same journey at #/apply. */
const VERSIONS = {
  borrow: { landing: 'landing-borrow-or-debt', title: 'Borrow or get out of debt · Forbes Advisor' },
  bento: { landing: 'landing-bento-video', title: 'Loans and debt relief · Forbes Advisor' },
};
export const VERSION = VERSIONS[import.meta.env.MODE] ? import.meta.env.MODE : 'borrow';
const LANDING = VERSIONS[VERSION].landing;

/* Hash routes: #/<slug>?prop=value  (no router dependency) */
function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [slug, q = ''] = h.split('?');
  const props = Object.fromEntries(new URLSearchParams(q));
  return { slug, props, key: h };
}

const lazyCache = {};
function screenFor(slug) {
  const s = SCREENS.find((x) => x.slug === slug);
  if (!s) return null;
  if (!lazyCache[slug]) lazyCache[slug] = lazy(s.load);
  return lazyCache[slug];
}

function Index() {
  const groups = useMemo(() => {
    const g = {};
    SCREENS.forEach((s) => { (g[s.group] = g[s.group] || []).push(s); });
    return g;
  }, []);
  return (
    <main className="idx">
      <h1>Debt &amp; Loan screens</h1>
      <p className="helper">React build. Every screen is responsive (desktop ≥1100px, tablet 641–1099px, mobile ≤640px).</p>
      {Object.entries(groups).map(([group, list]) => (
        <section key={group}>
          <h2>{group}</h2>
          <ul>
            {list.map((s) => (
              <li key={s.slug}>
                {s.slug === 'advisor-blue' ? (
                  <>
                    {s.title}
                    <ul>
                      {AB_VARIANTS.map((v) => (
                        <li key={v.query}><a href={`#/advisor-blue?${v.query}`}>{v.name}</a></li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <a href={`#/${s.slug}`}>{s.title}</a>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState(parseHash());
  useEffect(() => { document.title = VERSIONS[VERSION].title; }, []);
  useEffect(() => {
    let prev = parseHash().slug;
    const on = () => {
      const r = parseHash();
      // Arriving at the journey from a landing page starts a fresh application
      if (r.slug === 'apply' && (prev === '' || prev === LANDING)) resetJourney();
      prev = r.slug;
      setRoute(r);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  if (route.slug === 'apply') return <Journey key={route.props.path || 'start'} path={route.props.path} />;
  if (route.slug === 'screens') return <Index />;
  const Screen = screenFor(route.slug || LANDING);
  if (!Screen) return <Index />;
  return (
    <Suspense fallback={null}>
      <Screen key={route.key} {...route.props} />
    </Suspense>
  );
}
