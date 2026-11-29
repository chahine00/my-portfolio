// Axihex's identity, as the website shows it today (this file is the source, not any older document):
// - the home page's Studio section: the five pillars (PillarHive.tsx) and the capabilities
// - the Studio page (/studio, StudioPage.tsx): the opening, the three offerings, "How we think about
//   our products" (three lenses), "What we build" (capabilities + where products live), the
//   philosophy and the closing invitation
// - the Contact form's topics
// The home page's Studio paragraph and title live in src/data/studio.ts.
// Plain data: the build also reads it (scripts/prerender.ts), so search engines see the same words.
//
// The identity in one line: Axihex spots opportunities and builds its own products around them
// first (opportunity → product thinking → engineering), and also takes on projects for clients and
// founders. Keep it honest: nothing presented as launched or bigger than it is.

import type { IconName } from '../components/iconNames.ts'

// The Studio page's opening (under "Right idea, right time. Built right."): the five pillars
// as one story (explore, build, showcase, share, grow). Our own products lead; clients follow.
// Writing rule for this page: plain words a visitor uses, no slogans ("transforming ideas",
// "cutting-edge", "solutions"), and nothing presented as launched before it is.
export const studioLead =
  'Axihex is an independent software studio. We spot opportunities, build products around them, and bring them to screens worldwide. We also partner with clients to turn their ideas into meaningful software solutions that help them achieve their goals.'

// The three things you'll find from Axihex (cards under the Studio page's opening). Our own products first.
export const offerings: { title: string; text: string; icon: IconName }[] = [
  { title: 'Our own products', text: 'Apps, online tools, games and services we build, launch and keep improving.', icon: 'box' },
  { title: 'Software for clients', text: 'Web, mobile, backend, AI and cloud, built with you from plan to launch.', icon: 'briefcase' },
  { title: 'What we learn, shared', text: 'Notes, experiments and lessons from every build, on the blog.', icon: 'book' },
]

// The Axihex philosophy, at the end of the Studio page: the three lenses in one line (opportunity:
// see them early; product thinking: think them through; engineering: build them to last).
export const philosophy =
  'Opportunities don’t wait for anyone. So we see them early, think them through, and build them to last.'

// The five pillars: the home page's honeycomb, in order around the hexagon (clockwise from the top),
// with "Your idea" closing the cycle. Each one's panel shows its statement, text, examples and link.
// "link": where that pillar lives on this site. Each pillar has its own place, so the five don't
// blur together: Explore → the Studio page (how we find opportunities), Build → what we build (the
// home page's capabilities, with our products just above once there are some), Showcase → the
// work, Share → the blog, Grow → the Contact form, set to collaboration. "state" goes with the link: { topic } picks
// the Contact form's topic for the visitor.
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
    statement: 'Discover ideas and new technological opportunities.',
    // Where Axihex sees an opportunity, it tries it: not limited to one kind of product.
    text: 'Where we see an opportunity, we move on it. Quick research and prototypes tell us if the demand is real and the timing is right, before we invest more.',
    examples: ['Watching trends & demand', 'Prototyping to test ideas', 'Experimenting with AI'],
    icon: 'compass',
    // The Studio page: the philosophy, and how we decide what to build.
    link: { to: '/studio', label: 'How we find opportunities' },
  },
  {
    word: 'Build',
    statement: 'Our own apps, tools, games and services, and software for clients.',
    text: 'The heart of Axihex: turning an opportunity into working software. Two directions side by side: products we own and run, and software we build for clients.',
    examples: ['Our own apps, tools & games', 'Client web & mobile apps', 'Backends, AI & cloud'],
    icon: 'layers',
    // What gets built: the home page's "What we build" (the layers of an app and the capabilities).
    // (The finished work is Showcase's link.)
    link: { to: '/#build', label: 'See what we build' },
  },
  {
    // Showcase shows the work (proof); Share gives the knowledge away. Different links make it clear.
    word: 'Showcase',
    statement: 'Proof through real, shipped work.',
    // About the work only: the founder's own experience lives on the Founder page (/background).
    text: 'Trust comes from real work: shipped projects, client products and engineering milestones, each credited honestly.',
    examples: ['Studio & client projects', 'Shipped products', 'Engineering milestones'],
    icon: 'spark',
    link: { to: '/#projects', label: 'See the work' },
  },
  {
    word: 'Share',
    statement: 'What we learn, given back: articles, tutorials, and free tools.',
    text: 'What we learn while building is worth passing on: articles, case studies and lessons from real projects, never anything confidential.',
    examples: ['Technical articles', 'Engineering case studies', 'Open-source & free tools'],
    icon: 'share',
    link: { to: '/blog', label: 'Read the blog, tutorials & tools' },
  },
  {
    word: 'Grow',
    statement: 'More products, partners and opportunities, earned through the work.',
    text: 'Growth through real work and relationships, not by looking bigger than we are: new clients, partners, collaborators, and a team when the work calls for it.',
    examples: ['Client & partner relationships', 'Collaborating with makers', 'Reinvesting in new ideas'],
    icon: 'trend',
    link: { to: '/#contact', label: 'Collaborate with us', state: { topic: 'collab' } },
  },
]

// The five core engineering capabilities (home page's Studio section and the Studio page's "What we
// build"): the focus. Products may vary; this doesn't.
export const capabilities: { title: string; text: string; icon: IconName }[] = [
  { title: 'Web', text: 'Web apps, dashboards & interactive platforms', icon: 'globe' },
  { title: 'Mobile', text: 'Cross-platform apps for iOS & Android', icon: 'smartphone' },
  { title: 'Backend', text: 'APIs, databases & system architecture', icon: 'server' },
  { title: 'AI integration', text: 'LLM features, RAG & intelligent tools', icon: 'bulb' },
  { title: 'Cloud', text: 'Deployment, hosting & reliability', icon: 'cloud' },
]

export const capabilitiesPrinciple = { title: 'Focused in engineering.', accent: 'Flexible in what we build.' }

// "How we think about our products" (Studio page): three lenses, each a short line and the questions
// it asks, then the principle and the note "For your idea:" (the same thinking for clients).
export const thinking: {
  lenses: { title: string; line: string; icon: IconName; questions: string[] }[]
  principle: string
  clients: string
} = {
  lenses: [
    {
      title: 'Opportunity',
      line: 'We watch for rising demand and move when the timing is right.',
      icon: 'trend',
      questions: ['Is there real demand?', 'Is the timing right?', 'Can it pay off?', 'How do we reach people?'],
    },
    {
      title: 'Product thinking',
      line: 'Who it’s for, what they need, and what it’s worth.',
      icon: 'target',
      questions: ['Why should we build it?', 'Who will use it?', 'Which features are necessary?', 'What value does it provide?'],
    },
    {
      title: 'Engineering',
      line: 'Reliable, secure software, built fast and built to last.',
      icon: 'code',
      questions: ['How should we build it?', 'Which technologies?', 'How should it scale?', 'How do we maintain it?'],
    },
  ],
  principle: 'Opportunity decides when. Product thinking decides what, why and for whom. Engineering decides how.',
  // For clients and founders: the same thinking, applied to their idea, before anything is built.
  clients:
    'Before we build anything, we think it through with you: who it’s for, which features matter most at first, and a clear path from the first version to launch.',
}

// "With our name, or with its own." (Studio page): where Axihex products live.
export const channels: { title: string; text: string; icon: IconName }[] = [
  { title: 'axihex.com', text: 'Small online tools and experiments you can use right away.', icon: 'globe' },
  { title: 'Their own websites', text: 'Bigger apps and services, with their own name.', icon: 'external' },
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
