import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { opportunities as mockOpportunities, companies } from '../data/mockData';
import { useAuth } from './AuthContext';
import { useFollow } from './FollowContext';

const OpportunityContext = createContext(null);
const STORAGE_KEY = 'agrosync_published_opps';

export const OPP_KINDS = {
  nacional: {
    id: 'nacional',
    type: 'Solicitud de Compra',
    typeColor: 'green',
    scope: 'nacional',
    label: 'Solicitud de Compra Nacional',
    hint: 'Transacción dentro del mismo país.',
  },
  exportacion: {
    id: 'exportacion',
    type: 'Oferta de Exportación',
    typeColor: 'blue',
    scope: 'exportacion',
    label: 'Oferta de Exportación (Venta al Exterior)',
    hint: 'Tengo un lote disponible para enviar fuera del país.',
  },
  importacion: {
    id: 'importacion',
    type: 'Solicitud de Importación',
    typeColor: 'amber',
    scope: 'importacion',
    label: 'Solicitud de Importación (Compra al Exterior)',
    hint: 'Busco proveedores internacionales que me envíen mercancía.',
  },
};

export const PRODUCT_CATEGORIES = [
  { id: 'granos', label: 'Granos' },
  { id: 'cafe', label: 'Café' },
  { id: 'cacao', label: 'Cacao' },
  { id: 'frutas', label: 'Frutas' },
  { id: 'hortalizas', label: 'Hortalizas' },
  { id: 'lacteos', label: 'Lácteos' },
  { id: 'insumos', label: 'Insumos' },
  { id: 'maquinaria', label: 'Maquinaria' },
];

const SECTOR_ALIASES = {
  granos: ['granos', 'café', 'cafe', 'cacao'],
  cafe: ['café', 'cafe'],
  cacao: ['cacao'],
  frutas: ['frutas'],
  hortalizas: ['hortalizas'],
  lacteos: ['lácteos', 'lacteos'],
  insumos: ['insumos'],
  maquinaria: ['maquinaria'],
};

function loadPublished() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function normalize(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = String(iso).split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function matchingCompaniesForCategory(categoryId, publisherName) {
  const aliases = SECTOR_ALIASES[categoryId] || [normalize(categoryId)];
  return companies.filter((c) => {
    if (publisherName && c.name === publisherName) return false;
    const sector = normalize(c.sector);
    return aliases.some((a) => sector === a || sector.includes(a));
  });
}

export function OpportunityProvider({ children }) {
  const { user } = useAuth();
  const { addNotification } = useFollow();
  const [published, setPublished] = useState(loadPublished);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(published));
    } catch { /* quota */ }
  }, [published]);

  const allOpportunities = useMemo(() => {
    const live = published.filter((o) => o.status === 'active');
    return [...live, ...mockOpportunities];
  }, [published]);

  const publishOpportunity = useCallback((payload) => {
    if (!user?.verified) {
      return { ok: false, reason: user ? 'pending' : 'login' };
    }
    const kind = OPP_KINDS[payload.kind] || OPP_KINDS.nacional;
    const category = PRODUCT_CATEGORIES.find((c) => c.id === payload.category);
    const opp = {
      id: Date.now(),
      type: kind.type,
      typeColor: kind.typeColor,
      scope: kind.scope,
      company: user.empresa,
      companyVerified: true,
      title: payload.title.trim(),
      description: payload.description.trim(),
      quantity: `${payload.qty} ${payload.unit}${payload.frequency === 'recurrente' ? ' · Recurrente' : ' · Lote puntual'}`,
      budget: payload.payment,
      deadline: payload.deadline ? `Abierta hasta ${formatDate(payload.deadline)}` : 'Vigente',
      deliveryDate: payload.deliveryDate ? formatDate(payload.deliveryDate) : '',
      category: category?.label || payload.category,
      categoryId: payload.category,
      location: payload.location.trim(),
      postedDays: 0,
      frequency: payload.frequency,
      incoterm: payload.incoterm || '',
      payment: payload.payment,
      certifications: payload.certifications,
      attachmentName: payload.attachmentName || '',
      status: 'active',
      kind: kind.id,
      publisherId: user.id,
    };

    setPublished((prev) => [opp, ...prev]);

    const matches = matchingCompaniesForCategory(payload.category, user.empresa);
    addNotification({
      icon: '🤝',
      title: 'Oportunidad publicada',
      message: matches.length
        ? `Tu ${kind.type.toLowerCase()} ya está activa. Se notificó por correo a ${matches.length} empresa${matches.length === 1 ? '' : 's'} de ${category?.label || 'esa categoría'}.`
        : `Tu ${kind.type.toLowerCase()} ya está activa en el tablón. No hay empresas registradas aún en ${category?.label || 'esa categoría'}.`,
    });

    return { ok: true, opportunity: opp, notified: matches };
  }, [user, addNotification]);

  return (
    <OpportunityContext.Provider value={{ allOpportunities, published, publishOpportunity }}>
      {children}
    </OpportunityContext.Provider>
  );
}

export function useOpportunities() {
  const ctx = useContext(OpportunityContext);
  if (!ctx) throw new Error('useOpportunities debe usarse dentro de OpportunityProvider');
  return ctx;
}
