// The text of each page, written into its HTML file when the site is built (seo-plugin.ts), inside
// <div id="root">. Without it, every page's HTML is an empty box until the JavaScript has run:
// Google gets there in the end (it runs the JavaScript, later and less reliably), but other search
// engines, AI crawlers and anything that reads the raw HTML see nothing.
//
// It's plain, meaningful HTML: the same headings, paragraphs and links as the real page, made from
// the same data files (src/data), so it always says the same thing. React replaces it with the real
// page as soon as the app starts (createRoot empties the box first). Until then visitors see a
// loading screen instead (see "loader" below); the text shows without JavaScript only, or if the
// app still hasn't started after a long wait.

import { profile } from '../src/data/profile.ts'
import { studio } from '../src/data/studio.ts'
import { capabilities, capabilitiesPrinciple, buildLead, channels, heroLine, manifesto, proof, shippedTo, workSteps, contactNext, offerings, philosophy, pillars, studioLead, thinking } from '../src/data/identity.ts'
import { coreStack, mindset, testimonials } from '../src/data/founder.ts'
import { projects, selectedProjects, type Project } from '../src/data/projects.ts'
import { publishedProducts, statusLabel, type Product } from '../src/data/products.ts'
import { formatDate, type Update } from '../src/data/updates.ts'
import { contacts, founderEmail } from '../src/data/contact.ts'
import { experience } from '../src/data/experience.ts'
import { certificates, degrees, languages } from '../src/data/education.ts'

const esc = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Tags with escaped text: el('p', 'Hello') → <p>Hello</p>. "html" is already-built HTML.
const el = (tag: string, text: string) => `<${tag}>${esc(text)}</${tag}>`
const link = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`
const list = (items: string[]) => (items.length ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>` : '')
// A long text with empty lines between its paragraphs, as <p>s.
const paragraphs = (text?: string) =>
  (text ?? '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => el('p', part.replace(/\s*\n\s*/g, ' ')))
    .join('')

// The site's menu, on every page.
const nav = `<nav>${[
  link('/', profile.brand),
  link('/#home', 'Home'),
  link('/studio', 'Inside Axihex'),
  // Axihex's own products: only once one is published (src/data/products.ts).
  ...(publishedProducts.length ? [link('/#products', 'Products')] : []),
  link('/#projects', 'Work'),
  link('/background', 'Founder'),
  link('/blog', 'Blog'),
  link('/#contact', 'Contact'),
].join(' ')}</nav>`

// The contact links (email, LinkedIn, GitHub), without phone numbers, like the Contact section.
const contactList = (links: { label: string; value: string; href: string }[]) =>
  list(links.map((c) => `${esc(c.label)}: ${link(c.href, c.value)}`))
const written = contacts.filter((c) => !c.href.startsWith('tel:'))
const contactLinks = contactList(written)
// The founder's page: the founder's own address, like the icons in its hero (SocialLinks.tsx).
const founderLinks = contactList(
  written.filter((c) => c.icon).map((c) => (c.icon === 'email' ? { label: c.label, value: founderEmail, href: `mailto:${founderEmail}` } : c)),
)

// While the app loads, visitors see a branded loading screen (the Axihex mark, breathing), not
// this plain text: on a slow connection the text used to show up first, like a page without its
// design. The text stays in the HTML for search engines and anything that reads it, and shows for
// visitors only without JavaScript, or as a last resort if the app still hasn't started after a
// long wait (global.css, "boot-loader" and ".prerender"). React replaces both when it starts.
const loader =
  '<div class="boot-loader" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5Z"/><circle cx="12" cy="12" r="2.6"/></svg><span></span></div>'

const wrap = (body: string) => `${loader}<div class="prerender">${nav}<main>${body}</main></div>`

const cv = link('/Ali_Chahine_CV.pdf', 'Download CV')

// --- The pages ---

export function homeBody(posts: Update[]) {
  const work = list(
    selectedProjects.map((p) => `${link(`/projects/${p.slug}`, p.title)}${p.context ? ` (${esc(p.context)})` : ''}${p.summary ? ` ${esc(p.summary)}` : ''}`),
  )

  return wrap(
    `<header>${el('p', profile.role)}${el('h1', `${profile.headline} ${profile.headlineAccent}`)}${el('p', heroLine)}</header>` +
      (publishedProducts.length
        ? `<section id="products">${el('h2', 'Products: made by Axihex')}` +
          list(publishedProducts.map((p) => `${link(`/products/${p.slug}`, p.name)} (${esc(statusLabel[p.status])}) ${esc(p.tagline)}`)) +
          '</section>'
        : '') +
      `<p>${link('/studio', 'Inside Axihex')}</p>` +
      list([`Shipped to: ${esc(shippedTo.map((place) => place.label).join(', '))}`, ...proof.map((fact) => esc(fact))]) +
      `<section id="build">${el('h2', `${capabilitiesPrinciple.title} ${capabilitiesPrinciple.accent}`)}` +
      el('p', buildLead) +
      list(capabilities.map((c) => `<strong>${esc(c.title)}</strong>: ${esc(c.text)}`)) +
      '</section>' +
      `<section id="why">${el('p', 'Why Axihex')}${el('h2', manifesto.lines.join(' '))}${el('p', manifesto.note)}<p>${link('/studio', 'Identity, purpose & vision')}</p></section>` +
      `<section id="projects">${el('h2', 'Selected work')}${work}` +
      `<p>${esc(studio.founderNote)} ${link('/background', studio.founderLink)}</p></section>` +
      `<section id="inside">${el('h2', 'Inside the studio: one studio, three ways in.')}` +
      list(offerings.map((o) => `<strong>${esc(o.title)}</strong>: ${esc(o.text)}`)) +
      `<p>${link('/studio', 'Learn how we work')}</p></section>` +
      `<section id="blog">${el('h2', 'Blog: latest notes')}` +
      list(posts.slice(0, 3).map((post) => `${link(`/blog/${post.slug}`, post.title)} ${esc(post.summary)}`)) +
      `<p>${link('/blog', 'All posts')}</p></section>` +
      `<section id="process">${el('h2', 'Working with us: from your idea to launch.')}` +
      list(workSteps.map((s) => `<strong>${esc(s.title)}</strong>: ${esc(s.text)}`)) +
      `<p>${link('/#contact', 'Start a project')}</p></section>` +
      `<section id="contact">${el('h2', 'Let’s talk.')}` +
      el('p', 'Spotted an opportunity, have a project in mind, or want to work together? Reach out by email, on LinkedIn, or with the form.') +
      el('p', `What happens next: ${contactNext}`) +
      `${contactLinks}</section>`,
  )
}

export function founderBody() {
  const jobs = experience
    .map(
      (job) =>
        el('h3', job.company) +
        job.roles.map((role) => el('h4', `${role.title} (${role.period})`) + list(role.points.map(esc))).join('') +
        (job.tech?.length ? el('p', job.tech.join(', ')) : ''),
    )
    .join('')
  const education = [...degrees, ...certificates].map((item) => esc(`${item.title}, ${item.place} (${item.year})`))

  return wrap(
    `<header>${el('p', `${profile.founderTitle} · Founder of ${profile.brand}`)}${el('h1', `Meet ${profile.name}`)}` +
      el('p', `${profile.location} · ${profile.founderAvailability}`) +
      `<p>${cv}</p></header>` +
      `<section id="mindset">${el('h2', `${mindset.title} ${mindset.titleAccent}`)}${el('p', mindset.lead)}` +
      list(mindset.principles.map((p) => `<strong>${esc(p.title)}</strong>: ${esc(p.text)}`)) +
      '</section>' +
      `<section id="experience">${el('h2', 'Work history')}${jobs}</section>` +
      `<section id="selected-work">${el('h2', 'Experience in practice')}` +
      el('p', 'What this experience looks like as finished work, each project credited to who it was built for.') +
      list(projects.map((p) => link(`/projects/${p.slug}`, p.title))) +
      '</section>' +
      (testimonials.length
        ? `<section id="testimonials">${el('h2', 'What people say')}` +
          list(testimonials.map((t) => `<blockquote>${el('p', t.quote)}</blockquote>${esc(`${t.name}, ${t.role}`)}`)) +
          '</section>'
        : '') +
      `<section id="skills">${el('h2', 'Core capabilities')}` +
      list(coreStack.map((group) => `<strong>${esc(group.category)}</strong>: ${esc(group.skills.join(', '))}`)) +
      '</section>' +
      `<section id="education">${el('h2', 'Education & languages')}${list(education)}` +
      el('p', languages.map((l) => `${l.name} (${l.label})`).join(', ')) +
      '</section>' +
      `<section id="founder-contact">${el('h2', 'Let’s talk.')}${founderLinks}<p>${cv}</p></section>`,
  )
}

export function studioBody() {
  return wrap(
    `<header>${el('p', 'The studio')}${el('h1', 'Right idea, right time. Built right.')}${el('p', studioLead)}` +
      list(offerings.map((o) => `<strong>${esc(o.title)}</strong>: ${esc(o.text)}`)) +
      '</header>' +
      `<section id="pillars">${el('p', studio.eyebrow)}${el('h2', `${studio.pillarsTitle} ${studio.pillarsAccent}`)}` +
      list(pillars.map((p) => `<strong>${esc(p.word)}</strong>: ${esc(p.statement)}`)) +
      '</section>' +
      `<section id="approach">${el('p', 'How we think · Explore')}${el('h2', 'When, what, and how.')}` +
      list(thinking.lenses.map((l) => `<strong>${esc(l.title)}</strong>: ${esc(l.line)} ${esc(l.questions.join(' '))}`)) +
      el('p', thinking.principle) +
      el('p', `For your idea: ${thinking.clients}`) +
      '</section>' +
      `<section id="capabilities">${el('h2', 'Focused in engineering. Flexible in what we build.')}` +
      list(capabilities.map((c) => `<strong>${esc(c.title)}</strong>: ${esc(c.text)}`)) +
      list(channels.map((c) => `<strong>${esc(c.title)}</strong>: ${esc(c.text)}`)) +
      '</section>' +
      `<section id="studio-contact">${el('p', philosophy)}${el('h2', 'Have an idea? Now’s the time.')}` +
      `<p>${link('/#contact', 'Start a project')} · ${link('/background', 'Meet the founder')}</p>` +
      '</section>',
  )
}

export function blogBody(posts: Update[], description: string) {
  return wrap(
    `<header>${el('h1', 'Blog')}${el('p', description)}</header>` +
      list(
        posts.map(
          (post) => `${link(`/blog/${post.slug}`, post.title)} <time datetime="${post.date}">${esc(formatDate(post.date))}</time> ${esc(post.summary)}`,
        ),
      ),
  )
}

export function postBody(post: Update) {
  return wrap(
    `<article><header>${el('p', post.category)}${el('h1', post.title)}` +
      `<p><time datetime="${post.date}">${esc(formatDate(post.date))}</time> · ${esc(profile.name)}</p></header>` +
      paragraphs(post.content) +
      (post.tags?.length ? el('p', post.tags.join(', ')) : '') +
      `<p>${link('/blog', 'All posts')}</p></article>`,
  )
}

export function projectBody(project: Project) {
  const section = (title: string, html: string) => (html ? el('h2', title) + html : '')
  return wrap(
    `<article><header>${project.context ? el('p', project.context) : ''}${el('h1', project.title)}` +
      `${project.summary ? el('p', project.summary) : ''}</header>` +
      section('The problem', el('p', project.problem)) +
      section('Overview', paragraphs(project.overview)) +
      section('What was built', list((project.built ?? []).map(esc))) +
      section('Features', list((project.features ?? []).map(esc))) +
      section('Result', project.result ? el('p', project.result) : '') +
      section('Tech', el('p', project.tech.join(', '))) +
      `<p>${link('/#projects', 'All projects')}</p></article>`,
  )
}

export function productBody(product: Product) {
  const section = (title: string, html: string) => (html ? el('h2', title) + html : '')
  const others = publishedProducts.filter((p) => p.slug !== product.slug)
  return wrap(
    `<article><header>${el('p', 'Built by Axihex')}${el('h1', product.name)}${el('p', product.tagline)}` +
      el('p', [statusLabel[product.status], product.kind, product.platforms?.join(', ')].filter(Boolean).join(' · ')) +
      (product.url ? `<p>${link(product.url, product.urlLabel ?? `Open ${product.name}`)}</p>` : '') +
      '</header>' +
      section(`About ${product.name}`, paragraphs(product.description)) +
      section('What it does', list((product.features ?? []).map(esc))) +
      section('More from Axihex', list(others.map((p) => `${link(`/products/${p.slug}`, p.name)} ${esc(p.tagline)}`))) +
      `<p>${link('/', 'Visit axihex.com')} · ${link('/studio', 'Inside Axihex')}</p></article>`,
  )
}
