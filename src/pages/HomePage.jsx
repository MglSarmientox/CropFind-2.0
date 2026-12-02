import HeroSection from '../components/home/HeroSection';
import AgroBackdrop from '../components/home/AgroBackdrop';
import Footer from '../components/layout/Footer';

// Tarjetas que resaltan la labor del campesino colombiano.
const campesinoCards = [
  {
    title: 'Sabiduría Ancestral',
    description:
      'Conocimiento transmitido de generación en generación sobre los ciclos de la naturaleza, las lluvias y los mejores momentos para el siembra.',
    accent: 'border-t-green-600',
    titleColor: 'text-green-800',
  },
  {
    title: 'Resiliencia del Campo',
    description:
      'La capacidad de los agricultores para adaptarse a condiciones climáticas adversas, sequías e inundaciones manteniendo la producción de alimentos.',
    accent: 'border-t-blue-600',
    titleColor: 'text-blue-800',
  },
  {
    title: 'Cultivos Tradicionales',
    description:
      'Maíz, frijol, yuca y otras especies que han alimentado a las familias colombianas por siglos, manteniendo la soberanía alimentaria.',
    accent: 'border-t-amber-500',
    titleColor: 'text-amber-700',
  },
];

export default function HomePage() {
  return (
    <main className="relative">
      <AgroBackdrop />
      <HeroSection />

      {/* Sección: importancia del campesino colombiano */}
      <section className="bg-gray-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              El corazón del agro colombiano
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gray-600 sm:text-lg">
              Los campesinos son la base de la seguridad alimentaria del país y guardan un
              conocimiento invaluable sobre la tierra.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {campesinoCards.map((card) => (
              <article
                key={card.title}
                className={`rounded-xl border border-t-4 border-gray-200 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md ${card.accent}`}
              >
                <h3 className={`font-display text-lg font-bold ${card.titleColor}`}>
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">
                  {card.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
