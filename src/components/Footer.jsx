import { Link } from 'react-router-dom';
import { MapPin, Phone, MessageCircle, Lock } from 'lucide-react';

const WA = import.meta.env.VITE_WHATSAPP_NUMBER || '';
const BRAND = import.meta.env.VITE_BRAND_NAME || 'Raggnac';

export default function Footer() {
  return (
    <footer className="bg-brand-900 text-brand-50 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
        <div>
          <h3 className="font-bold text-white text-base mb-3">{BRAND}</h3>
          <p className="text-brand-100">Taller GNC oficial PEC. Repuestos, componentes y obleas con garantía.</p>
        </div>
        <div className="space-y-2">
          <h4 className="font-bold text-white text-base mb-3">Contacto</h4>
          <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> Av. Viamonte 762, San Miguel de Tucumán</p>
          <p className="flex items-center gap-2"><Phone size={16} /> (381) 4231221 / 4325921</p>
          {WA && (
            <a
              href={`https://wa.me/${WA}`}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 rounded-md bg-accent-green text-white font-semibold hover:bg-green-700"
            >
              <MessageCircle size={16} /> WhatsApp
            </a>
          )}
        </div>
        <div>
          <h4 className="font-bold text-white text-base mb-3">Horarios</h4>
          <p>Lun a Vie: 08:30-12:30 / 14:00-18:00</p>
          <p>Sáb: 08:30-12:30</p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-brand-100 hover:text-white mt-4 text-xs"
          >
            <Lock size={12} /> Panel del taller
          </Link>
        </div>
      </div>
      <div className="border-t border-brand-700 py-4 text-center text-xs text-brand-100">
        © {new Date().getFullYear()} {BRAND}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
