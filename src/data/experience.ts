// Your work history, newest first. Shown on the /background page.
// Keep it short: max 4 points per role, each one line. The details live on the project pages.

import type { IconName } from '../components/iconNames.ts'

export interface Role {
  title: string
  period: string
  points: string[]
}

export interface Job {
  company: string
  url?: string // company page, linked from the name
  to?: string // a page of this site instead, e.g. '/studio'
  logo?: string // the company's logo in /public, e.g. '/logos/boxmind.png'; its initials are shown without one
  mark?: boolean // Axihex itself: its hexagon instead of a logo
  icon?: IconName // for work that isn't a company: an icon instead of initials
  roles: Role[] // several roles at one company show your growth there
  tech?: string[]
}

// Three kinds of work, kept apart so each is credited rightly (the brand's rule): the studio, the
// founder's own client work (Cinetwork came before Axihex and isn't its product), and employment.
export const experience: Job[] = [
  {
    company: 'Axihex',
    to: '/studio',
    mark: true,
    roles: [
      {
        title: 'Founder & Software Engineer',
        period: '2026 – present',
        points: [
          'Founded an independent software studio: its own products first, and software for clients',
          'Working on its first products: what’s worth building, for whom, and how',
          'Sharing what I learn along the way on the blog',
        ],
      },
    ],
  },
  {
    company: 'Independent client work',
    icon: 'briefcase',
    roles: [
      {
        title: 'Software Engineer (Backend, Web & Mobile)',
        period: '2025 – present',
        points: [
          'Take client products from the first plan to launch: database, API, mobile, web and cloud',
          'Cinetwork: one codebase, live on Google Play, the App Store and the web',
          'In-app subscriptions, ads, store releases and maintenance',
        ],
      },
    ],
    tech: ['React Native', 'Flask', 'MySQL', 'AWS', 'Nginx', 'AdMob'],
  },
  {
    company: 'boxMind AI',
    url: 'https://www.linkedin.com/company/boxmindai/',
    roles: [
      {
        title: 'Backend Developer',
        period: 'Jul 2023 – Mar 2026',
        points: [
          'First hire and primary backend engineer: designed, built and maintained the backend architecture',
          'Led backend planning and task definition, in line with what each product needed',
          'Secured APIs (JWT, RBAC) and tuned databases for education, banking and healthcare products',
          'Took LLM and RAG features to production with the AI team, deployed and monitored on AWS',
        ],
      },
    ],
    tech: ['Python', 'FastAPI', 'Flask', 'MySQL', 'Milvus', 'LLMs & RAG', 'Docker', 'AWS'],
  },
  {
    company: 'Mobile Arts',
    url: 'https://www.linkedin.com/company/mobile-arts/',
    roles: [
      {
        title: 'Junior Full-Stack Developer',
        period: 'Nov 2022 – Apr 2023',
        points: [
          'Moved legacy systems to .NET Core and built new features with Angular',
          'Built AWS Lambda services and made database queries faster',
        ],
      },
      {
        title: 'Mobile Developer & Intern',
        period: 'Jul 2022 – Nov 2022',
        points: ['Built React Native and Xamarin apps, from UI to testing, and published them on Google Play'],
      },
    ],
    tech: ['C#', 'ASP.NET Core', 'Node.js', 'Angular', 'React Native', 'AWS Lambda'],
  },
]
