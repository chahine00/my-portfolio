// Your blog posts. The newest ones appear in the "Blog" section
// of the home page, and all of them on the Blog page (/blog).
// Each post also gets its own page at /blog/<slug>.
//
// To add a post:
// 1. Put its photos in a new folder, e.g. public/updates/my-new-post/1.jpg, 2.jpg …
// 2. Add a new object to the list below. Newest posts are shown first automatically.
// 3. Run  sh scripts/make-thumbs.sh  to make the small copies used on the cards (faster scrolling).

// The blog's categories, in the order their filter buttons appear. Every post has exactly one.
// To add a category, add it here and use it on a post.
export const categories = ['Tech Notes', 'Ideas', 'Milestones', 'Community'] as const
export type Category = (typeof categories)[number]

export interface Update {
  slug: string // the post's address: 'my-new-post' → /blog/my-new-post (lowercase, dashes, no spaces)
  // Tech Notes: practical lessons from real work (how-tos, bugs, architecture)
  // Ideas: how I think about building software (opinions, deep dives)
  // Milestones: things I built, launched or achieved (projects, hackathons, career steps)
  // Community: events and people I learned from (conferences, meetups, talks)
  category: Category
  title: string
  date: string // written as 'YYYY-MM-DD', e.g. '2026-10-26'
  seoTitle?: string // for Google, when the title is over 60 characters
  summary: string // one or two sentences, shown on the cards
  seoDescription?: string // for Google, when the summary is over 155 characters (a full sentence, never cut)
  content: string // the full post. Leave an empty line between paragraphs.
  minutes?: number // leave it out: the reading time, kept by the build where the text is left out (updates.lite.ts)
  images: string[] // photos from /public, in order. The first one is the main photo. Can be empty: []
  tags?: string[]
}

// The backticks ` ` let the text span several lines, so you can paste a whole post.
// These posts come from my LinkedIn (linkedin.com/in/chahine21).
export const updates: Update[] = [
  {
    slug: 'devfest-2026-startup-lessons',
    seoDescription: 'What I took from the “Tech Startups in Lebanon” panel at DevFest Lebanon 2026, as I prepare to officially start Axihex in December.',
    category: 'Community',
    title: 'DevFest Lebanon 2026: startup lessons before starting Axihex',
    date: '2026-11-30',
    summary:
      'What I took from the “Tech Startups in Lebanon” panel at DevFest Lebanon 2026, right before officially starting a new chapter with Axihex in December.',
    content: `This December, I'll officially start a new chapter in my entrepreneurial journey with Axihex.

Axihex is an independent software studio built around a vision: exploring technological opportunities, building meaningful digital products, and turning ideas into real-world solutions.

With this journey about to begin, attending DevFest Lebanon 2026 couldn't have come at a better time.

One session that particularly resonated with me was the panel discussion “Tech Startups in Lebanon: Investments and Entrepreneurship.” Throughout the discussion, I found myself taking notes, reflecting on my own plans, and reconsidering how I should approach building Axihex.

Some of the insights that stuck with me
- Fall in love with the problem, not the solution.
- Replace assumptions with real conversations.
- Validate ideas with potential users before building and launching.
- Test quickly, embrace feedback, adapt, and iterate.
- Study the risks and understand your resources.
- Think regionally and internationally, beyond the local market.
- Leverage Lebanon's exceptional talent despite its challenges.
- Focus on problem-solving, business understanding, and engineering fundamentals rather than just writing code.

A special thank you to Rudy Shoushany for moderating the discussion, and to Ramzi Farah, Maha Zouwayhed, and Mohamad Abbas for sharing their valuable experiences and perspectives.

And thank you to GDG Lebanon for creating a space where technology, innovation, and entrepreneurship come together.

A new chapter begins. Axihex: we build what's next. 🚀`,
    images: [
      '/updates/devfest-2026-startup-lessons/1.jpg',
      '/updates/devfest-2026-startup-lessons/2.jpg',
    ],
    tags: ['Event', 'Axihex', 'Startups'],
  },
  {
    slug: 'devfest-2026-ai-mindset',
    category: 'Community',
    title: 'DevFest 2026: the truth behind AI and the new mindset',
    date: '2026-11-28',
    summary:
      'DevFest felt different this year: it told the truth behind AI, and showed clearly what a modern mindset in the AI era should be.',
    content: `DevFest this year is so different.

The important thing I noticed is that it told the truth behind AI, by showing clearly what the modern mindset in the AI era should be.

When you trust an idea, you feel very happy to hear your own perspective from AI leaders. The knowledge becomes a principle, and you know that you are on the right path.

Thank you Dr. Ammar Mohanna, Tarek Ayna, Alexi Akl, and Hekmat Kassir for making this happen.`,
    images: [
      '/updates/devfest-2026-ai-mindset/1.jpg',
      '/updates/devfest-2026-ai-mindset/2.jpg',
      '/updates/devfest-2026-ai-mindset/3.jpg',
    ],
    tags: ['Event', 'AI', 'Community'],
  },
  {
    slug: 'domain-naming-the-result',
    seoDescription: 'I followed my own research on domain naming and chose a distinct name. Within days of launch, Axihex was at the top of Google for its brand name.',
    category: 'Ideas',
    title: 'Domain naming, the result: at the top of Google',
    date: '2026-11-26',
    summary:
      'A few weeks after my research on domain naming, I followed my own findings. Within days of launch, axihex.com was at the top of Google for its brand name.',
    content: `A few weeks ago, I shared a post here about my research on choosing a domain name without getting lost in a sea of competitors. 🌊

I trusted my research, followed my findings, and made my strategy: choose a URL that works with SEO, and build a branded website around it.

The result? Within just a few days of launch, my website is already at the top of Google search results for its brand name, with zero competition. 🎯

Imagine if I had named it StudioSoftwareAI.com.

Do your research, but above all, trust your own strategy, and have the confidence to execute it for the first time.`,
    images: [
      '/updates/domain-naming-the-result/1.jpg',
    ],
    tags: ['Branding', 'SEO', 'Building in Public'],
  },
  {
    slug: 'introducing-axihex',
    seoDescription: "How a simple question about building an identity that grows led to Axihex: real work, experience and an engineering mindset, brought together as a studio.",
    category: 'Milestones',
    title: 'Think bigger, because AI is faster: introducing Axihex',
    date: '2026-11-22',
    summary:
      'How a simple question about building an identity that grows led to Axihex: my work, experience and engineering mindset, brought together as the start of a software studio.',
    content: `It started with a simple question: how can I build an identity that represents my work today and grows into something bigger tomorrow?

That question led me to create Axihex, inspired by a mindset I've developed throughout my journey.

Today, Axihex brings my work, experience, and engineering mindset together. It's the beginning of a bigger vision: growing into a software studio and sharing online tools and projects from my work with the public.

As AI accelerates development, I believe the real value lies in thinking bigger, adapting faster, and delivering meaningful things faster.

My studies in business and computer science, combined with my hands-on experience in the industry and freelancing, have shaped how I approach technology, business thinking, and creativity.

This is just the beginning.`,
    images: ['/updates/introducing-axihex/1.png'],
    tags: ['Axihex', 'Software Engineering', 'Building in Public'],
  },
  {
    slug: 'domain-naming-in-the-ai-era',
    seoDescription: "Hunting for a product domain showed me that keyword-stuffed .coms no longer work. Brand authority now comes from distinct names and clean engineering.",
    category: 'Ideas',
    title: 'Domain naming in the AI era: why the old playbook is broken',
    date: '2026-10-29',
    summary:
      'Hunting for a domain for a new product taught me that keyword-stuffed .coms no longer work. Brand authority now comes from distinct names, clean engineering, and AI discovery.',
    content: `I've spent the last few days hunting for a domain name for a new product I'm building.

If you've launched a project recently, you know the pain: every clean .com is either squatted for thousands of dollars, taken, or crowded with lookalike competitors.

My first instinct was to do what most of us do: add a hyphen, slap on a suffix (-hub, -app, -platform), or stuff exact-match keywords together.

But as I dug deeper into modern branding, trademark risks, and how software is discovered today, I realized that playbook is completely broken. Here is what I learned from going down this rabbit hole, and why the rules of domain naming have fundamentally changed.

The trap of exact-match keywords
- The commodity trap: generic names (like DataPlatform or AIIndex) make your product sound like an incremental feature rather than a defensible brand.
- The lookalike sea: when ten competitors use variations of the same three keywords, you become invisible and easily forgotten by users.
- The legal minefield: fighting for crowded keyword space increases trademark disputes and accidentally routes your hard-earned traffic to incumbents.

From SEO to AI discovery (LLMO)
For years, the goal was optimizing meta tags and backlinks for Googlebot. But modern discovery has shifted.
- Developers and buyers aren't just scanning search results anymore: they ask AI agents, LLMs, and RAG pipelines ("Find me an open-source framework for semantic vector caching").
- AI agents don't care about keyword .coms: LLMs evaluate your actual semantic authority, code quality, API cleanliness, and vector footprint, not whether your URL crams keywords in.
- The silicon audience: we aren't just optimizing for human eyes scanning a page; we are building for AI parsers reading code, documentation, and metadata.

Boundary naming and semantic TLDs
Instead of paying squatter prices for bad .com pairings, forward-thinking builders are pivoting to better strategies:
- Proprietary portmanteaus (boundary naming): instead of placing two words side by side (Syntax Axis), fuse them seamlessly at their phonetic boundaries (Syntaxis). This creates a fully ownable, trademarkable brand where you own the whole search and vector space.
- Semantic TLDs (.ai, .dev, .io): modern extensions act as built-in context tags. To both tech-savvy users and AI crawlers, extensions like .dev or .ai instantly signal a next-gen, API-first architecture.

The takeaway: in the AI era, brand authority isn't bought through keyword-stuffed URLs. It's built through clean engineering, RAG-friendly documentation, and a distinct name that sticks in both human memory and AI vectors.

If you're building or launching something right now, how are you handling the domain naming nightmare?`,
    images: [],
    tags: ['Branding', 'AI Discovery', 'Startups'],
  },
  {
    slug: 'first-ios-app-submission',
    category: 'Tech Notes',
    title: 'Submitting my first iOS app to the App Store',
    date: '2026-10-13',
    summary:
      'Cross-platform code gets you far, but iOS handles permissions and signing very differently from Android. Lessons from my first App Store submission.',
    content: `This submission literally forced me to buy a MacBook just to push my app to the App Store!

While cross-platform development allows code reuse, iOS requires different approaches to permissions, signing, and configuration compared to Android.

Submitting my first iOS app was a great learning experience:

- Permissions: Android uses plain declarations (AndroidManifest.xml), whereas iOS mandates clear, user-facing text justifications in Info.plist (like explicitly explaining why camera or photo library access is needed), which definitely surprised me the first time!

- Signing & Build: Android relies on local keystores, while iOS requires online identity management through Apple Developer accounts, provisioning profiles, and App Store Connect, where we can create the build package.

I have always preferred Android. At least it doesn't force me to buy a MacBook just to submit an app to the App Store! Hahah`,
    images: [
      '/updates/first-ios-app-submission/1.jpg',
    ],
    tags: ['Mobile', 'iOS', 'React Native'],
  },
  {
    slug: 'cinetwork-byblos-film-festival',
    category: 'Milestones',
    title: 'Cinetwork gets a sneak peek at the Byblos International Film Festival',
    seoTitle: 'Cinetwork at the Byblos International Film Festival',
    date: '2026-09-01',
    summary:
      'Cinetwork, the app I built for the film and cinema community, was presented at the Byblos International Film Festival ahead of its official launch.',
    content: `I'm beyond happy to share that Cinetwork, the app I built for the film and cinema community, got an exclusive sneak peek last weekend at the Byblos International Film Festival, ahead of its official launch! 🎬

A huge thank you to the festival organizers for this invitation and for trusting our project enough to give it this stage, in such a beautiful city.

As developers, this is exactly how our work should live: solving real problems, helping real people, and becoming real projects, not just ideas that stay on a screen.

More to come soon. 🍿✨`,
    images: [
      '/updates/cinetwork-byblos-film-festival/1.jpg',
    ],
    tags: ['Project', 'Launch', 'Mobile'],
  },
  {
    slug: 'flamex-intelligence-hackathon',
    seoDescription: "At the AI Product Development Hackathon, our team built FlameX Intelligence, an AI-powered fire detection and emergency response platform.",
    category: 'Milestones',
    title: 'FlameX Intelligence at the AOU AI Product Hackathon',
    date: '2026-08-03',
    summary:
      'At the Entrepreneurship & AI Product Development Hackathon, our team built FlameX Intelligence, an AI-powered fire detection and emergency response platform.',
    content: `Glad to present our work from the Entrepreneurship & AI Product Development Hackathon at Arab Open University - Lebanon, organized by Techlarious.

Through hands-on workshops covering design thinking, user journey mapping, rapid prototyping, and specification engineering, our team built FlameX Intelligence: an AI-powered smart fire detection and emergency response platform designed to help prevent disasters before they happen.

Built during the hackathon with no-code platforms, it combines AI-powered fire risk analysis, live camera monitoring, smoke, heat, gas, and electricity sensors, real-time emergency alerts, an analytics dashboard, and a mobile app, for faster detection and rapid emergency response.

Grateful for the experience and the collaboration with my teammates!`,
    images: [
      '/updates/flamex-intelligence-hackathon/1.jpg',
      '/updates/flamex-intelligence-hackathon/2.jpg',
      '/updates/flamex-intelligence-hackathon/3.jpg',
      '/updates/flamex-intelligence-hackathon/4.jpg',
    ],
    tags: ['Hackathon', 'AI', 'Product'],
  },
  {
    slug: 'react-native-to-web-on-aws',
    seoDescription: "Turning a client's React Native mobile app into a deployed, HTTPS-secured web platform on AWS meant rethinking how it runs, builds and ships.",
    category: 'Tech Notes',
    title: 'From a React Native app to a production web platform on AWS',
    date: '2026-06-12',
    summary:
      'A client wanted their mobile app on the web too. Turning a React Native app into a deployed, HTTPS-secured web platform on AWS meant rethinking how it runs, builds, and ships.',
    content: `A few months ago, I built a React Native app with a focus on delivering a solid mobile experience. At that time, it felt like a complete product.

Later, the direction changed: the client specifically wanted the app to be available on the web as well.

That request turned into a full technical challenge: taking a mobile-first React Native app and transforming it into a production-ready web application. It wasn't just a "conversion". It meant rethinking how the app runs, builds, and deploys in a web environment.

Bringing React Native to the web
- AWS EC2 (Ubuntu server) for hosting
- Nginx reverse proxy for routing and SPA handling
- GoDaddy domain + DNS configuration
- HTTPS using Let's Encrypt (Certbot)
- S3 + CloudFront for static assets

🔥 Challenges I faced
This part was the most time-consuming and rewarding:
- EC2 setup and SSH configuration
- Nginx SPA routing issues
- HTTP vs HTTPS mixed content errors
- SSL setup and renewal troubleshooting
- AWS security group configuration (ports 80/443/5000)
- API routing between frontend, backend, and CloudFront
- CORS issues across services
- Deployment syncing using rsync and dist management

Each issue required a different layer of the system to be adjusted, not just a quick fix.

💡 Key takeaway
Being a developer is not just about writing code. It's about being able to take a working application and make it production-ready: stable, secure, deployed, and usable in a real-world environment. That includes architecture, deployment, networking, and understanding how all parts of the system connect.

Final result: a fully deployed, HTTPS-secured web application with a custom domain, backend integration, and cloud asset delivery, now live for the client on the web as well.

Stack: React Native (converted to web) for the frontend, Flask (Python) for the backend, and MySQL as the database.`,
    images: [
      '/updates/react-native-to-web-on-aws/1.jpg',
    ],
    tags: ['AWS', 'DevOps', 'React Native', 'Flask'],
  },
  {
    slug: 'red-alert-2-engineering',
    category: 'Ideas',
    title: 'How Command & Conquer: Red Alert 2 tricked computers',
    date: '2026-04-22',
    summary:
      "Red Alert 2 didn't rely on powerful hardware, it relied on smart engineering: object-oriented design and deterministic lockstep networking.",
    content: `Red Alert 2 didn't rely on powerful hardware, it relied on smart engineering. The game made computers feel like they were running something complex, while actually using highly efficient design techniques.

⚙️ Object-Oriented Programming (OOP)
The game was built in C++ using OOP. Instead of coding everything from scratch, developers organized the game into reusable classes:
- Unit → soldiers, tanks
- Building → factories, power plants
- Weapon → guns, missiles

Each class has attributes (health, speed, damage) and functions (move, attack, defend).

OOP also enables inheritance, which reduces duplication: a base class Vehicle, a child class Tank, and an extended class HeavyTank. A HeavyTank inherits everything from Tank, with added enhancements like increased health.

Why this matters: less repeated code, lower memory usage, and easier updates. Instead of storing everything separately, the game reuses structures, saving both RAM and processing power.

🧠 Deterministic simulation (lockstep networking)
One of the smartest tricks behind Red Alert 2. Instead of constantly sending full game data over the network, the game only sends player inputs.

Every computer runs the exact same simulation. Players send simple commands like "Move tank to X" or "Attack enemy". Because the system is deterministic, the same inputs always produce the same results.

Example: Player A clicks "Move tank forward" → the command is sent to Player B → both computers simulate the action locally. Both players see the same outcome, without heavy data transfer.

Why this is powerful: extremely low network usage, it works even on slow connections, and it avoids the CPU cost of syncing full game states.

Great performance isn't always about stronger hardware. It's about smarter design.`,
    images: [
      '/updates/red-alert-2-engineering/1.jpg',
    ],
    tags: ['Software Design', 'Networking', 'C++'],
  },
  {
    slug: 'think-before-you-code',
    category: 'Ideas',
    title: 'Think → Discuss → Model → Then code',
    date: '2026-04-07',
    summary:
      "Projects rarely fail because of bad code. They fail because of unclear thinking: the wrong persona, an undefined problem, and misunderstood use cases.",
    content: `From my past working experience, I've seen projects fail or completely lose their identity not because of bad code, but because of unclear thinking.

The biggest issues:
- Not choosing the right persona
- Not clearly defining the problem
- Not understanding the real use cases

When these are missing, everything that follows becomes unstable. The product becomes confusing. Marketing doesn't know who to target. Sales struggles to convert. The system grows without direction.

As software engineers, our responsibility is not just to write code or design architecture. It's to fully understand the problem, the users, the business rules, and the complete solution.

In my Software Engineering Specialization bootcamp at Techlarious, we are learning that before writing a single line of code, we must:
- Understand the problem deeply and identify who we are building for (personas)
- Define what they actually need (use cases)
- Structure the system through domain modeling (subdomains, entities, relationships)

It's not just about building features, it's about building the right system for the right people.

✨ Clarity at the beginning saves everything later.`,
    images: [],
    tags: ['System Design', 'Product Thinking', 'Learning'],
  },
  {
    slug: 'closing-the-boxmind-chapter',
    category: 'Milestones',
    title: 'Closing my chapter at boxMind.ai',
    date: '2026-03-30',
    summary:
      "After three years as the first employee at boxMind.ai, where I built the backend from the ground up, I'm looking ahead to what's next.",
    content: `After three years as the first employee at boxMind.ai, I'm closing this chapter and looking ahead to what's next.

I joined the company in its early days and worked closely with the AI team. As the primary backend engineer, I built the backend from the ground up, including the initial database design, the first API, and the project structure and model patterns that helped shape the product's foundation.

I'm proud of what I built, the challenges I took on, and the growth that came with the journey.

Due to the current situation in the region, the company underwent changes that affected my role, along with those of other team members.

I'm grateful for the experience and fully focused on new opportunities where I can continue building meaningful systems and contributing at a high level.`,
    images: [],
    tags: ['Career', 'Backend'],
  },
  {
    slug: 'postman-isnt-a-browser',
    category: 'Tech Notes',
    title: "Postman isn't a browser",
    date: '2025-12-12',
    summary:
      'Your API works perfectly in Postman, then breaks the moment the frontend calls it. Here is why, and why you should always test with a real frontend.',
    content: `Backend devs, be honest… this has happened to you at least once:

You spend hours building an API. Everything's clean, well-structured, documented. You fire up Postman, run through all the endpoints, and it works perfectly.

Then you hand it to the frontend team and… nothing works. Complete disaster.

So you go back and triple-check everything: headers, request body, auth tokens, endpoints. Everything SHOULD work. But it doesn't.

Here's what most people don't realize: Postman isn't a browser. What runs flawlessly in Postman can completely break in production because:
- Browsers actually enforce CORS (Postman just ignores it)
- Security policies block certain headers that Postman happily sends
- The JSON structure from a real frontend might not match your test exactly
- Middleware acts differently when hit by actual client requests
- Cookies, sessions, caching… browsers have their own rules

The takeaway: testing only in Postman means you're missing half the picture. Always validate your API with a real frontend environment before calling it done.

Your frontend devs will actually like you for it.`,
    images: [
      '/updates/postman-isnt-a-browser/1.jpg',
    ],
    tags: ['Backend', 'APIs', 'Debugging'],
  },
  {
    slug: 'layered-security-middleware',
    category: 'Tech Notes',
    title: 'Building layered security with middleware',
    date: '2025-11-05',
    summary:
      'Two projects, two access-control challenges: fixed roles in one, dynamic custom roles in the other. Both solved with purpose-built middleware guards.',
    content: `I once faced two very different access control challenges.

One system was structured: fixed roles, clear boundaries.
Another was dynamic: custom roles with flexible, predefined permissions.

Two projects, two approaches, both solved with purpose-built middleware.

I put together a short presentation on how each guard was designed and why.`,
    images: [
      '/updates/layered-security-middleware/1.png',
      '/updates/layered-security-middleware/2.png',
      '/updates/layered-security-middleware/3.png',
      '/updates/layered-security-middleware/4.png',
      '/updates/layered-security-middleware/5.png',
    ],
    tags: ['Security', 'Backend', 'Architecture'],
  },
  {
    slug: 'devfest-2025-with-techlarious',
    category: 'Community',
    title: 'DevFest 2025 with Techlarious and GDG Coast Lebanon',
    date: '2025-10-29',
    summary:
      'Proud to be part of Techlarious at DevFest 2025, organized by Google Developer Groups Coast Lebanon at the Lebanese American University.',
    content: `Proud to be part of Techlarious at DevFest with Google Developer Groups - GDG Coast Lebanon, hosted at the Lebanese American University.

It's always a pleasure to see familiar faces (friends, past colleagues, and inspiring people who have had an impact on my career) all gathered in one place, on a day full of tech talks, learning, and meaningful discussions.

Grateful for the connections and the opportunity to contribute to the community, and thanks to Nisrine Bou Ghannam for an inspiring collaboration!`,
    images: [
      '/updates/devfest-2025-with-techlarious/2.jpg',
      '/updates/devfest-2025-with-techlarious/3.jpg',
      '/updates/devfest-2025-with-techlarious/4.jpg',
    ],
    tags: ['Event', 'Community'],
  },
  {
    slug: 'next-gen-ai-summit-naples',
    category: 'Community',
    title: 'Stumbling upon the Next Gen AI Summit in Naples',
    date: '2025-10-20',
    summary:
      'During a visit to Naples, I found the Next Gen AI Summit: futuristic domes across Piazza San Carlo where students explored hands-on AI in education.',
    content: `During my recent visit to Naples, Italy, I stumbled upon the Next Gen AI Summit (Oct 2025), an international event reimagining how artificial intelligence transforms education.

Across Piazza San Carlo, small futuristic domes served as AI labs, where students explored hands-on use cases:
🎨 AI in Imagination: turning ideas into visuals and sounds through generative models
⚙️ AI in Motion: translating movement into art and data for STEM learning
📚 AI in Class: interactive lessons where teachers used AI to personalize learning
🎮 AI in Action: robotics and gamified learning powered by intelligent feedback loops

Each installation showcased how generative AI can inspire creativity, inclusivity, and critical thinking in schools, not as a distant concept, but as a lived experience.

At boxMind.ai, we share the same vision. The boxMind Academy platform teaches students how to use and create with generative AI. Through hands-on projects, they learn how AI can generate art, music, stories, and designs, gaining both creative and technical skills.

Seeing the Naples summit firsthand reminded me that education's future is already here, and it's beautifully interactive, imaginative, and human-centered.`,
    images: [
      '/updates/next-gen-ai-summit-naples/1.jpg',
      '/updates/next-gen-ai-summit-naples/2.jpg',
      '/updates/next-gen-ai-summit-naples/3.jpg',
    ],
    tags: ['AI', 'Education', 'Event'],
  },
  {
    slug: 'the-healthy-commit',
    category: 'Community',
    title: 'The Healthy Commit at AOU with Techlarious',
    date: '2025-07-20',
    summary:
      'A day on the SDLC, CI/CD, web security, AI, and the path from junior to senior, with an inspiring panel of experts at Arab Open University.',
    content: `It was a great event today at AOU with Techlarious academy.

We discussed a lot of concepts related to the Software Development Life Cycle (SDLC), the importance of automated CI/CD, web vulnerabilities and security, the role of AI, and the roadmap from junior to mid-level, senior, and team leadership.

We heard many inspiring stories and experiences from the experts: Sam Shouman, MongoDB Champion Elie Hannouch, Mhamad El-Itawi, Mustafa Almheimid, and the amazing Nisrine Bou Ghannam, who always brings us together.

As always, if you want to be among the best, you must learn from the best.

Special thanks to our university, the AOU Tech Fusion Club, Dr. Eng. Ahmad B. Mikati, and to the academy that shaped my career, Techlarious, for organizing this great event.`,
    images: [
      '/updates/the-healthy-commit/1.jpg',
      '/updates/the-healthy-commit/2.jpg',
      '/updates/the-healthy-commit/3.jpg',
      '/updates/the-healthy-commit/4.jpg',
      '/updates/the-healthy-commit/5.jpg',
      '/updates/the-healthy-commit/6.jpg',
      '/updates/the-healthy-commit/7.jpg',
      '/updates/the-healthy-commit/8.jpg',
    ],
    tags: ['Event', 'Community', 'Learning'],
  },
]

// Everything below is worked out from the list above — you don't need to edit it.

// Newest first. [...updates] makes a copy, because .sort() changes the array it's called on.
// Comparing 'YYYY-MM-DD' strings works because they sort in date order.
export const sortedUpdates = [...updates].sort((a, b) => b.date.localeCompare(a.date))

// A post counts as "new" for 30 days. Used for the "New" badge and the dot in the navbar.
const NEW_FOR_DAYS = 30

export function isRecent(date: string) {
  const ageInDays = (Date.now() - new Date(`${date}T00:00:00`).getTime()) / (1000 * 60 * 60 * 24)
  return ageInDays <= NEW_FOR_DAYS
}

// Keeps the posts in the chosen category ('All' = every category) whose title, summary, tags
// or text contain the search words. Each word must match somewhere; upper/lower case doesn't matter.
export function filterUpdates(posts: Update[], query: string, category: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return posts.filter((post) => {
    if (category !== 'All' && post.category !== category) return false
    const text = [post.title, post.summary, post.content, ...(post.tags ?? [])].join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
  })
}

// One post to read next: the one sharing the most tags, then the same category, then the newest.
// "skip": the posts already linked under it (older and newer).
export function relatedPost(post: Update, skip: (Update | undefined)[]) {
  const score = (other: Update) =>
    2 * (other.tags ?? []).filter((tag) => post.tags?.includes(tag)).length + (other.category === post.category ? 1 : 0)
  const others = sortedUpdates.filter((other) => other.slug !== post.slug && !skip.includes(other))
  const best = [...others].sort((a, b) => score(b) - score(a))[0] // a stable sort: equal scores stay newest first
  return best && score(best) > 0 ? best : undefined
}

export const hasRecentUpdate = sortedUpdates.length > 0 && isRecent(sortedUpdates[0].date)

// Turns '2026-10-26' into something readable like 'October 26, 2026'.
// How long a post takes to read: about 200 words a minute, rounded up, at least 1.
export function readingTime(text: string) {
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 200))
}

// A post's reading time: from its text, or the one kept for it where the text is left out.
export function readingMinutes(post: Update) {
  return post.minutes ?? readingTime(post.content)
}

// One formatter, made once: building it is the slow part (toLocaleDateString made a new one for
// every date shown, which added up while the home page opened on phones).
const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

export function formatDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00`))
}
