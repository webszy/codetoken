import { site } from './site'

export interface NavLink {
  label: string
  href: string
}

export interface PageLink {
  title: string
  description: string
  href: string
  art: string
}

export const primaryNav: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact us', href: '#contact' },
]

export const pagesMenu: PageLink[] = [
  { title: 'About', description: 'The team giving operators their time back.', href: '/about', art: 'linear-gradient(172deg,#e8eefb_0%' },
  { title: 'Features', description: 'Agent squads, playbooks and live decisions.', href: '/features', art: 'bg-[#040a1f]' },
  { title: 'Pricing', description: 'Plans that grow with your agents.', href: '/#pricing', art: 'bg-ice blur-[56px]' },
  { title: 'Integrations', description: 'Connect 100+ tools your team uses.', href: '/#ecosystem', art: 'linear-gradient(180deg,#020617_0%' },
  { title: 'Blog', description: 'Guides, case studies and engineering notes.', href: '/blog', art: '' },
  { title: 'Contact', description: 'Book a demo or get help from our team.', href: '#contact', art: 'bg-[#030716]' },
  { title: '404', description: 'Our agent searched everywhere.', href: '/404', art: 'bg-[#03050d]' },
]

export const mobileNav: NavLink[] = [
  { label: 'Home', href: '/' },
  ...pagesMenu.map(page => ({ label: page.title, href: page.href })),
]

export const apiKeyHref = site.apiUrl
