export const SCREENS = [
  { slug: "landing-borrow-or-debt", group: "Landing pages", title: "Borrow or get out of debt (interactive)", load: () => import('./screens/LandingBorrowOrDebt/index.jsx') },
  { slug: "landing-bento-video", group: "Landing pages", title: "Video hero and bento", load: () => import('./screens/LandingBentoVideo/index.jsx') },
  { slug: "jr2-01-bills", group: "Journey (fork)", title: "1 \u00b7 Bills", load: () => import('./screens/Jr201Bills/index.jsx') },
  { slug: "jr2-02l-purpose", group: "Journey (fork)", title: "2 \u00b7 Loan \u00b7 Purpose", load: () => import('./screens/Jr202lPurpose/index.jsx') },
  { slug: "jr2-03l-amount", group: "Journey (fork)", title: "3 \u00b7 Loan \u00b7 Amount", load: () => import('./screens/Jr203lAmount/index.jsx') },
  { slug: "jr2-04l-credit", group: "Journey (fork)", title: "4 \u00b7 Loan \u00b7 Credit", load: () => import('./screens/Jr204lCredit/index.jsx') },
  { slug: "jr2-05l-contact", group: "Journey (fork)", title: "5 \u00b7 Loan \u00b7 Contact", load: () => import('./screens/Jr205lContact/index.jsx') },
  { slug: "jr2-02r-owed", group: "Journey (fork)", title: "2 \u00b7 Relief \u00b7 What you owe", load: () => import('./screens/Jr202rOwed/index.jsx') },
  { slug: "jr2-03r-types", group: "Journey (fork)", title: "3 \u00b7 Relief \u00b7 Types of debt", load: () => import('./screens/Jr203rTypes/index.jsx') },
  { slug: "jr2-04r-time", group: "Journey (fork)", title: "4 \u00b7 Relief \u00b7 Best time to call", load: () => import('./screens/Jr204rTime/index.jsx') },
  { slug: "jr2-05r-contact", group: "Journey (fork)", title: "5 \u00b7 Relief \u00b7 Contact", load: () => import('./screens/Jr205rContact/index.jsx') },
  { slug: "results-loan", group: "Journey (fork)", title: "Loan results", load: () => import('./screens/ResultsLoan/index.jsx') },
  { slug: "results-relief", group: "Journey (fork)", title: "Relief results", load: () => import('./screens/ResultsRelief/index.jsx') },
  { slug: "advisor-blue", group: "No PII short journey", title: "Advisor Blue journey", load: () => import('./screens/AdvisorBlue/index.jsx') },
  { slug: "results-no-pii", group: "No PII short journey", title: "Results", load: () => import('./screens/ResultsNoPii/index.jsx') },
];

export const AB_VARIANTS = [{"name": "Intro (debt amount)", "query": "step=0"}, {"name": "Intro (plan animation)", "query": "step=0&intro=plan"}, {"name": "1 \u00b7 Goal", "query": "step=1"}, {"name": "2 \u00b7 Behind on payments", "query": "step=2"}, {"name": "3 \u00b7 Types of debt", "query": "step=3"}, {"name": "4 \u00b7 Matching (loader)", "query": "step=4"}, {"name": "5 \u00b7 Phone", "query": "step=5"}, {"name": "6 \u00b7 Done", "query": "step=6"}];
