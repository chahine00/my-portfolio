// A row of round icon links (email, LinkedIn, GitHub), used in the founder page's hero.
// It shows every contact in src/data/contact.ts that has an "icon", with the
// founder's own address for the email (the studio's one is in the Contact section).

import { contacts, founderEmail } from '../data/contact.ts'
import Icon from './Icon.tsx'

function SocialLinks() {
  return (
    <ul className="social-links">
      {contacts.map(
        (contact) =>
          contact.icon && (
            <li key={contact.label}>
              <a
                href={contact.icon === 'email' ? `mailto:${founderEmail}` : contact.href}
                aria-label={contact.label}
                title={contact.label}
                {...(contact.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
              >
                <Icon name={contact.icon} />
              </a>
            </li>
          ),
      )}
    </ul>
  )
}

export default SocialLinks
