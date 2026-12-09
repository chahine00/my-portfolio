// Axihex's identity, as the website shows it today (this file is the source, not any older document):
// - the home page's "What we build": the capabilities
// - the Studio page (/studio, StudioPage.tsx), from general to detailed: the opening and the three
//   lines of work (offerings), the engine (what goes in, what comes out), the five pillars, then a
//   section per pillar: "How we think" (Explore: three lenses), "What we build" (Build: the
//   capabilities; Showcase: where products live), and the philosophy and the closing invitation
//   (Grow). One name per idea across all of them: the three lines of work are always Axihex
//   Originals, Client work and Studio notes
// - the Contact form's topics
// The home page's Studio paragraph and title live in src/data/studio.ts.
// Plain data: the build also reads it (scripts/prerender.ts), so search engines see the same words.
//
// The identity in one line: Axihex spots opportunities and builds its own products around them
// first (opportunity → product thinking → engineering), and also takes on projects for clients and
// founders. Keep it honest: nothing presented as launched or bigger than it is.

import type { IconName } from '../components/iconNames.ts'

// The Studio page's opening (under "The right time. The right idea. Built right."): the five pillars
// as one story (explore, build, showcase, share, grow). Our own products lead; clients follow.
// Writing rule for this page: plain words a visitor uses, no slogans ("transforming ideas",
// "cutting-edge", "solutions"), and nothing presented as launched before it is.
export const studioLead =
  'Axihex is an independent software studio. We build our own digital products, from practical tools to playful experiences. We also partner with clients to shape, build, and launch theirs.'

// The home hero's one line under the headline: what Axihex does, said once, for a visitor who
// only gives it a few seconds (the shapes behind it carry no labels). "Digital products", not
// "apps": beside a phone in the animation, "apps" read as mobile-only, while the studio also makes
// SaaS, online stores, tools and playful experiences. Both sides of the studio in its last words:
// our own (Axihex Originals) and yours (client work).
export const heroLine = 'We design, engineer and launch digital products — our own and yours.'

// The hero's shapes as a short tour (HomeHero.tsx, AxihexCanvas.tsx): one step per shape, in the
// canvas's order (the mark, a bulb, a phone, a browser, a controller, a honeycomb). Each says what
// the shape means in one line, and leads to where that lives on the site. "products": goes to the
// products once there are some to show (else "to").
export const heroTour: {
  title: string
  text: string
  to: string
  state?: { topic: Topic }
  products?: boolean
}[] = [
  { title: 'Axihex', text: 'Independent software studio, Beirut', to: '/studio' },
  { title: 'Your idea', text: 'We shape the first version with you', to: '/#contact', state: { topic: 'project' } },
  { title: 'Mobile apps', text: 'iOS & Android, built once for both', to: '/#build' },
  { title: 'Web apps', text: 'SaaS, online stores & dashboards', to: '/#build' },
  { title: 'Axihex Originals', text: 'Our own apps, tools & games', to: '/studio', products: true },
  { title: 'One studio', text: 'Explore · Build · Showcase · Share · Grow', to: '/studio' },
]

// The home page's proof strip, right under the hero: where the work has actually shipped, as small
// icons after "Shipped to", then where the studio is. Keep it true and checkable on the site (the
// work's results, src/data/projects.ts): only places it's live (Cinetwork is on both stores and
// the web).
export const shippedTo: { icon: IconName; label: string }[] = [
  { icon: 'apple', label: 'App Store' },
  { icon: 'play', label: 'Google Play' },
  { icon: 'globe', label: 'Web' },
]
export const proof: string[] = ['Independent studio, Beirut']

// The home page's manifesto (Manifesto.tsx): the Axihex difference, in one statement. The
// difference from a hired team: we make products of our own, so we build a client's like owners.
// "accent": the words lit in the gradient. "lead": the reason, under the statement. "We build",
// not "we ship": nothing presented as launched before it is.
export const manifesto = {
  label: 'The Axihex difference',
  statement: 'Owners, not contractors.',
  accent: ['Owners,'],
  lead: 'We build our own products. So we build yours like owners, not contractors.',
}

// "Working with us" (home page, WorkingWithUs.tsx): what a client project looks like, in three
// steps, in the Studio page's words ("For your idea"). No promises the studio can't keep.
export const workSteps: { title: string; text: string }[] = [
  { title: 'Shape the first version', text: 'We define who it’s for and choose what belongs in version one, before anything is built.' },
  { title: 'Build it together', text: 'You see it working early and often, and every decision is made with you.' },
  { title: 'Launch and grow', text: 'We plan the launch with you, ship it, and plan what comes next.' },
]

// Under the Contact section's intro: what happens after someone writes. Keep it true.
export const contactNext = 'We read every message ourselves and reply by email. If it’s a fit, we start with a short call.'
// The line under "Let's talk." (Contact.tsx).
export const contactIntro =
  'Planning a project, exploring a collaboration or need help with something we built? We’d love to hear from you.'

// The three things you'll find from Axihex (cards under the Studio page's opening). Our own products first.
export const offerings: { title: string; text: string; icon: IconName }[] = [
  { title: 'Axihex Originals', text: 'Apps, tools, games, and digital services we create and own.', icon: 'box' },
  { title: 'Client work', text: 'We help you decide what belongs in the first version and build it with you.', icon: 'briefcase' },
  { title: 'Studio notes', text: 'Experiments, engineering lessons, and things we learn along the way, shared on the blog.', icon: 'book' },
]

// The Axihex philosophy, at the end of the Studio page: a product doesn't have to be used every day
// to be worth making. One that becomes part of someone's routine, and one that's exactly right for
// a single moment (a tool, an app, an experience, a game), are both worth building.
export const philosophy =
  'Some products earn a place in someone’s everyday life. Others are just right for one moment. Both are worth building.'

// The five pillars: the Studio page's honeycomb, in order around the hexagon (clockwise from the
// top), with "Your idea" closing the cycle. Each one's panel shows its statement (always starting
// with a verb), text, examples and link. "link": where that pillar lives on this site, so the five
// don't blur together: Explore → how we think and Build → what we build (both further down the
// Studio page), Showcase → the work, Share → the blog, Grow → the Contact form, set to
// collaboration. "state" goes with the link: { topic } picks the Contact form's topic.
export interface Pillar {
  word: string
  statement: string
  text: string
  examples: string[]
  icon: IconName
  link: { to: string; label: string; state?: { topic: Topic } }
}

export const pillars: Pillar[] = [
  {
    word: 'Explore',
    statement: 'Find out what’s worth building.',
    // Where Axihex sees an opportunity, it tries it: not limited to one kind of product.
    text: 'For our own ideas, we test what people would use, enjoy, or pay for, and why now is the right time. For client projects, we start with the goal, the audience, and what the software needs to do.',
    examples: ['Testing what people want', 'Checking the timing', 'Starting from client goals'],
    icon: 'compass',
    // "How we think", further down the Studio page: how we decide what to build.
    link: { to: '/studio#approach', label: 'How we find opportunities' },
  },
  {
    word: 'Build',
    statement: 'Make it real: ours and yours.',
    text: 'We build products we own and develop software with clients. Either can be an e-commerce site, a SaaS platform, a mobile app, or an interactive experience. We choose the features and technology around what the product needs.',
    examples: ['Axihex Originals', 'Client work', 'E-commerce, SaaS, mobile & interactive'],
    icon: 'layers',
    // What gets built: "What we build", further down the Studio page. (The finished work is
    // Showcase's link.)
    link: { to: '/studio#capabilities', label: 'See what we build' },
  },
  {
    // Showcase shows the work (proof); Share gives the knowledge away. Different links make it clear.
    word: 'Showcase',
    statement: 'Show what shipped, and our part in it.',
    // About the work only: the founder's own experience lives on the Founder page (/background).
    text: 'Each project shows who it serves, what it does, and what we contributed. We credit Axihex Originals, independent client projects, and our founder’s work on other teams clearly.',
    examples: ['Who it serves', 'What it does', 'What we contributed'],
    icon: 'spark',
    link: { to: '/#projects', label: 'See the work' },
  },
  {
    word: 'Share',
    statement: 'Give back what we learn.',
    text: 'What we learn while building is worth passing on: articles, case studies and lessons from real projects, never anything confidential.',
    examples: ['Technical articles', 'Engineering case studies', 'Open-source & free tools'],
    icon: 'share',
    link: { to: '/blog', label: 'Read the blog, tutorials & tools' },
  },
  {
    word: 'Grow',
    statement: 'Earn the next opportunity.',
    text: 'Growth through real work and relationships, not by looking bigger than we are: new clients, partners, collaborators, and a team when the work calls for it.',
    examples: ['Client & partner relationships', 'Collaborating with makers', 'Reinvesting in new ideas'],
    icon: 'trend',
    link: { to: '/#contact', label: 'Collaborate with us', state: { topic: 'collab' } },
  },
]

// What we build (home page, BuildSection.tsx): the one sentence under the title. Every layer of a
// product (the saucer beside the capabilities: interface, backend, infrastructure) is ours to build.
export const buildLead = 'Every layer of your product, engineered to work together.'

// The three layers of an app (the saucer's plates in BuildSection.tsx, top to bottom): each one a
// short line on what it is. The capabilities below are grouped under them.
export const appLayers = [
  { name: 'Interface', role: 'What people see' },
  { name: 'Backend', role: 'What makes it work' },
  { name: 'Infrastructure', role: 'What keeps it running' },
] as const

// The five core engineering capabilities (home page's "What we build" and the Studio page's): the
// foundations every product stands on. Products may vary; this doesn't. Each one says both sides:
// "benefit", how it helps the customer (the headline), and "text", what we build. "layer": the
// plate it belongs to (appLayers above).
export const capabilities: { title: string; benefit: string; text: string; icon: IconName; layer: 0 | 1 | 2 }[] = [
  { title: 'Web', benefit: 'Bring your ideas to the web.', text: 'Web apps, SaaS, online stores & dashboards', icon: 'globe', layer: 0 },
  { title: 'Mobile', benefit: 'Put your product in people’s hands.', text: 'iOS & Android apps, built once for both', icon: 'smartphone', layer: 0 },
  { title: 'Backend', benefit: 'Make your product work reliably.', text: 'APIs, data & the logic behind every feature', icon: 'server', layer: 1 },
  { title: 'AI integration', benefit: 'Make your product smarter, not just newer.', text: 'AI-powered features, automation & intelligent systems', icon: 'ai', layer: 1 },
  { title: 'Cloud', benefit: 'Stay online. Be ready to grow.', text: 'Hosting, deployment, performance & scalability', icon: 'cloud', layer: 2 },
]

export const capabilitiesPrinciple = { title: 'Focused in engineering.', accent: 'Flexible in what we build.' }

// "How we think" (Studio page, the Explore pillar in detail): three lenses, each a short line and the
// questions it asks, then the note "For your idea:" (the same thinking for clients).
// "word": When, What or How, the lens's big heading; "line": its one question, under it; then
// "questions", its points; "motto": its part of "The right time. The right idea. Built right.", at
// the foot of its card. "title": the lens's name, small above the word.
export const thinking: {
  lenses: { title: string; word: string; line: string; icon: IconName; questions: string[]; motto: string }[]
  clients: string
} = {
  lenses: [
    {
      title: 'Opportunity',
      word: 'When',
      line: 'Is the time right?',
      icon: 'trend',
      questions: ['Is there real demand?', 'Why now?', 'Can it pay off?', 'How will we reach people?'],
      motto: 'The right time.',
    },
    {
      title: 'Product thinking',
      word: 'What',
      line: 'What is worth building?',
      icon: 'target',
      questions: ['Why build it?', 'Who will use it?', 'What makes it worth using or paying for?', 'Which features matter most?'],
      motto: 'The right idea.',
    },
    {
      title: 'Engineering',
      word: 'How',
      line: 'How do we build it?',
      icon: 'code',
      questions: ['What’s the right architecture?', 'Which technologies fit?', 'What needs to scale?', 'How will we keep it secure and running well?'],
      motto: 'Built right.',
    },
  ],
  // For clients and founders: the same thinking, applied to their idea, before anything is built.
  clients:
    'Together, we define who it’s for, choose what belongs in the first version, and plan the launch.',
}

// The Studio page's code line, under What we build (StudioPage.tsx): axihex.build('…') types each
// of these in turn. What we build, said as the value it brings: our own products first, the
// visitor's idea last. Keep each short (it fits one line on a phone).
export const buildPhrases = [
  'products of our own',
  'apps people return to',
  'tools that just work',
  'AI that saves hours',
  'your idea, done right',
]

// "With our name, or with its own." (Studio page): where Axihex products live.
export const channels: { title: string; text: string; icon: IconName }[] = [
  { title: 'axihex.com', text: 'Small online tools and experiments you can use right away.', icon: 'globe' },
  { title: 'Product websites', text: 'Apps, services, and experiences with their own identity.', icon: 'external' },
  { title: 'App Store & Google Play', text: 'Mobile apps and games.', icon: 'smartphone' },
  { title: 'GitHub', text: 'Open-source code and resources.', icon: 'github' },
]

// Why people write: the Contact section's choices. Each adds a short tag to the message, so the
// email says what it's about. "role" is for recruiters: Axihex being independent doesn't mean the
// founder isn't open to employment.
// App topics come first: Axihex builds, owns and maintains its own apps, so people using them are
// the first ones this form is for. Then the project and collaboration topics. Kept to a few short
// labels, so the choices fit on one line. No topic chosen means a general message.
export type Topic = 'app' | 'feedback' | 'project' | 'collab' | 'role'
export const topics: { id: Topic; label: string; tag: string; placeholder: string }[] = [
  { id: 'app', label: 'App support', tag: 'App support', placeholder: 'Which app, what happened (or what needs fixing), and on which device?' },
  { id: 'feedback', label: 'Feedback', tag: 'Feedback', placeholder: 'An idea, a suggestion, or something you liked or didn’t in one of our apps.' },
  { id: 'project', label: 'New project', tag: 'Project inquiry', placeholder: 'What would you like to build? A few lines on the idea, the users, and the timeline help.' },
  { id: 'collab', label: 'Collaboration', tag: 'Collaboration', placeholder: 'Tell me about the partnership or idea you have in mind.' },
  { id: 'role', label: 'A role', tag: 'Engineering opportunity', placeholder: 'Tell me about the role and the team.' },
]
