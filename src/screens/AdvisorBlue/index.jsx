import React from 'react';
import { DCLogic, useDC, truthy } from '../../lib/dc.js';
import './style.css';

/* Advisor Blue journey
   Logic below is the screen's state machine from the design canvas (unchanged). */
var GOALS = ['Lower my monthly payment', 'One simple monthly payment', 'Stop the collection calls', 'Become debt-free faster'];
var GSH = ['Lower payment', 'One payment', 'Stop the calls', 'Debt-free faster'];
var TYPES = ['Credit cards', 'Personal loans'];
var AMTS = ['Under $7,500', '$7,500 – $12,499', '$12,500 – $19,999', '$20,000 – $39,999', 'Above $40,000'];
var ASH = ['Under $7.5K', '$7.5K–$12.5K', '$12.5K–$20K', '$20K–$40K', '$40K+'];
var SAMPLE = { goal: 2, behind: 'yes', types: [0, 1], phone: '(512) 555-0123', consent: true };
var IC = {
  yes: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M8 12.5l2.7 2.7L16 9.7"></path></svg>',
  no: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M8 12h8"></path></svg>'
};
class Component extends DCLogic {
  constructor(props) {
    super(props);
    var st = Math.max(0, Math.min(6, parseInt(props.step || 0, 10) || 0)); if (st === 3) st = 4;
    var s = { step: st, goal: null, behind: null, types: [], phone: '', consent: false, consentErr: false, ld: 0, cd: 20 };
    if (st > 0) s.goal = SAMPLE.goal;
    if (st > 1) s.behind = SAMPLE.behind;
    if (st > 2) s.types = SAMPLE.types.slice();
    if (st > 5) { s.phone = SAMPLE.phone; s.consent = true; }
    if (st === 4) s.ld = 56;
    if (String(props.frozen || '') === '1' && st === 5) s.phone = SAMPLE.phone;
    s.sheet = String(props.sheet || '') === '1'; s.acc = true;
    this.state = s;
  }
  isFrozen() { return String(this.props.frozen || '') === '1'; }
  componentDidMount() {
    this.arm(); var self = this;
    this.onKey = function (e) { if (e.key === 'Escape' && self.state.sheet) self.closeSheet(); };
    document.addEventListener('keydown', this.onKey);
  }
  openSheet() {
    this.setState({ sheet: true });
    setTimeout(function () { var b = document.querySelector('.fa-sheet-x'); if (b) b.focus(); }, 30);
  }
  closeSheet() {
    this.setState({ sheet: false });
    setTimeout(function () { var p = document.querySelector('.fa-pill'); if (p) p.focus(); }, 30);
  }
  componentWillUnmount() { clearTimeout(this.t); clearInterval(this.iv); document.removeEventListener('keydown', this.onKey); }
  arm() {
    var self = this; clearInterval(this.iv); clearTimeout(this.t);
    if (this.isFrozen()) return;
    var st = this.state.step;
    if (st === 4) {
      this.setState({ ld: 0 });
      this.iv = setInterval(function () { var n = Math.min(100, self.state.ld + 4); self.setState({ ld: n }); if (n >= 100) { clearInterval(self.iv); self.t = setTimeout(function () { if (String(self.props.loop || '') === '1') self.arm(); else self.go(5); }, String(self.props.loop || '') === '1' ? 2200 : 450); } }, 140);
    }
    if (st === 6) {
      this.setState({ cd: 20 });
      this.iv = setInterval(function () { var n = self.state.cd - 1; if (n <= 0) { clearInterval(self.iv); self.setState({ cd: 0, opening: true }); } else self.setState({ cd: n }); }, 1000);
    }
  }
  go(n) { this.setState({ step: Math.max(0, Math.min(6, n)), consentErr: false, opening: false }); this.arm(); }
  autoNext(patch) { this.setState(patch); if (this.isFrozen()) return; var self = this; clearTimeout(this.t); this.t = setTimeout(function () { self.go(self.state.step + 1); }, 380); }
  renderVals() {
    var self = this, s = this.state, st = s.step;
    var digits = (s.phone || '').replace(/\D/g, '');
    var phoneOk = digits.length === 10;
    var typesOn = s.types.map(function (i) { return TYPES[i]; }).filter(function (t) { return t !== 'None of these'; });
    var typesTxt = typesOn.length ? typesOn.join(', ') : (s.types.indexOf(5) >= 0 ? 'None listed' : null);
    var rows = [
      { k: 'Debt amount', v: s.goal !== null ? ASH[s.goal] : null },
      { k: 'Payments', v: s.behind ? (s.behind === 'yes' ? 'Behind' : 'Up to date') : null },
      { k: 'Debt types', v: st > 2 ? typesTxt : null },
      { k: 'Phone', v: st > 5 && phoneOk ? s.phone : null },
      { k: 'Match', v: st > 5 ? 'Accredited Debt Relief' : null }
    ].map(function (r) { return { k: r.k, v: r.v || 'Needs info', cls: r.v ? 'is-done' : 'is-todo' }; });
    var answered = rows.filter(function (r) { return r.cls === 'is-done'; }).length;
    var built = Math.round(answered / rows.length * 100);
    var STATUS = ['Tell us about your debt to start your match.', 'Your debt amount is in. A few more answers to go.', 'Building your match from your answers.', 'Enough to start matching you.', 'Comparing rated partners now.', 'Matched. Add your number to connect.', 'You’re matched with a rated partner.', 'Handing you over to your partner.'];
    var ldRows = [['Checking partners licensed in your state', 25], ['Matching partners who handle ' + (typesOn.length ? typesOn.join(' and ').toLowerCase() : 'your debt'), 50], ['Comparing Forbes Advisor ratings', 75], ['Lining up your free call', 100]].map(function (r, i, arr) {
      var prev = i ? arr[i - 1][1] : 0, done = s.ld >= r[1], cur = !done && s.ld >= prev;
      return { label: r[0], cls: done ? 'ok' : cur ? 'now' : '', state: done ? 'Completed' : cur ? 'Checking…' : '' };
    });
    var tyTxt = typesOn.length ? typesOn.join(' and ').toLowerCase() : 'your kinds of debt';
    var ldCards = [[25, '3 partners found', 'Licensed in your state'], [50, '2 partners match', 'Handle ' + tyTxt], [75, 'Top match found', 'Accredited Debt Relief'], [100, 'Free call ready', 'No cost, no obligation']].filter(function (c) { return s.ld >= c[0]; }).map(function (c, i) {
      var o = { t: c[1], s: c[2] }; o['i' + [25, 50, 75, 100].indexOf(c[0])] = true; return o;
    });
    var b = {}; for (var i = 0; i < 8; i++) b['s' + i] = st === i;
    return Object.assign(b, {
      sheetOpen: 'false', sheetMount: false,
      toggleSheet: function () { if (self.state.sheet) self.closeSheet(); else self.openSheet(); },
      closeSheet: function () { self.closeSheet(); },
      accOpen: s.acc ? 'true' : 'false', toggleAcc: function () { self.setState({ acc: !self.state.acc }); },
      modeCls: '', showNav: st !== 4 && st !== 0 && st !== 6, stepName: ['Debt amount', 'Payments', 'Debt types', '', 'Matching', 'Contact', 'Match'][st], bodyCls: st === 0 ? 'is-intro' : '', canBack: st > 0 && st !== 4, noBack: !(st > 0 && st !== 4),
      pct: Math.round([1, 2, 3, 3, 3, 3, 3][st] / 3 * 100), count: [1, 2, 3, 3, 3, 3, 3][st], gridCls: st === 4 ? 'is-solo' : (st === 0 ? 'is-intro' : ''), counting: !s.opening, opening: !!s.opening,
      back: function () { self.go(st === 5 ? 2 : st - 1); }, next: function () { self.go(st === 2 ? 4 : st + 1); },
      animChart: this.props.intro !== 'plan', animPlan: this.props.intro === 'plan',
      amountOff: s.goal === null ? 'is-off' : '',
      amounts: AMTS.map(function (a, i) { return { label: a, letter: 'ABCDE'[i], on: s.goal === i ? 'true' : 'false', pick: function () { self.setState({ goal: i }); } }; }),
      goals: GOALS.map(function (g, i) { return { label: g, i0: i === 0, i1: i === 1, i2: i === 2, i3: i === 3, on: s.goal === i ? 'true' : 'false', pick: function () { self.autoNext({ goal: i }); } }; }),
      yn: [['yes', 'Yes', 'is-yes'], ['no', 'No', '']].map(function (o) { return { label: o[1], isYes: o[0] === 'yes', isNo: o[0] === 'no', cls: o[2], on: s.behind === o[0] ? 'true' : 'false', pick: function () { self.autoNext({ behind: o[0] }); } }; }),
      types: TYPES.map(function (t, i) { return { label: t, t0: i === 0, t1: i === 1, t2: i === 2, t3: i === 3, t4: i === 4, t5: i === 5, on: s.types.indexOf(i) >= 0 ? 'true' : 'false', pick: function () {
        var cur = self.state.types.slice(), at = cur.indexOf(i);
        if (i === 5) cur = at >= 0 ? [] : [5]; else { cur = cur.filter(function (x) { return x !== 5; }); if (at >= 0) cur.splice(at, 1); else cur.push(i); }
        self.setState({ types: cur }); } }; }),
      typesOff: s.types.length ? '' : 'is-off',
      typesLower: typesOn.length ? typesOn.join(' and ').toLowerCase() : 'all kinds of unsecured debt',
      stages: [['Tell us about your debt', 'is-done'], ['Get matched with a rated partner', 'is-cur'], ['A free call with a specialist', ''], ['Decide, with no obligation', '']].map(function (g) { return { label: g[0], cls: g[1], here: g[1] === 'is-cur' }; }),
      ld: s.ld, ldOff: (100 - s.ld).toFixed(1), ldRows: ldRows, ldCards: ldCards,
      phone: s.phone, phoneCls: phoneOk ? 'is-valid' : '', onPhone: function (e) { self.setState({ phone: e.target.value }); },
      consentOn: s.consent ? 'true' : 'false', consentCls: s.consentErr ? 'is-err' : '', consentErr: s.consentErr,
      toggleConsent: function () { self.setState({ consent: !self.state.consent, consentErr: false }); },
      submit: function () { if (!self.state.consent) { self.setState({ consentErr: true }); return; } self.go(6); },
      why: [(typesOn.length ? 'Works with ' + typesOn.join(' and ').toLowerCase() : 'Works with unsecured debt'), (s.behind === 'yes' ? 'Helps people who are behind on payments' : 'Helps people who are keeping up but stretched'), 'Rated by Forbes Advisor editors'],
      cd: s.cd,
      built: built, builtOff: (138.23 * (1 - built / 100)).toFixed(2), railTitle: built >= 100 ? 'Your match is ready' : 'Your match is building (' + built + '%)', railStatus: STATUS[st], rows: rows
    });
  }
}

const DEFAULTS = {"step": 0, "intro": "chart"};

export default function AdvisorBlue(props) {
  const v = useDC(Component, { ...DEFAULTS, ...props });
  return (
    <div className="scr scr-advisor-blue"><div className={`ab ${v.modeCls ?? ""}`}>
<header className="ab-head"><img className="ab-logo" src="/assets/img/forbes-advisor.svg" alt="Forbes Advisor" /><a className="ab-disc" href="#">Advertiser Disclosure</a></header>
<div className={`ab-body ${v.bodyCls ?? ""}`}><div className={`ab-grid ${v.gridCls ?? ""}`}>
<main className="ab-col">

{truthy(v.showNav) ? (<>
<div className="fa-nav">{truthy(v.canBack) ? (<><button type="button" className="fa-back" aria-label="Back" onClick={v.back}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg></button></>) : null}{truthy(v.noBack) ? (<><span className="fa-back is-off" aria-hidden="true"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg></span></>) : null}<span className="fa-track"><i style={{width: `${v.pct ?? ""}%`}}></i></span><span className="fa-pill fa-pill-s"><span className="fa-pdot"></span><b>{v.count}/3</b><span>· {v.stepName}</span></span></div>
</>) : null}

{truthy(v.s0) ? (<>
<div className="ix">
<div className="ix-aside" aria-hidden="true"><img className="ix-person" src="/assets/img/woman-phone.webp" alt="" />{truthy(v.animChart) ? (<><div className="ixd"><span className="ping"><b></b><i></i></span>
<div className="st">
<div className="card g-card g-q"><div className="g-eyebrow"><b>1</b>See if you qualify</div><h3>Debts a plan can include</h3><div className="g-row g-r0"><span className="ico"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2.5" /><path d="M3 10h18M7 15h4" /></svg></span><span>Credit card</span><span className="chip">Included</span></div><div className="g-row g-r1"><span className="ico"><svg viewBox="0 0 24 24"><path d="M7 3h10v18H7z" opacity="0" /><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M12 8v6M9 11h6M9 17h6" /></svg></span><span>Medical bill</span><span className="chip">Included</span></div><div className="g-row g-r2"><span className="ico"><svg viewBox="0 0 24 24"><path d="M4 10l8-5 8 5M6 10v7M10 10v7M14 10v7M18 10v7M4 20h16" /></svg></span><span>Personal loan</span><span className="chip">Included</span></div></div>
<i className="g-d0"></i>
<i className="g-d1"></i>
<i className="g-d2"></i>
<i className="g-d3"></i>
<i className="g-d4"></i>
<i className="g-d5"></i>
<i className="g-d6"></i>
<i className="g-d7"></i>
<i className="g-d8"></i>
<i className="g-d9"></i>
<i className="g-d10"></i>
<i className="g-d11"></i>
<i className="g-d12"></i>
<i className="g-d13"></i>
<i className="g-d14"></i>
<i className="g-d15"></i>
<i className="g-d16"></i>
<i className="g-d17"></i>
<i className="g-d18"></i>
<i className="g-d19"></i>
<i className="g-d20"></i>
<i className="g-d21"></i>
<i className="g-d22"></i>
<i className="g-d23"></i>
<i className="g-d24"></i>
<i className="g-d25"></i>
<i className="g-d26"></i>
<i className="g-d27"></i>
<i className="g-d28"></i>
<i className="g-d29"></i>
<i className="g-d30"></i>
<i className="g-d31"></i>
<i className="g-d32"></i>
<i className="g-d33"></i>
<i className="g-d34"></i>
<i className="g-d35"></i>
<i className="g-d36"></i>
<i className="g-d37"></i>
<i className="g-d38"></i>
<i className="g-d39"></i>
<i className="g-d40"></i>
<i className="g-d41"></i>
<i className="g-d42"></i>
<i className="g-d43"></i>
<i className="g-d44"></i>
<i className="g-d45"></i>
<i className="g-d46"></i>
<i className="g-d47"></i>
<i className="g-d48"></i>
<i className="g-d49"></i>
<i className="g-d50"></i>
<i className="g-d51"></i>
<i className="g-d52"></i>
<i className="g-d53"></i>
<i className="g-d54"></i>
<i className="g-d55"></i>
<div className="g-orb"><div className="g-halo"></div><div className="g-ring"></div><div className="g-bars"><i className="g-k0"><b></b></i><i className="g-k1"><b></b></i><i className="g-k2"><b></b></i><i className="g-k3"><b></b></i><i className="g-k4"><b></b></i><i className="g-k5"><b></b></i><i className="g-k6"><b></b></i><i className="g-k7"><b></b></i><i className="g-k8"><b></b></i><i className="g-k9"><b></b></i><i className="g-k10"><b></b></i><i className="g-k11"><b></b></i><i className="g-k12"><b></b></i><i className="g-k13"><b></b></i><i className="g-k14"><b></b></i><i className="g-k15"><b></b></i><i className="g-k16"><b></b></i><i className="g-k17"><b></b></i><i className="g-k18"><b></b></i><i className="g-k19"><b></b></i><i className="g-k20"><b></b></i><i className="g-k21"><b></b></i><i className="g-k22"><b></b></i><i className="g-k23"><b></b></i><i className="g-k24"><b></b></i><i className="g-k25"><b></b></i><i className="g-k26"><b></b></i><i className="g-k27"><b></b></i><i className="g-k28"><b></b></i><i className="g-k29"><b></b></i><i className="g-k30"><b></b></i><i className="g-k31"><b></b></i><i className="g-k32"><b></b></i><i className="g-k33"><b></b></i><i className="g-k34"><b></b></i><i className="g-k35"><b></b></i><i className="g-k36"><b></b></i><i className="g-k37"><b></b></i><i className="g-k38"><b></b></i><i className="g-k39"><b></b></i></div><div className="g-core"><img src="/assets/img/logo-accredited.png" alt="Accredited Debt Relief" /></div></div>
<div className="card g-card g-call"><div className="g-eyebrow"><b>2</b>Talk to a specialist</div><div className="g-row2"><span className="g-av"><img src="/assets/img/logo-accredited.png" alt="Accredited Debt Relief" /></span><span className="g-who"><b>Your Accredited specialist</b><small>On the call</small></span><span className="g-wv"><i style={{animationDelay: "-0.00s", transform: "scaleY(.4)"}}></i><i style={{animationDelay: "-0.15s", transform: "scaleY(.4)"}}></i><i style={{animationDelay: "-0.30s", transform: "scaleY(.4)"}}></i><i style={{animationDelay: "-0.45s", transform: "scaleY(.4)"}}></i><i style={{animationDelay: "-0.60s", transform: "scaleY(.4)"}}></i></span></div><div className="g-say g-s0"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span><span className="g-type g-t0">Review your situation</span></div><div className="g-say g-s1"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span><span className="g-type g-t1">Walk through your options</span></div><div className="g-say g-s2"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span><span className="g-type g-t2">Pick a plan that fits</span></div></div>
<i className="g-f0"></i>
<i className="g-f1"></i>
<i className="g-f2"></i>
<i className="g-f3"></i>
<i className="g-f4"></i>
<i className="g-f5"></i>
<i className="g-f6"></i>
<i className="g-f7"></i>
<i className="g-f8"></i>
<i className="g-f9"></i>
<i className="g-f10"></i>
<i className="g-f11"></i>
<i className="g-f12"></i>
<i className="g-f13"></i>
<i className="g-f14"></i>
<i className="g-f15"></i>
<i className="g-f16"></i>
<i className="g-f17"></i>
<i className="g-f18"></i>
<i className="g-f19"></i>
<i className="g-f20"></i>
<i className="g-f21"></i>
<i className="g-f22"></i>
<i className="g-f23"></i>
<i className="g-f24"></i>
<i className="g-f25"></i>
<i className="g-f26"></i>
<i className="g-f27"></i>
<i className="g-f28"></i>
<i className="g-f29"></i>
<div className="card g-card g-chart"><div className="g-eyebrow" style={{margin: "0"}}><b>3</b>Watch your debt go down</div>
<h3 style={{marginTop: "10px"}}>One payment a month,<br /><span>until you're debt-free.</span></h3>
<div className="g-plot"><svg viewBox="0 0 268 120"><defs><linearGradient id="ix-ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2448d8" stopOpacity=".16" /><stop offset="1" stopColor="#2448d8" stopOpacity="0" /></linearGradient></defs>
<line x1="0" y1="120" x2="268" y2="120" stroke="#ddd6cf" /><path className="g-area" d="M0 10 C 80 14, 121 60, 166 82 S 236 108, 262 110 L262 120 L0 120 Z" fill="url(#ix-ga)" /><path className="g-line" pathLength="1" d="M0 10 C 80 14, 121 60, 166 82 S 236 108, 262 110" /></svg>
<span className="g-month">Total debt</span><span className="g-start"></span><span className="g-dot"></span><span className="g-free"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span>Debt-free</span></div></div>
</div></div></>) : null}{truthy(v.animPlan) ? (<><div className="hm pl-d"><div className="hm-card">
<div className="hm-hd"><span className="hm-k">Your plan</span><span className="hm-st"><span className="s1"><i className="hm-spin"></i>Building</span><span className="s2"><i className="hm-dot"></i>Ready</span></span></div>
<div className="hm-stage">
<svg className="hm-lines dk" viewBox="0 0 500 156" width="500" height="156"><path pathLength="1" d="M168 23 C220 23 220 45 264 45" /><path pathLength="1" d="M168 77 C220 77 220 45 264 45" /><path pathLength="1" d="M168 131 C220 131 220 45 264 45" /></svg>
<svg className="hm-lines mb" viewBox="0 0 314 252" width="314" height="252"><path pathLength="1" d="M48 70 C48 100 157 92 157 120" /><path pathLength="1" d="M157 70 L157 120" /><path pathLength="1" d="M266 70 C266 100 157 92 157 120" /></svg>
<i className="hm-p p1" style={{"--d": "0s"}}></i><i className="hm-p p1" style={{"--d": ".9s"}}></i><i className="hm-p p2" style={{"--d": ".3s"}}></i><i className="hm-p p2" style={{"--d": "1.2s"}}></i><i className="hm-p p3" style={{"--d": ".6s"}}></i><i className="hm-p p3" style={{"--d": "1.5s"}}></i>
<div className="hm-debts">
<div className="hm-debt" style={{"--i": "0", "--c": "#2448D8"}}><span className="hm-chip"></span><span className="hm-dt"><b>Credit card 1</b><span className="hm-bar"></span></span><span className="hm-tick"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
<div className="hm-debt" style={{"--i": "1", "--c": "#8F9BF0"}}><span className="hm-chip"></span><span className="hm-dt"><b>Credit card 2</b><span className="hm-bar"></span></span><span className="hm-tick"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
<div className="hm-debt" style={{"--i": "2", "--c": "#15141A"}}><span className="hm-chip"></span><span className="hm-dt"><b>Personal loan</b><span className="hm-bar"></span></span><span className="hm-tick"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
</div>
<div className="hm-right">
<div className="hm-node"><svg className="hm-ring" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="17" /><circle className="f" cx="20" cy="20" r="17" pathLength="1" /></svg><span className="hm-ni"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="hm-nt"><small>You pay</small><b>One monthly deposit</b></span></div>
<div className="hm-call"><span className="hm-av"><i></i><i></i><img src="/assets/img/specialist.jpg" alt="" /></span><span className="hm-ct"><b>Free call first</b><small>Your specialist, no obligation</small></span><span className="hm-ph"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg></span></div>
</div>
</div>
</div></div></>) : null}</div>
<div className="ix-strip" aria-hidden="true"><div className="ix-strip-in"><img className="ix-person-m" src="/assets/img/woman-phone.webp" alt="" />{truthy(v.animChart) ? (<><div className="ixp"><span className="ping"><b></b><i></i></span><div className="c">
<div className="ph p1"><div className="eb"><b>1</b>See if you qualify</div><p className="h">Debts a plan can include</p><div className="r q0">Credit card<span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span></div><div className="r q1">Medical bill<span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span></div><div className="r q2">Personal loan<span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span></div></div>
<div className="ph p2"><div className="eb"><b>2</b>Talk to a specialist</div>
<div className="cr"><span className="av"><img src="/assets/img/logo-accredited.png" alt="Accredited Debt Relief" /></span><span><b>Your Accredited specialist</b><small>On the call</small></span></div>
<div className="wt w0"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span>Review your situation</div><div className="wt w1"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span>Walk through your options</div><div className="wt w2"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span>Pick a plan that fits</div></div>
<div className="ph p3"><div className="eb"><b>3</b>Debt going down</div><p className="h">One payment a month, <span>until you're debt-free.</span></p>
<div className="pl"><svg viewBox="0 0 134 66"><defs><linearGradient id="ix-pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2448d8" stopOpacity=".16" /><stop offset="1" stopColor="#2448d8" stopOpacity="0" /></linearGradient></defs>
<line x1="0" y1="66" x2="134" y2="66" stroke="#ddd6cf" /><path className="ar" d="M0 6 C 40 8, 60 32, 83 45 S 118 60, 130 61 L130 66 L0 66 Z" fill="url(#ix-pa)" /><path className="ln" pathLength="1" d="M0 6 C 40 8, 60 32, 83 45 S 118 60, 130 61" /></svg>
<span className="dt"></span><span className="fr"><span className="tk"><svg viewBox="0 0 12 12"><path d="M2.5 6.3l2.2 2.2L9.5 3.8" /></svg></span>Debt-free</span></div></div>
<div className="dots"><i className="pd0"></i><i className="pd1"></i><i className="pd2"></i></div></div></div></>) : null}{truthy(v.animPlan) ? (<><div className="hm pl-m"><div className="hm-card">
<div className="hm-hd"><span className="hm-k">Your plan</span><span className="hm-st"><span className="s1"><i className="hm-spin"></i>Building</span><span className="s2"><i className="hm-dot"></i>Ready</span></span></div>
<div className="hm-stage">
<svg className="hm-lines dk" viewBox="0 0 500 156" width="500" height="156"><path pathLength="1" d="M168 23 C220 23 220 45 264 45" /><path pathLength="1" d="M168 77 C220 77 220 45 264 45" /><path pathLength="1" d="M168 131 C220 131 220 45 264 45" /></svg>
<svg className="hm-lines mb" viewBox="0 0 314 252" width="314" height="252"><path pathLength="1" d="M48 70 C48 100 157 92 157 120" /><path pathLength="1" d="M157 70 L157 120" /><path pathLength="1" d="M266 70 C266 100 157 92 157 120" /></svg>
<i className="hm-p p1" style={{"--d": "0s"}}></i><i className="hm-p p1" style={{"--d": ".9s"}}></i><i className="hm-p p2" style={{"--d": ".3s"}}></i><i className="hm-p p2" style={{"--d": "1.2s"}}></i><i className="hm-p p3" style={{"--d": ".6s"}}></i><i className="hm-p p3" style={{"--d": "1.5s"}}></i>
<div className="hm-debts">
<div className="hm-debt" style={{"--i": "0", "--c": "#2448D8"}}><span className="hm-chip"></span><span className="hm-dt"><b>Credit card 1</b><span className="hm-bar"></span></span><span className="hm-tick"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
<div className="hm-debt" style={{"--i": "1", "--c": "#8F9BF0"}}><span className="hm-chip"></span><span className="hm-dt"><b>Credit card 2</b><span className="hm-bar"></span></span><span className="hm-tick"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
<div className="hm-debt" style={{"--i": "2", "--c": "#15141A"}}><span className="hm-chip"></span><span className="hm-dt"><b>Personal loan</b><span className="hm-bar"></span></span><span className="hm-tick"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
</div>
<div className="hm-right">
<div className="hm-node"><svg className="hm-ring" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="17" /><circle className="f" cx="20" cy="20" r="17" pathLength="1" /></svg><span className="hm-ni"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="hm-nt"><small>You pay</small><b>One monthly deposit</b></span></div>
<div className="hm-call"><span className="hm-av"><i></i><i></i><img src="/assets/img/specialist.jpg" alt="" /></span><span className="hm-ct"><b>Free call first</b><small>Your specialist, no obligation</small></span><span className="hm-ph"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg></span></div>
</div>
</div>
</div></div></>) : null}</div></div>
<div className="ix-main">
<div className="fa-eb">3 quick questions</div>
<h1 className="fa-q">We’ll match you with a <em>debt relief</em> partner</h1>
<p className="fa-help">Answer three quick questions and we’ll find a partner rated by Forbes Advisor to talk you through your options.</p>
<fieldset className="ix-field"><legend className="ix-legend">How much do you have in credit cards and personal loans?</legend>
<div className="ix-opts">{(v.amounts || []).map((o, $index) => (<React.Fragment key={$index}><button type="button" className="ix-opt" aria-pressed={o.on} onClick={o.pick}><span className="ix-l">{o.letter}</span><span className="ix-t">{o.label}</span></button></React.Fragment>))}</div></fieldset>
<div className="fa-note ix-note"><span className="fa-mark" aria-hidden="true"><svg viewBox="0 0 100 100"><rect width="100" height="100" rx="19" fill="#000" /><path d="M57.30 77.82C57.52 77.67 57.57 77.51 57.57 77.05C57.57 76.17 57.42 76.07 55.86 75.90C55.47 75.86 54.46 75.62 53.60 75.36C52.29 74.98 51.95 74.83 51.44 74.40C51.11 74.12 50.84 73.86 50.84 73.82C50.84 73.77 50.66 73.53 50.43 73.28C50.20 73.02 49.96 72.58 49.88 72.26C49.81 71.95 49.63 71.52 49.50 71.30C49.19 70.81 48.97 69.14 48.86 66.53C48.82 65.47 48.68 62.79 48.55 60.58C48.32 56.60 48.25 52.61 48.39 52.23C48.43 52.12 48.63 51.95 48.82 51.85C49.12 51.70 49.63 51.68 52.32 51.75C55.73 51.83 56.74 51.93 57.14 52.22C57.28 52.33 57.58 52.54 57.81 52.70C58.82 53.40 59.40 53.94 59.64 54.39C59.78 54.65 59.99 55.00 60.11 55.16C60.24 55.32 60.48 55.91 60.65 56.48C60.83 57.04 61.04 57.62 61.13 57.76C61.22 57.90 61.33 58.28 61.37 58.60C61.49 59.46 61.67 59.62 62.56 59.62C63.82 59.62 63.71 60.48 63.70 50.41C63.70 44.68 63.66 41.49 63.57 41.19C63.49 40.88 63.35 40.70 63.15 40.62C62.72 40.46 62.10 40.48 61.87 40.66C61.69 40.79 60.91 42.94 60.57 44.23C60.50 44.52 60.30 44.92 60.15 45.10C59.99 45.29 59.77 45.63 59.67 45.85C59.49 46.24 59.22 46.50 57.93 47.59C57.19 48.20 56.06 48.42 52.63 48.59C49.40 48.76 48.99 48.72 48.59 48.27C48.32 47.95 48.32 47.88 48.32 45.40C48.32 42.93 48.43 39.27 48.67 32.99C48.94 26.28 48.93 26.35 49.19 26.07L49.43 25.82L55.33 25.88C58.84 25.91 61.42 25.98 61.70 26.06C61.95 26.12 62.35 26.31 62.60 26.48C62.84 26.64 63.34 26.87 63.72 26.97C64.09 27.08 64.46 27.25 64.55 27.35C64.64 27.46 64.93 27.65 65.20 27.79C66.21 28.31 67.72 29.81 68.23 30.82C68.34 31.02 68.63 31.42 68.89 31.70C69.14 31.98 69.35 32.28 69.35 32.37C69.35 32.45 69.51 32.77 69.69 33.07C69.88 33.36 70.13 33.89 70.24 34.22C70.36 34.56 70.56 34.98 70.69 35.15C70.83 35.33 71.04 35.79 71.16 36.19C71.40 37.00 72.03 38.05 72.38 38.23C72.66 38.39 72.96 38.29 73.63 37.84C74.59 37.19 74.53 37.80 74.40 29.74L74.28 22.54L73.97 22.27L73.66 22.00L50.92 22.00C29.52 22.00 28.16 22.01 27.77 22.21C27.06 22.56 26.96 23.46 27.60 23.88C27.77 23.99 28.32 24.17 28.83 24.28C30.57 24.67 32.23 25.22 32.56 25.52C32.73 25.68 33.00 25.88 33.15 25.96C33.31 26.04 33.51 26.28 33.60 26.50C33.69 26.72 33.90 27.06 34.07 27.25C34.36 27.60 34.49 28.03 35.09 30.53C35.51 32.28 35.62 36.57 35.61 49.58C35.61 62.16 35.47 67.95 35.15 69.17C35.05 69.57 34.86 70.43 34.73 71.09C34.59 71.83 34.40 72.41 34.26 72.60C34.12 72.76 33.88 73.15 33.71 73.46C33.55 73.77 33.29 74.09 33.14 74.17C32.99 74.25 32.73 74.44 32.56 74.60C32.37 74.77 31.90 74.98 31.41 75.11C30.96 75.23 30.47 75.39 30.32 75.46C30.18 75.54 29.53 75.71 28.88 75.85C27.56 76.12 27.27 76.32 27.25 76.96C27.24 77.42 27.43 77.73 27.82 77.89C27.95 77.94 34.58 77.99 42.55 78.00C55.48 78.00 57.07 77.98 57.30 77.82Z" fill="#fff" /></svg></span><span><b>What debts count?</b> Credit cards and personal loans. Not medical bills, car loans, mortgages or student loans.</span></div>
<button type="button" className={`fa-btn ix-btn ${v.amountOff ?? ""}`} onClick={v.next}>See if you qualify <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
</div>
</div>

</>) : null}

{truthy(v.s1) ? (<>
<div className="fa-eb">Your payments</div>
<h1 className="fa-q">Are you <em>behind</em> on payments?</h1>
<p className="fa-help">We are here to listen. Our partners help people in every situation.</p>
<div className="fa-div"><div className="fa-yn">{(v.yn || []).map((o, $index) => (<React.Fragment key={$index}><button type="button" className={`fa-ynb ${o.cls ?? ""}`} aria-pressed={o.on} onClick={o.pick}><span>{o.label}</span></button></React.Fragment>))}</div></div>
</>) : null}

{truthy(v.s2) ? (<>
<div className="fa-eb">Your debt</div>
<h1 className="fa-q">Which <em>kinds of debt</em> do you have?</h1>
<p className="fa-help">You don’t need exact balances. Our partners can help with credit card and personal loan debt.</p>
<div className="fa-div"><p className="fa-legend">Tap all that apply</p><div className="fa-checks">{(v.types || []).map((o, $index) => (<React.Fragment key={$index}><button type="button" className="fa-chk" aria-pressed={o.on} onClick={o.pick}><span className="fa-badge sm">{truthy(o.t0) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /><path d="M6 15h4" /></svg></>) : null}{truthy(o.t1) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M12 11v7M14 12.5h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9.5" /></svg></>) : null}{truthy(o.t2) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M12 11v6M9 14h6" /></svg></>) : null}{truthy(o.t3) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg></>) : null}{truthy(o.t4) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /><path d="M12 13v5M13.5 14h-2.25a1.25 1.25 0 0 0 0 2.5h1.5a1.25 1.25 0 0 1 0 2.5H10" /></svg></>) : null}{truthy(o.t5) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M8 12h8" /></svg></>) : null}</span><span className="fa-cl">{o.label}</span><span className="fa-sq"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></button></React.Fragment>))}</div><div className="fa-note fa-notcov"><span className="fa-nc-i" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg></span><span><b>Other debts aren’t covered.</b> Our partners don’t include medical bills, store cards, payday loans, car loans, mortgages or student loans.</span></div>
<button type="button" className={`fa-btn ${v.typesOff ?? ""}`} onClick={v.next}>Continue <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
<div className="fa-claims"><span><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" /><path d="M9 12l2 2 4-4" /></svg> Secured by Forbes Advisor</span><span><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M14.8 9.2c-.4-.9-1.5-1.5-2.8-1.5-1.7 0-2.9.9-2.9 2.1 0 2.7 6 1.4 6 4.3 0 1.2-1.3 2.2-3.1 2.2-1.4 0-2.6-.6-3-1.6M12 6v1.7M12 16.3V18" /></svg> Free to use</span><span><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg> No credit check</span></div></div>
</>) : null}



{truthy(v.s4) ? (<>
<div className="mt"><div className="mt-l">
<div className="fa-wbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={v.ld}><span className="fa-track"><i style={{width: `${v.ld ?? ""}%`}}></i></span><b>{v.ld}% complete</b></div>
<div className="gap"><div className="fa-eb">Matching</div></div>
<h1 className="fa-q">Finding your <em>best match</em>…</h1>
<p className="fa-help">We’re comparing partners rated by Forbes Advisor against your answers.</p>
<div className="gap"><div className="fa-wait" aria-live="polite">{(v.ldRows || []).map((r, $index) => (<React.Fragment key={$index}><div className={`r ${r.cls ?? ""}`}><i><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg></i><span>{r.label}</span><em>{r.state}</em></div></React.Fragment>))}</div></div></div><div className="mt-v"><img className="mt-img" src="/assets/img/man-phone.webp" alt="A man smiling with relief at his phone, a hand on his chest." /><div className="mt-cards" aria-hidden="true">{(v.ldCards || []).map((c, $index) => (<React.Fragment key={$index}><div className="mt-card"><span className="mt-ic">{truthy(c.i0) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" /><path d="M9 12l2 2 4-4" /></svg></>) : null}{truthy(c.i1) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg></>) : null}{truthy(c.i2) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6" /><path d="M15.5 13.2L17 22l-5-3-5 3 1.5-8.8" /></svg></>) : null}{truthy(c.i3) ? (<><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg></>) : null}</span><span className="mt-tx"><b>{c.t}</b><small>{c.s}</small></span></div></React.Fragment>))}</div></div></div>
</>) : null}

{truthy(v.s5) ? (<>
<div className="fa-eb">Last step</div>
<h1 className="fa-q">Where can your <em>specialist</em> call you?</h1>
<p className="fa-help">Your matched partner calls once to talk through your options. The call is free, with no obligation.</p>
<div className="fa-div"><label className="fa-flabel" htmlFor="fa-phone">Mobile number</label><div className="fa-phone"><span className="fa-cc">+1</span><span className={`fa-inw ${v.phoneCls ?? ""}`}><input id="fa-phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(555) 014-2290" value={v.phone} onChange={v.onPhone} /><span className="fa-ok"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></span></div>
<p className="fa-sec"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg> Secured by Forbes Advisor</p>
<button type="button" className={`fa-consent ${v.consentCls ?? ""}`} aria-pressed={v.consentOn} onClick={v.toggleConsent}><span className="fa-sq"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span>By clicking “Agree &amp; Continue”, I agree that Forbes Advisor and its partners, including Accredited Debt Relief, may call or text me about debt relief at the number above, including by automated technology and prerecorded messages. Consent is not a condition of purchase. Message and data rates may apply. Message frequency varies. Reply STOP to opt out. I also agree to the Privacy Policy and Terms of Use.</span></button>
{truthy(v.consentErr) ? (<><p className="fa-err">Please check the box to continue.</p></>) : null}
<button type="button" className="fa-btn" onClick={v.submit}>Agree &amp; Continue <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button></div>
</>) : null}

{truthy(v.s6) ? (<>
<div className="fa-match">
<div className="fa-banner"><div className="fa-bn-in"><p className="fa-bn-eb">Your match</p><p className="fa-bn-h">You’re matched with Accredited Debt Relief</p><p className="fa-bn-s">Picked from partners rated by Forbes Advisor, based on your answers.</p></div></div>
<div className="fa-mbody"><div className="fa-mhead"><b>Accredited Debt Relief</b><span className="xs-ph fa-plogo"></span></div>
<span className="fa-tag">Debt settlement</span>
<p className="fa-why">Why you matched</p>
<ul className="fa-ticks">{(v.why || []).map((w, $index) => (<React.Fragment key={$index}><li><span className="fa-tc"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>{w}</li></React.Fragment>))}</ul>
<a className="fa-btn" href="#/results-no-pii" style={{textDecoration: "none"}}>See my results <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
<p className="fa-count">Your top three, compared side by side</p></div></div>
</>) : null}



</main>

<aside className="ab-rail" aria-label="Your match so far"><div className="rl">
<p className="rl-bar">Your debt relief match</p>
<div className="rl-top"><div className="rl-g"><div className="rl-gauge"><svg viewBox="0 0 100 56" width="96" height="54" aria-hidden="true"><path d="M 6 50 A 44 44 0 0 1 94 50" className="t" /><path d="M 6 50 A 44 44 0 0 1 94 50" className="f" style={{strokeDashoffset: v.builtOff}} /></svg><b>{v.built}%</b></div><p className="rl-gl">Match built</p></div><div><p className="rl-title">{v.railTitle}</p><p className="rl-status">{v.railStatus}</p></div></div>
<div className="rl-sec"><p className="rl-h">What we’re matching on</p>
<div className="rl-list"><dl className="rl-rows">{(v.rows || []).map((r, $index) => (<React.Fragment key={$index}><div className={r.cls}><dt>{r.k}</dt><dd><span className="rl-i rl-ok"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg></span><span className="rl-i rl-wait"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg></span>{r.v}</dd></div></React.Fragment>))}</dl></div></div>
<div className="rl-call"><p className="rl-tip"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f9a74" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg><span><b>Why this matters.</b> Checking your options won’t affect your credit score.</span></p></div>
</div></aside>
{truthy(v.sheetMount) ? (<>
<div className="fa-seat"><button type="button" className="fa-scrim" aria-label="Close match" onClick={v.closeSheet}></button>
<div id="fa-sheet" className="fa-sheet" role="dialog" aria-modal="true" aria-label="Your debt relief match"><button type="button" className="fa-sheet-x" aria-label="Close match" onClick={v.closeSheet}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
<div className="rl rl-in-sheet" role="document">
<p className="rl-bar">Your debt relief match</p>
<div className="rl-top"><div className="rl-g"><div className="rl-gauge"><svg viewBox="0 0 100 56" width="96" height="54" aria-hidden="true"><path d="M 6 50 A 44 44 0 0 1 94 50" className="t" /><path d="M 6 50 A 44 44 0 0 1 94 50" className="f" style={{strokeDashoffset: v.builtOff}} /></svg><b>{v.built}%</b></div><p className="rl-gl">Match built</p></div><div><p className="rl-title">{v.railTitle}</p><p className="rl-status">{v.railStatus}</p></div></div>
<div className="rl-sec fa-acc" data-open={v.accOpen}><h3 className="rl-acc-h"><button type="button" className="rl-acc-t" aria-expanded={v.accOpen} aria-controls="fa-acc-panel" onClick={v.toggleAcc}><span>What we’re matching on</span><svg className="rl-acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button></h3>
<div className="rl-acc-p" id="fa-acc-panel"><div className="rl-acc-b"><div className="rl-list"><dl className="rl-rows">{(v.rows || []).map((r, $index) => (<React.Fragment key={$index}><div className={r.cls}><dt>{r.k}</dt><dd><span className="rl-i rl-ok"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg></span><span className="rl-i rl-wait"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg></span>{r.v}</dd></div></React.Fragment>))}</dl></div></div></div></div>
<div className="rl-call"><p className="rl-tip"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f9a74" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg><span><b>Why this matters.</b> Checking your options won’t affect your credit score.</span></p></div>
</div></div></div>
</>) : null}


</div></div>

<footer className="ab-foot"><span className="ab-sec"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg> Secured by Forbes Advisor</span><nav><a href="#">Privacy Policy</a><a href="#">Terms</a><a href="#">Licenses</a><a href="#">Limit the Use of My Sensitive Personal Information</a></nav></footer>
</div></div>
  );
}
