// ── Sistema de solicitudes (applications) ──────────────
// Cada vez que un comprador "Contactar empresa" crea una solicitud.
// Flujo: solicitud → negociación (proceso/acuerdo/enviado/recibido) → finalizada.
// El vendedor puede aceptar, acordar y enviar; solo el comprador finaliza.
import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { useAuth } from './AuthContext';

const ApplicationContext = createContext(null);
const STORAGE_KEY = 'agrosync_applications';

export function ApplicationProvider({ children }) {
  const { user } = useAuth();
  const [applications, setApplications] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : [];
      return Array.isArray(saved) ? saved.map((application) => ({
        ...application,
        status: application.status === 'finalizado' ? 'finalizado' : application.status,
        phase: application.phase || (application.status === 'negociacion' ? 'proceso' : null),
      })) : [];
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
      phase: null,
      createdAt: new Date().toISOString(),
    };
    setApplications((prev) => [app, ...prev]);
    return app;
  }, [user]);

  const updateStatus = useCallback((id, newStatus, phase = null) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus, phase: phase || a.phase } : a)),
    );
  }, []);

  const updatePhase = useCallback((id, phase) => {
    setApplications((prev) => prev.map((application) => (
      application.id === id ? { ...application, status: 'negociacion', phase } : application
    )));
  }, []);

  const updateDetails = useCallback((id, details) => {
    setApplications((prev) => prev.map((application) => (
      application.id === id ? { ...application, ...details } : application
    )));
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
      negociacion: [...myApplications, ...sentApplications].filter((a, index, list) => a.status === 'negociacion' && list.findIndex((item) => item.id === a.id) === index).length,
      finalizado: [...myApplications, ...sentApplications].filter((a, index, list) => a.status === 'finalizado' && list.findIndex((item) => item.id === a.id) === index).length,
      incidencia: [...myApplications, ...sentApplications].filter((a, index, list) => a.status === 'incidencia' && list.findIndex((item) => item.id === a.id) === index).length,
      rechazada: [...myApplications, ...sentApplications].filter((a, index, list) => a.status === 'rechazada' && list.findIndex((item) => item.id === a.id) === index).length,
      enviadas: sentApplications.length,
    }),
    [myApplications, sentApplications],
  );

  return (
    <ApplicationContext.Provider
      value={{ applications, apply, updateStatus, updatePhase, updateDetails, saveEvaluation, myApplications, sentApplications, counts }}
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
