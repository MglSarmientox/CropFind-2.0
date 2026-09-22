// ── Sistema de solicitudes (applications) ──────────────
// Cada vez que un comprador "Contactar empresa" crea una solicitud.
// El vendedor la gestiona en su perfil en 4 estados:
//   solicitud → negociación → finalizado / rechazada
import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { useAuth } from './AuthContext';

const ApplicationContext = createContext(null);
const STORAGE_KEY = 'agrosync_applications';

export function ApplicationProvider({ children }) {
  const { user } = useAuth();
  const [applications, setApplications] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(applications)); } catch {}
  }, [applications]);

  const apply = useCallback((product, company, requestDetails = {}) => {
    if (!user || !product || !company) return null;
    const app = {
      id: Date.now(),
      buyerId: user.id,
      buyerName: user.empresa,
      productId: product.id,
      productName: product.name,
      companyId: company.id,
      companyName: company.name,
      receiverId: company.id,
      receiverName: company.name,
      quantity: requestDetails.quantity || '',
      buyerMessage: requestDetails.message || '',
      status: 'solicitud',
      createdAt: new Date().toISOString(),
    };
    setApplications((prev) => [app, ...prev]);
    return app;
  }, [user]);

  const updateStatus = useCallback((id, newStatus) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)),
    );
  }, []);

  const saveEvaluation = useCallback((id, evaluation) => {
    setApplications((prev) => prev.map((application) => (
      application.id === id
        ? { ...application, evaluation: { ...evaluation, submittedAt: new Date().toISOString() } }
        : application
    )));
  }, []);

  // Mis solicitudes (soy vendedor → companyId === user.id)
  const myApplications = useMemo(
    () => applications.filter((a) => a.companyId === user?.id),
    [applications, user],
  );
  // Solicitudes que envié (soy comprador)
  const sentApplications = useMemo(
    () => applications.filter((a) => a.buyerId === user?.id),
    [applications, user],
  );

  const counts = useMemo(
    () => ({
      solicitud: myApplications.filter((a) => a.status === 'solicitud').length,
      negociacion: myApplications.filter((a) => a.status === 'negociacion').length,
      finalizado: myApplications.filter((a) => a.status === 'finalizado').length,
      rechazada: myApplications.filter((a) => a.status === 'rechazada').length,
      enviadas: sentApplications.length,
    }),
    [myApplications, sentApplications],
  );

  return (
    <ApplicationContext.Provider
      value={{ applications, apply, updateStatus, saveEvaluation, myApplications, sentApplications, counts }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplications() {
  const ctx = useContext(ApplicationContext);
  if (!ctx) throw new Error('useApplications debe usarse dentro de ApplicationProvider');
  return ctx;
}
