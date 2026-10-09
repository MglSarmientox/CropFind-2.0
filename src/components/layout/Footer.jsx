import { Mail, Phone, MapPin, MessageCircle, Globe, Share2, Link2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const quickLinks = [
  { label: 'Inicio', to: '/' },
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'Siguiendo', to: '/siguiendo' },
  { label: 'Mi Local', to: '/mi-local' },
];

const socialLinks = [
  { label: 'Sitio web', href: 'https://cropfind.co', icon: Globe },
  { label: 'Redes sociales', href: 'https://instagram.com', icon: Share2 },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Link2 },
  { label: 'WhatsApp', href: 'https://wa.me/573001234567', icon: MessageCircle },
];

export default function Footer() {
  return (
    <footer className="bg-green-950 text-stone-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 py-3">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
            <img
              src="/CropFind%20Logo.png"
              alt="CropFind"
              width={421}
              height={530}
              loading="lazy"
              decoding="async"
              className="w-8 h-8 rounded-lg object-cover shadow-md group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col leading-none">
              <span className="text-stone-50 font-bold text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Crop<span className="text-green-300">Find</span>
              </span>
              <span className="text-stone-500 text-[8px] font-medium tracking-widest uppercase">Centro Comercial Digital</span>
            </div>
          </Link>

          {/* Quick links */}
          <nav className="hidden md:flex items-center gap-5">
            {quickLinks.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="text-stone-400 text-xs font-medium hover:text-stone-100 transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Contact */}
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <a
              href="mailto:hola@cropfind.co"
              className="flex items-center gap-1.5 text-stone-400 text-xs hover:text-stone-100 transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              hola@cropfind.co
            </a>
            <a
              href="tel:+573001234567"
              className="flex items-center gap-1.5 text-stone-400 text-xs hover:text-stone-100 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              +57 300 123 4567
            </a>
            <span className="hidden lg:flex items-center gap-1.5 text-stone-500 text-xs">
              <MapPin className="w-3.5 h-3.5" />
              Bogotá D.C., Colombia
            </span>
          </div>

          {/* Socials */}
          <div className="flex items-center gap-2">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="p-2 rounded-lg text-stone-500 hover:text-stone-50 hover:bg-white/[0.06] hover:scale-105 active:scale-95 transition-all"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Bottom line */}
        <div className="border-t border-white/10 py-2 px-1 flex items-center justify-between gap-2">
          <p className="text-stone-500 text-[11px]">
            © 2026 CropFind. Todos los derechos reservados.
          </p>
          <p className="text-stone-600 text-[11px] hidden sm:block">
            Hecho con 🌱 para el agro colombiano
          </p>
        </div>
      </div>
    </footer>
  );
}