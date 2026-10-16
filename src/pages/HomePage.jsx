import { ScrollReveal } from '../components/ui/animations/ScrollAnimations';
import HeroSection from '../components/home/HeroSection';
import AgroBackdrop from '../components/home/AgroBackdrop';
import PriceTicker from '../components/home/PriceTicker';
import SeasonBanner from '../components/home/SeasonBanner';
import AuctionSpotlight from '../components/home/AuctionSpotlight';
import AgroImageCarousel from '../components/home/AgroImageCarousel';
import CompanyLogoCarousel from '../components/home/CompanyLogoCarousel';
import CtaBanner from '../components/home/CtaBanner';
import Footer from '../components/layout/Footer';

// ── CTA BANNER ───────────────────────────────────────────────
// Vive en components/home/CtaBanner.jsx y se adapta a la sesión del usuario.

export default function HomePage() {
  return (
    <main className="relative">
      <AgroBackdrop />
      <HeroSection />
      <ScrollReveal direction="up"><PriceTicker /></ScrollReveal>
      <ScrollReveal direction="left" delay={2}><AgroImageCarousel /></ScrollReveal>
      <ScrollReveal direction="right" delay={3}><CompanyLogoCarousel /></ScrollReveal>
      <SeasonBanner />
      <ScrollReveal direction="up" delay={3}><AuctionSpotlight /></ScrollReveal>
      <CtaBanner />
      <ScrollReveal direction="up" delay={12}><Footer /></ScrollReveal>
    </main>
  );
}



