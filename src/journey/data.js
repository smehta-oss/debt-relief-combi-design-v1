/* Journey content. Copy comes from the exported jr2-* screens.
   Step 0 forks the journey: answers A/B go to the loan path, C/D to the relief path. */

export const TOTAL = 5;

export const BILLS = {
  id: 'bills',
  eyebrow: () => 'Let’s start with you',
  q: 'How are your bills going right now?',
  help: 'There’s no wrong answer. Knowing where you are today helps us show you options that actually fit.',
  note: ['Just between us.', 'Your answer only helps us point you the right way. Nothing is shared until you say so.'],
  type: 'single',
  options: [
    { v: 'top', label: 'I’m on top of everything', short: 'On top of everything', path: 'loan' },
    { v: 'tight', label: 'Paying on time, but it’s tight', short: 'Paying on time, but tight', path: 'loan' },
    { v: 'missed', label: 'I’ve missed a payment or two', short: 'Missed a payment or two', path: 'relief' },
    { v: 'behind', label: 'I’m behind on several bills', short: 'Behind on several bills', path: 'relief' },
  ],
};

const CONTACT_NOTE = 'By continuing, you agree that Forbes Advisor and its partners may contact you about your options by phone, text or email, including with automated technology. Consent isn’t required to get a loan or service. Message and data rates may apply.';

export const PATHS = {
  loan: {
    name: 'Personal loan',
    results: '#/results-loan',
    tip: 'Seeing your offers uses a soft credit check. Your score won’t change.',
    switchText: ['Bills feeling harder than that?', 'See debt relief instead'],
    rail: [
      'You’re paying on time, so a fixed-rate loan could work well.',
      'Halfway there. Next, your credit, so lenders can show real rates.',
      'Almost done. Lenders who work with your credit are lining up.',
      'Your matches are ready. One last step to see them.',
    ],
    steps: [
      {
        id: 'purpose', row: 'What it’s for', layout: 'two',
        eyebrow: () => 'Personal loan',
        q: 'What would the money help with?',
        help: 'Some lenders offer better rates for certain uses, so this helps us find the right ones for you.',
        note: ['Good to know.', 'You’ll see your rate and monthly payment before you agree to anything.'],
        type: 'single',
        options: ['Wedding', 'Home improvement', 'Car purchase or repair', 'Moving', 'Medical bills', 'Combining credit card balances', 'Something else'].map((l) => ({ v: l, label: l })),
      },
      {
        id: 'amount', row: 'How much', layout: 'two keep',
        eyebrow: (a) => `Personal loan · ${a.purpose || ''}`,
        q: 'How much are you hoping to borrow?',
        help: 'A rough range is fine. You’ll see the exact monthly payment before you accept.',
        note: ['A tip from us.', 'Borrowing only what you need keeps your monthly payment lower. Most personal loans run 2 to 7 years.'],
        type: 'single',
        options: ['Up to $5,000', '$5,000–$10,000', '$10,000–$25,000', '$25,000–$50,000', '$50,000+'].map((l) => ({ v: l, label: l })),
      },
      {
        id: 'credit', row: 'Your credit',
        eyebrow: (a) => `Personal loan · ${a.amount || ''}`,
        q: 'How would you describe your credit?',
        help: 'Your best guess is fine. It helps us show lenders who are likely to say yes.',
        note: ['No surprises.', 'Lenders run a soft check to confirm your rate. It doesn’t affect your score.'],
        type: 'single',
        options: ['Excellent (720+)', 'Good (680–719)', 'Fair (620–679)', 'Poor (under 620)', 'I’m not sure'].map((l) => ({ v: l, label: l })),
      },
      {
        id: 'contact', row: 'How to reach you',
        eyebrow: () => 'Personal loan · Last step',
        q: 'Where should we send your offers?',
        help: () => 'We’ll show your matches on the next screen and email you a copy to come back to.',
        type: 'contact',
        fields: ['name', 'email', 'phone'],
        phoneHint: 'Only used if a lender needs to confirm something.',
        consent: CONTACT_NOTE,
        cta: 'See my loan offers',
      },
    ],
  },
  relief: {
    name: 'Debt relief',
    results: '#/results-relief',
    tip: 'No upfront fees. Relief companies can’t charge until they settle a debt.',
    switchText: ['Only need to borrow for something?', 'See personal loans instead'],
    rail: [
      'You mentioned falling behind. A specialist can help you build a plan.',
      'Halfway there. These are the kinds of debt specialists can usually help with.',
      'Almost done. We’ll match you with a specialist who has time for you.',
      'Your match is ready. One last step to see it.',
    ],
    steps: [
      {
        id: 'owed', row: 'What you owe', layout: 'two keep',
        eyebrow: () => 'Debt relief',
        q: 'Roughly how much do you owe in total?',
        help: 'Thank you for telling us. You’re far from alone. Count credit cards, personal loans and medical bills, but not your mortgage or car loan.',
        note: ['Why we ask.', 'Relief programs usually start at around $7,500 of debt. If yours is lower, we’ll show you a simpler option.'],
        type: 'single',
        options: ['Under $7,500', '$7,500–$15,000', '$15,000–$30,000', '$30,000–$50,000', '$50,000+'].map((l) => ({ v: l, label: l })),
      },
      {
        id: 'types', row: 'Types of debt', layout: 'two',
        eyebrow: (a) => `Debt relief · ${a.owed || ''}`,
        q: 'What kinds of debt do you have?',
        help: 'Pick all that apply. Some specialists focus on certain types, so this helps us find the right one.',
        note: ['Good to know.', 'Mortgages, car loans and most student loans usually can’t be included in a relief plan.'],
        type: 'multi',
        options: [
          { v: 'cards', label: 'Credit cards', short: 'cards' },
          { v: 'medical', label: 'Medical bills', short: 'medical bills' },
          { v: 'loans', label: 'Personal loans', short: 'personal loans' },
          { v: 'store', label: 'Store cards', short: 'store cards' },
          { v: 'other', label: 'Something else', short: 'other' },
        ],
      },
      {
        id: 'time', row: 'Best time to call',
        eyebrow: () => 'Debt relief · Free call',
        q: 'When’s a good time for a free call?',
        help: 'A specialist walks you through your options. No pressure, and no obligation to sign up.',
        note: ['What to expect.', 'About 15 minutes. Have a rough idea of your balances, but no documents are needed.'],
        type: 'single',
        options: [
          { v: 'morning', label: 'Morning (9am–12pm)', short: 'Morning', when: 'in the morning' },
          { v: 'afternoon', label: 'Afternoon (12pm–5pm)', short: 'Afternoon', when: 'in the afternoon' },
          { v: 'evening', label: 'Evening (5pm–8pm)', short: 'Evening', when: 'in the evening' },
          { v: 'any', label: 'Any time works', short: 'Any time', when: 'at a time that suits you' },
        ],
      },
      {
        id: 'contact', row: 'How to reach you',
        eyebrow: () => 'Debt relief · Last step',
        q: 'Who should your specialist ask for?',
        help: (a, step) => {
          const t = PATHS.relief.steps[2].options.find((o) => o.v === a.time);
          return `Your match is ready on the next screen. Your specialist will call ${t ? t.when : 'soon'}${t ? ', as you asked' : ''}.`;
        },
        type: 'contact',
        fields: ['name', 'phone', 'email'],
        phoneHint: 'This is how your specialist will reach you.',
        consent: CONTACT_NOTE,
        cta: 'See my match',
      },
    ],
  },
};

/* What the rail shows for an answered step */
export function summarize(step, value) {
  if (value == null || value === '' || (Array.isArray(value) && !value.length)) return null;
  if (step.type === 'multi') {
    const s = step.options.filter((o) => value.includes(o.v)).map((o) => o.short).join(', ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  const o = step.options.find((x) => x.v === value);
  return o ? (o.short || o.label) : String(value);
}
