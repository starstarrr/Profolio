// Content for the "Make Something Up" home page.
// Every statement the arrival can confirm lives in `sources`, with where it comes from.
// PLACEHOLDER entries are slots for Xingran's own words and are never matched or shown as fact.

export type SourceRef = { label: string; href?: string };
export type SourceLine = {
  id: string;
  text: string; // the sentence a claim must be found in (BeagleDocs' locate rule)
  from: SourceRef[];
  kind: 'work' | 'me';
  placeholder?: boolean;
};

export const sources: SourceLine[] = [
  {
    id: 'ubc',
    kind: 'me',
    text: 'Xingran studies Computer Science at the University of British Columbia and graduates in December 2028.',
    from: [{ label: 'Xingran, confirmed for this site' }],
  },
  {
    id: 'checks',
    kind: 'work',
    text: 'She builds AI features that check the model’s work before anyone sees it.',
    from: [
      { label: 'BeagleDocs · extraction/service.py', href: 'https://github.com/starstarrr/PaperTrail/blob/main/services/api/papertrail/extraction/service.py#L178-L183' },
      { label: 'PetalPal · lib/insight-validate.js', href: 'https://github.com/Jastrevia/Petalpal/blob/main/lib/insight-validate.js#L15-L18' },
      { label: 'ReviewLens · AiFindingValidator.java', href: 'https://github.com/starstarrr/ReviewLens-AI/blob/main/src/main/java/com/reviewlens/service/ai/AiFindingValidator.java#L67-L73' },
    ],
  },
  {
    id: 'cofounded',
    kind: 'work',
    text: 'She co-founded PetalPal with Jinyin Cao.',
    from: [{ label: 'Jastrevia/Petalpal · README.md, Team', href: 'https://github.com/Jastrevia/Petalpal#-team' }],
  },
  {
    id: 'twice',
    kind: 'work',
    text: 'She wrote the same search engine twice, in C++20 and in Python, and property tests check that both return the same results.',
    from: [{ label: 'PaperTrail · tests/property/test_engine_parity.py', href: 'https://github.com/starstarrr/PaperTrail/blob/main/services/api/tests/property/test_engine_parity.py' }],
  },
  {
    id: 'crashed',
    kind: 'work',
    text: 'She crashed Cassandra nodes on purpose and wrote down five investigations of what the logs said.',
    from: [
      { label: 'cassandra-log-viewer · scripts/trouble.sh', href: 'https://github.com/starstarrr/cassandra-log-viewer/blob/main/scripts/trouble.sh' },
      { label: 'cassandra-log-viewer · TROUBLESHOOTING.md', href: 'https://github.com/starstarrr/cassandra-log-viewer/blob/main/TROUBLESHOOTING.md' },
    ],
  },
  // Xingran's own words (December 2026, translated from her Chinese), shown on the back of the "Source: me" photo.
  {
    id: 'useful',
    kind: 'me',
    text: 'She loves building useful apps, and she is happiest when everyone can use them.',
    from: [{ label: 'Xingran, in her own words' }],
  },
  // Events in "Source: me". The award is on the organizers' results page; cmd-f is her photos and her account.
  {
    id: 'ideathon',
    kind: 'me',
    text: 'She won the CAPACity Choice Award at IDEAthon 2026 for The Living Plaza, with Jinyin Cao, Yvette Wu and Anna Wang.',
    from: [{ label: 'ReROW · IDEAthon 2026 results', href: 'https://rerow.ubc.ca/ideathon-2026/' }],
  },
  {
    id: 'cmdf',
    kind: 'me',
    text: 'She built PetalPal v2 with Jinyin Cao at cmd-f 2026, a 24-hour hackathon.',
    from: [{ label: 'Xingran, with her cmd-f 2026 photos' }],
  },
];

// Ready-made slips. Each true one is an exact phrase from its source line, so the real rule finds it.
export type Slip = { text: string; source?: string; placeholder?: boolean };
export const slips: Slip[] = [
  { text: 'builds AI features that check the model’s work', source: 'checks' },
  { text: 'wrote the same search engine twice', source: 'twice' },
  { text: 'crashed Cassandra nodes on purpose', source: 'crashed' },
  { text: 'co-founded PetalPal with Jinyin Cao', source: 'cofounded' },
  { text: 'loves building useful apps', source: 'useful' },
];

// One made-up claim per visit, about mindset only.
export const jokes = ['trusts whatever the model says', 'ships it and hopes for the best', 'never reads the logs'];

// BeagleDocs station: the demo semester from starstarrr/PaperTrail,
// services/api/papertrail/demo/fixtures, rendered for Sunday, November 29, 2026 (the README's demo day).
// Markdown heading marks and HTML tags are removed; the sentences are unchanged.
// `excerpt` is the part shown on the Playset mat: a verbatim substring of `text`.
export type Doc = { id: string; file: string; title: string; meta?: string[]; text: string; excerpt: string };
export const demoDay = 'Sunday, November 29, 2026';
export const docs: Doc[] = [
  {
    id: 'guide',
    excerpt: 'Applications must be submitted through the Awards Portal by Tuesday, December 15, 2026 at 11:59 p.m. Pacific Time. Late applications will not be considered.',
    file: 'scholarship_guide.md',
    title: 'Global Leaders Scholarship 2027 — Application Guide',
    text: `Office of Awards and Financial Aid, Pacific Coast University

The Global Leaders Scholarship recognizes international undergraduate students who show academic excellence and community leadership. Each award is valued at $10,000 for one academic year.

How to apply

Applications must be submitted through the Awards Portal by Tuesday, December 15, 2026 at 11:59 p.m. Pacific Time. Late applications will not be considered.

You must provide two reference letters from instructors who have taught you in the past two years. Referees submit their letters directly through the portal.

Applicants are required to submit a personal statement of no more than 800 words describing a leadership experience.`,
  },
  {
    id: 'email',
    excerpt: 'I am travelling to a conference for most of the next few weeks, so I need at least three weeks to write a strong letter. Please send me your CV and a draft of your personal statement by December 2 so I can start before I leave.',
    file: 'prof_chen_reference.eml',
    title: 'Re: Reference letter for the Global Leaders Scholarship',
    meta: ['From: Dr. Mei Chen', 'Date: Sat, 28 Nov 2026'],
    text: `Hi Alex,

Thanks for thinking of me. I would be happy to write a reference letter for the Global Leaders Scholarship.

I am travelling to a conference for most of the next few weeks, so I need at least three weeks to write a strong letter. Please send me your CV and a draft of your personal statement by December 2 so I can start before I leave.

Best regards,
Mei Chen`,
  },
  {
    id: 'tuition',
    excerpt: 'Spring term tuition of $8,420.50 is due on Tuesday, December 8, 2026.',
    file: 'tuition_statement.html',
    title: 'Student Account Statement — Spring Term',
    text: `Student: Alex Rivera

Spring term tuition of $8,420.50 is due on Tuesday, December 8, 2026.

A late payment fee of $150 applies to balances not paid by the due date.

You can pay online through the Student Service Centre or by international wire transfer.`,
  },
];

// The three obligations BeagleDocs' offline rules extract for the chain, with their durations
// (extraction/rules.py: "personal statement" 5 days, "three weeks" 21 days, a deadline 1 day).
// Days count from the demo day (0 = Nov 29). Running the real engine on these gives 11 days short.
export const chain = {
  tasks: [
    { id: 'cv', doc: 'email', title: 'Send me your CV and a draft of your personal statement so I can start before I leave', short: 'Send the CV and draft', duration: 5, due: 3,
      quote: 'Please send me your CV and a draft of your personal statement by December 2 so I can start before I leave.' },
    { id: 'letter', doc: 'email', title: 'Allow three weeks to write a strong letter', short: 'Three weeks for the letter', duration: 21, due: null,
      quote: 'I am travelling to a conference for most of the next few weeks, so I need at least three weeks to write a strong letter.' },
    { id: 'submit', doc: 'guide', title: 'Submit applications through the Awards Portal', short: 'Submit the application', duration: 1, due: 16,
      quote: 'Applications must be submitted through the Awards Portal by Tuesday, December 15, 2026 at 11:59 p.m. Pacific Time.' },
  ],
  edges: [['cv', 'letter'], ['letter', 'submit']] as [string, string][],
};

// Quotes to try, from services/api/tests/unit/test_trust.py (TestEvidence), applied to these documents.
export const quoteTries = [
  { label: 'The real tuition line', text: 'Spring term tuition of $8,420.50 is due on Tuesday, December 8, 2026.' },
  { label: 'Same line, $9,000', text: 'Spring term tuition of $9,000 is due on Tuesday, December 8, 2026.' },
  { label: 'Just “due”', text: 'due' },
  { label: 'Shouted, extra spaces', text: 'APPLICATIONS   must be submitted   through the AWARDS PORTAL' },
];

export const dayLabel = (d: number) => {
  const date = new Date(Date.UTC(2026, 10, 29 + d));
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};
