import { useState, useEffect } from 'react';
import { ArrowLeft, Sun, Moon, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SafeImage from '../ui/SafeImage';

export default function HeaderTienda({ company, onBack }) {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('cropfind_dark_mode') === '1';
    } catch { return false; }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try { localStorage.setItem('cropfind_dark_mode', darkMode ? '1' : '0'); } catch {}
  }, [darkMode]);

  const handleBack = () => {
    if (onBack) onBack();
    else navigate('/empresas');
  };

  const logoSrc = company?.logo || company?.image || null;
  const logoColor = company?.logoColor || '#166534';

  return (
    <header className="relative sticky top-0 z-50 bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm border-b border-stone-200 dark:border-stone-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all flex-shrink-0"
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 flex flex-col items-center min-w-0">
            <div className="flex items-center justify-center gap-2.5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ring-4 ring-white dark:ring-stone-900"
                style={{ backgroundColor: logoColor }}
              >
                {logoSrc && logoSrc.startsWith('data:image') ? (
                  <SafeImage src={logoSrc} alt={company?.empresa || 'Logo'} className="w-7 h-7 rounded-xl object-cover" fallback="Logo" />
                ) : logoSrc && (logoSrc.startsWith('http') || logoSrc.startsWith('https')) ? (
                  <SafeImage src={logoSrc} alt={company?.empresa || 'Logo'} className="w-7 h-7 rounded-xl object-cover" fallback="Logo" />
                ) : (
                  <Leaf className="w-6 h-6 text-white" strokeWidth={2.5} />
                )}
              </div>
              <div className="hidden sm:block text-center">
                <h1 className="font-bold text-xl text-stone-900 dark:text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {company?.empresa || 'Empresa'}
                </h1>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate max-w-[200px]">
                  {company?.tagline || 'Tu proveedor de confianza en agroindustria'}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition-all flex-shrink-0"
            aria-label={darkMode ? 'Modo claro' : 'Modo oscuro'}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}