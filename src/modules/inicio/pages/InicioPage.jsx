import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Banknote,
  Truck,
  Flame,
} from "lucide-react";
import { obtenerProductos } from "../../productos/services/productosService";
import { CardProducto } from "../../productos/components/CardProducto";
import { ModalDetalleProducto } from "../../productos/components/ModalDetalleProducto";

const SLIDES = [
  {
    etiqueta: "Repuestos y Módulos",
    titulo: "Módulos y pantallas originales para celulares",
    descripcion:
      "Stock permanente en displays OLED, Incell, baterías y pines de carga para servicio técnico.",
    imagen:
      "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=80",
  },
  {
    etiqueta: "Electrodomésticos y Hogar",
    titulo: "Repuestos y accesorios de alta rotación",
    descripcion:
      "Armá tu pedido online en segundos y envialo directo por WhatsApp a nuestro equipo.",
    imagen:
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
  },
];

export const InicioPage = () => {
  const [slideActual, setSlideActual] = useState(0);
  const [ofertas, setOfertas] = useState([]);
  const [productoDetalle, setProductoDetalle] = useState(null);

  useEffect(() => {
    const cargarOfertas = async () => {
      try {
        const data = await obtenerProductos();
        const soloOfertas = (Array.isArray(data) ? data : []).filter(
          (p) => p.en_oferta && p.activo !== false
        );
        setOfertas(soloOfertas.slice(0, 8));
      } catch {
        setOfertas([]);
      }
    };
    cargarOfertas();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideActual((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[slideActual];

  return (
    <div className="space-y-12">
      {/* HERO SLIDER */}
      <section className="bg-negro text-blanco">
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-16 grid grid-cols-1 md:grid-cols-2 items-center gap-8 relative">
          <div className="space-y-4">
            <span className="inline-block bg-naranja/20 text-dorado border border-dorado/30 text-xs font-bold px-3 py-1 rounded-full">
              {slide.etiqueta}
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
              {slide.titulo}
            </h1>
            <p className="text-sm md:text-base text-blanco/75 max-w-lg">
              {slide.descripcion}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/catalogo"
                className="inline-flex items-center gap-2 bg-naranja hover:bg-naranja-hover text-blanco font-semibold px-6 py-3 rounded-xl text-sm transition"
              >
                <span>Ver Catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/mayorista"
                className="inline-flex items-center gap-2 border border-white/20 hover:border-dorado hover:text-dorado text-blanco font-semibold px-5 py-3 rounded-xl text-sm transition"
              >
                <span>Revendedor</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden bg-white/5 border border-white/10">
            <img
              src={slide.imagen}
              alt={slide.titulo}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Controles del slider */}
          <div className="md:col-span-2 flex items-center justify-between pt-2">
            <div className="flex gap-2">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSlideActual(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slideActual === idx ? "w-8 bg-naranja" : "w-2 bg-white/30"
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setSlideActual((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
                }
                className="p-2 rounded-lg border border-white/15 hover:border-naranja transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSlideActual((prev) => (prev + 1) % SLIDES.length)}
                className="p-2 rounded-lg border border-white/15 hover:border-naranja transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* OPCIONES DE PAGO Y ENVÍO */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gris-claro rounded-xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-negro text-dorado flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-negro">Efectivo y Transferencia</h3>
              <p className="text-xs text-negro/65 mt-0.5">
                Pagos al contado y transferencias inmediatas.
              </p>
            </div>
          </div>

          <div className="bg-gris-claro rounded-xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-negro text-dorado flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-negro">Tarjetas de Débito y Crédito</h3>
              <p className="text-xs text-negro/65 mt-0.5">
                Consultá planes y promociones vigentes al cerrar tu pedido.
              </p>
            </div>
          </div>

          <div className="bg-gris-claro rounded-xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-negro text-dorado flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-negro">Retiro y Envíos</h3>
              <p className="text-xs text-negro/65 mt-0.5">
                Retiro rápido en local o coordinación de envío por WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OFERTAS DESTACADAS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-naranja" />
            <h2 className="text-xl font-extrabold text-negro">Ofertas Destacadas</h2>
          </div>
          <Link
            to="/catalogo"
            className="text-xs font-bold text-naranja hover:underline flex items-center gap-1"
          >
            <span>Ver todo el catálogo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {ofertas.length === 0 ? (
          <div className="bg-gris-claro rounded-xl p-8 text-center text-sm text-negro/60">
            Explorá todos nuestros repuestos y accesorios disponibles en el{" "}
            <Link to="/catalogo" className="text-naranja font-bold underline">
              Catálogo completo
            </Link>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ofertas.map((producto) => (
              <CardProducto
                key={producto._id || producto.cod_articulo}
                producto={producto}
                onVerDetalle={setProductoDetalle}
              />
            ))}
          </div>
        )}
      </section>

      <ModalDetalleProducto
        producto={productoDetalle}
        onClose={() => setProductoDetalle(null)}
      />
    </div>
  );
};