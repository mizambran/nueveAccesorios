import { Link } from "react-router-dom";
import { MapPin, Phone } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-negro text-blanco border-t border-white/10 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Marca y descripción */}
        <div className="space-y-2.5">
          <Link to="/" className="text-2xl font-extrabold tracking-tight inline-block">
            <img
                src="/logoNueve.png"
                alt="Nueve Accesorios"
                className="h-10 w-auto object-contain"
                style={{borderRadius:"20%"}}
              />
          </Link>
          <p className="text-xs text-blanco/65 leading-relaxed max-w-xs">
            Repuestos para celulares, módulos, accesorios y componentes para
            electrodomésticos. Atención minorista y mayorista.
          </p>
        </div>

        {/* Dirección y Teléfono */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-dorado">
            Local y Contacto
          </h3>
          <ul className="space-y-2.5 text-sm text-blanco/85">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-naranja shrink-0 mt-0.5" />
              <span>San Martín 839 – Tucumán</span>
            </li>
            <li>
              <a
                href="https://wa.me/5493815949898"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-naranja transition-colors"
              >
                <Phone className="w-4 h-4 text-naranja shrink-0" />
                <span>381 594-9898</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Redes Sociales */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-dorado">
            Seguinos en Redes
          </h3>
          <div className="flex items-center gap-3">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Nueve Accesorios"
              className="flex items-center gap-2 bg-white/10 hover:bg-naranja text-blanco px-3.5 py-2 rounded-lg text-xs font-semibold transition"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <span>Instagram</span>
            </a>

            <a
              href="https://www.facebook.com/NueveTecnologia9/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Nueve Accesorios"
              className="flex items-center gap-2 bg-white/10 hover:bg-naranja text-blanco px-3.5 py-2 rounded-lg text-xs font-semibold transition"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
              <span>Facebook</span>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-blanco/50">
        <span>© {new Date().getFullYear()} Nueve. Accesorios — Todos los derechos reservados.</span>
        <span>San Miguel de Tucumán, Argentina</span>
      </div>
    </footer>
  );
};