// Your contact details, shown in the Contact section.
// To add, remove or reorder a contact, just edit this list.

import type { IconName } from '../components/iconNames.ts'

export interface ContactLink {
  label: string // what visitors see, e.g. "Phone (Mobile)"
  value: string // the text shown, e.g. your number or email
  href: string // where clicking goes: "tel:", "mailto:" or a normal https:// link
  flag?: string // optional flag image from public/flags, shown before the value
  country?: string // the number's country, written after it, e.g. 'Lebanon'
  icon?: 'email' | 'linkedin' | 'github' // contacts with an icon also show in the founder page's hero
  tileIcon?: IconName // an icon for the Contact section only (a contact without "icon")
  whatsapp?: string // a wa.me chat link: shows a small WhatsApp button next to the number
}

// Opens a WhatsApp chat with a first message already written, so visitors don't start from an
// empty chat. The number goes with the country code, no "+" or spaces.
const whatsapp = (number: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent('Hi, I came across Axihex and would like to talk.')}`

// The axihex.com addresses the site shows, each with one job. The others (billing@, sales@, careers@,
// info@, hello@) stay off the pages: fewer choices for visitors, and less spam.
const STUDIO_EMAIL = 'contact@axihex.com' // the studio: projects, collaborations, anything general
export const supportEmail = 'support@axihex.com' // people using an Axihex app (also for the app stores)
export const founderEmail = 'alichahine@axihex.com' // the founder's page: roles and recruiters

export const contacts: ContactLink[] = [
  {
    label: 'Email',
    value: STUDIO_EMAIL,
    href: `mailto:${STUDIO_EMAIL}`,
    icon: 'email',
  },
  {
    label: 'App support',
    value: supportEmail,
    href: `mailto:${supportEmail}`,
    tileIcon: 'chat',
  },
  // tel: links open the phone app on mobile. Write the number with the
  // country code and no spaces in href, e.g. 'tel:+96170123456'.
  {
    label: 'Phone 1',
    value: '+961 71 994 614',
    href: 'tel:+96171994614',
    flag: '/flags/lb.svg',
    country: 'Lebanon',
    whatsapp: whatsapp('96171994614'),
  },
  {
    label: 'Phone 2',
    value: '+39 349 663 0786',
    href: 'tel:+393496630786',
    flag: '/flags/it.svg',
    country: 'Italy',
    whatsapp: whatsapp('393496630786'),
  },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/chahine21',
    href: 'https://www.linkedin.com/in/chahine21/',
    icon: 'linkedin',
  },
  {
    label: 'GitHub',
    value: 'github.com/chahine00',
    href: 'https://github.com/chahine00',
    icon: 'github',
  },
]
