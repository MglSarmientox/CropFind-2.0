import { Apple, Carrot, Coffee, Milk, Nut, Sprout, Tractor, Wheat } from 'lucide-react';
import { MARKET_CATEGORIES } from '../data/marketCategories';

// Fotos guardadas en /public/images/market. Cada categoría tiene una imagen
// propia: no hay frases genéricas ni dependencias de URLs externas en runtime.
const CATEGORY_MEDIA = {
  Café: { image: '/images/market/categoria-cafe.jpg', shade: 'from-[#2a160c]/95 via-[#2a160c]/45 to-transparent' },
  Cacao: { image: '/images/market/categoria-cacao.jpg', shade: 'from-[#31200d]/95 via-[#31200d]/45 to-transparent' },
  Frutas: { image: '/images/market/categoria-frutas.jpg', shade: 'from-[#3a1f10]/95 via-[#3a1f10]/45 to-transparent' },
  Hortalizas: { image: '/images/market/categoria-hortalizas.jpg', shade: 'from-[#183019]/95 via-[#183019]/45 to-transparent' },
  Lácteos: { image: '/images/market/categoria-lacteos.jpg', shade: 'from-[#25302a]/95 via-[#25302a]/45 to-transparent' },
  Insumos: { image: '/images/market/categoria-insumos.jpg', shade: 'from-[#1d3323]/95 via-[#1d3323]/45 to-transparent' },
  Maquinaria: { image: '/images/market/categoria-maquinaria.jpg', shade: 'from-[#2b2a18]/95 via-[#2b2a18]/45 to-transparent' },
  Granos: { image: '/images/market/categoria-hortalizas.jpg', shade: 'from-[#332a12]/95 via-[#332a12]/45 to-transparent' },
};

const CATEGORY_ICONS = {
  Café: Coffee,
  Cacao: Nut,
  Frutas: Apple,
  Hortalizas: Carrot,
  Lácteos: Milk,
  Insumos: Sprout,
  Maquinaria: Tractor,
  Granos: Wheat,
};

// Los datos salen de las fincas publicadas: nada de conteos inventados.
export function buildCategoryCards(fincas) {
  return MARKET_CATEGORIES
    .filter((category) => category.name !== 'Todos')
    .map((category) => {
      const related = fincas.filter((finca) => finca.categories.includes(category.name));
      if (related.length === 0) return null;
      const products = related.reduce(
        (total, finca) => total + finca.production.filter((item) => item.category === category.name).length,
        0,
      );
      return {
        ...category,
        ...CATEGORY_MEDIA[category.name],
        Icon: CATEGORY_ICONS[category.name] || Sprout,
        fincasCount: related.length,
        productsCount: products,
        producer: related[0].name,
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.name === 'Café') return -1;
      if (b.name === 'Café') return 1;
      return b.productsCount - a.productsCount || a.name.localeCompare(b.name, 'es');
    });
}
