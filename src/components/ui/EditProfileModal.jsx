import { useState, useRef } from 'react';
import { X, Pencil, Camera, ImageIcon, Check, Trash2, Info } from 'lucide-react';

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function EditProfileModal({ user, profile, media, onClose, onSave }) {
  const [empresa, setEmpresa] = useState(user.empresa || '');
  const [description, setDescription] = useState(profile.description || '');
  const [logoInput, setLogoInput] = useState(undefined);
  const [bannerInput, setBannerInput] = useState(undefined);
  const [saved, setSaved] = useState(false);
  const [reading, setReading] = useState(false);

  const logoRef = useRef(null);
  const bannerRef = useRef(null);

  const handleLogoFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    try {
      setLogoInput(await readFileAsDataURL(file));
    } finally {
      setReading(false);
    }
  };

  const handleBannerFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    try {
      setBannerInput(await readFileAsDataURL(file));
    } finally {
      setReading(false);
    }
  };

  const handleSave = () => {
    if (!empresa.trim()) return;
    onSave({ empresa, description, logo: logoInput, banner: bannerInput });
    setSaved(true);
    setTimeout(() => setSaved(false), 900);
  };

  const previewLogo = logoInput !== undefined ? logoInput : (media.logo || null);
  const previewBanner = bannerInput !== undefined ? bannerInput : (media.banner || null);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto animate-scale-in" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 z-10 bg-green-700 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Pencil className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-base" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Editar perfil
              </h2>
              <p className="text-green-100/80 text-xs">Nombre, descripción, logo y banner</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="space-y-5">
            {/* Banner preview */}
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Banner del local</label>
              <div className="relative h-28 rounded-2xl overflow-hidden border border-stone-200 bg-gradient-to-r from-green-900 to-emerald-900"
                style={previewBanner ? { backgroundImage: `url(${previewBanner})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
              >
                {!previewBanner && (
                  <div className="w-full h-full flex items-center justify-center text-stone-300 text-sm">
                    Sin banner
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-2 flex gap-2 justify-end">
                  <button
                    onClick={() => bannerRef.current?.click()}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur text-white text-[11px] font-semibold hover:bg-black/60 transition-colors"
                  >
                    <Camera className="w-3 h-3" />
                    {previewBanner ? 'Cambiar' : 'Subir'}
                  </button>
                  {previewBanner && (
                    <button
                      onClick={() => setBannerInput('')}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur text-white text-[11px] font-semibold hover:bg-red-600/80 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      Quitar
                    </button>
                  )}
                </div>
              </div>
              <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={handleBannerFile} />
              <p className="text-[11px] text-stone-400 mt-1.5 flex items-start gap-1">
                <Info className="w-3.5 h-3.5 text-sky-500 flex-shrink-0 mt-0.5" />
                Tamaño recomendado: <strong className="font-semibold text-stone-500">1200 × 400 px (proporción 3:1)</strong>.
                Así el banner se ve nítido y no se distorsiona en tu local.
              </p>
            </div>

            {/* Logo + nombre */}
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl border-2 border-stone-200 bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center overflow-hidden relative">
                  {previewLogo ? (
                    <img src={previewLogo} alt="Logo" width={80} height={80} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">🏷️</span>
                  )}
                  <button
                    onClick={() => logoRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-green-600 hover:bg-green-500 text-white flex items-center justify-center shadow border border-white transition-transform hover:scale-105 active:scale-95"
                    title="Cambiar logo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoFile} />
                {previewLogo && (
                  <button
                    onClick={() => setLogoInput('')}
                    className="w-full mt-1 flex items-center justify-center gap-1 text-[10px] text-red-500 hover:text-red-600 font-semibold"
                  >
                    <Trash2 className="w-3 h-3" />
                    Quitar logo
                  </button>
                )}
              </div>

              <div className="flex-1">
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">Nombre de la empresa</label>
                <input
                  value={empresa}
                  onChange={(e) => setEmpresa(e.target.value)}
                  maxLength={60}
                  placeholder="Nombre de tu empresa"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                />
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Descripción del local</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                placeholder="Cuéntanos qué exportas o vendes, tu historia, tus mercados, tus alianzas..."
                className="w-full px-3.5 py-3 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all resize-none"
              />
              <p className="text-[11px] text-stone-400 mt-1">
                {description.length} caracteres · sin límite, cuenta tu historia completa.
              </p>
            </div>

            <button
              onClick={handleSave}
              disabled={!empresa.trim() || reading}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-sm transition-all duration-200 active:scale-95 shadow-lg ${
                saved
                  ? 'bg-green-600'
                  : !empresa.trim() || reading
                    ? 'bg-stone-200 text-stone-400 shadow-none cursor-not-allowed'
                    : 'bg-green-700 hover:bg-green-600 shadow-green-900/20'
              }`}
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" />
                  ¡Perfil guardado!
                </>
              ) : reading ? (
                <>
                  <ImageIcon className="w-4 h-4 animate-pulse" />
                  Procesando imagen...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Guardar cambios
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}