import { Link } from 'react-router-dom'
import { Github, Twitter, Instagram, Linkedin, Mail, Heart } from 'lucide-react'

// Swap these placeholder hrefs for real profile/social URLs.
const SOCIAL_LINKS = [
  { icon: Github, label: 'GitHub', href: 'https://github.com/' },
  { icon: Twitter, label: 'Twitter / X', href: 'https://twitter.com/' },
  { icon: Instagram, label: 'Instagram', href: 'https://instagram.com/' },
  { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com/' },
  { icon: Mail, label: 'Email', href: 'mailto:hello@aaspaas.app' },
]

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/browse', label: 'Browse' },
  { to: '/groups', label: 'Groups' },
  { to: '/admin', label: 'Admin' },
]

export default function Footer() {
  return (
    <footer className="bg-teal-dark text-paper mt-16">
      <div className="max-w-6xl mx-auto px-5 py-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <span className="font-display font-bold text-xl tracking-tight">
              आस<span className="text-marigold">पास</span>
            </span>
            <p className="text-sm text-paper/70 mt-2 max-w-xs leading-relaxed">
              Find people nearby, by what they do and who they are — and
              build a little community around it along the way.
            </p>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-paper/50 mb-3">
              Quick links
            </p>
            <ul className="space-y-2">
              {QUICK_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-paper/80 hover:text-paper transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-paper/50 mb-3">
              Follow along
            </p>
            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="w-9 h-9 rounded-full border border-paper/20 flex items-center justify-center text-paper/80 hover:text-paper hover:border-paper/50 hover:bg-paper/10 transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-9 pt-6 border-t border-paper/15">
          <p className="text-xs text-paper/60 text-center sm:text-left">
            © {new Date().getFullYear()} Aaspaas. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-paper/60">
            Made with <Heart size={12} className="fill-marigold text-marigold" /> by
            <span className="font-medium text-paper">Prakhar</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
