import HeroSection from '../components/home/HeroSection';
import HomeShowcaseSections from '../components/home/HomeShowcaseSections';
import AgroBackdrop from '../components/home/AgroBackdrop';
import Footer from '../components/layout/Footer';

export default function HomePage() {
  return (
    <main className="relative">
      <AgroBackdrop />
      <HeroSection />
      <HomeShowcaseSections />
      <Footer />
    </main>
  );
}
