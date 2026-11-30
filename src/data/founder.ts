// The founder's page (/background): the mindset and the core stack (Mindset.tsx, Skills.tsx).
// Also read by the build (scripts/prerender.ts), which writes this text into the page's HTML for
// search engines, so both always say the same thing.

export const mindset = {
  eyebrow: 'The Mindset',
  title: 'Think bigger.',
  titleAccent: 'Adapt faster.', // in the accent gradient
  lead: 'AI makes writing code easier. What makes the difference now is judgment: seeing what’s worth building, knowing how the pieces fit together, and adapting as things change. Axihex grew out of this way of thinking.',
  // How you work, in three short points. Keep each one to a title and one line. They echo the
  // studio's own lenses (engineering, opportunity and product thinking, src/data/identity.ts).
  principles: [
    {
      title: 'Backend at my core',
      text: 'APIs, databases, security and architecture: the part of a product people never see, and rely on most.',
    },
    {
      title: 'Adaptable by nature',
      text: 'Web, mobile, AI or cloud: I choose what the product needs, instead of tying myself to one tool.',
    },
    {
      title: 'Beyond the code',
      text: 'With degrees in computer science and business, I ask why, for whom and what it’s worth, before how.',
    },
  ],
}

// A SHORT core stack, not everything you've ever used: about 4 groups, 20 or so skills, the most
// important first, all of them in the CV. The groups are the studio's capabilities (identity.ts).
export const coreStack = [
  {
    category: 'Backend',
    skills: ['Python', 'FastAPI', 'Flask', 'C# / ASP.NET Core', 'Node.js', 'REST APIs', 'JWT / OAuth2', 'WebSockets'],
  },
  {
    category: 'AI integration',
    skills: ['LLMs', 'RAG pipelines', 'Milvus', 'LangChain', 'Prompt engineering'],
  },
  {
    category: 'Web & mobile',
    skills: ['React Native', 'React', 'Angular'],
  },
  {
    category: 'Data & cloud',
    skills: ['MySQL', 'MongoDB', 'AWS', 'Docker', 'Linux', 'Nginx', 'CI/CD'],
  },
]

// What colleagues and clients say. The section only appears once there's at least one quote, so
// nothing shows until you add real ones (never invent them). Example:
// { quote: 'Ali turned our idea into a live app…', name: 'Jane Doe', role: 'Founder, Example Co.' }
export const testimonials: { quote: string; name: string; role: string }[] = []
