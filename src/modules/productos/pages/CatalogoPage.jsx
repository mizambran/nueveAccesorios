import { useState, useEffect, useMemo } from "react";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { obtenerProductos } from "../services/productosService";
import { FiltrosCatalogo } from "../components/FiltrosCatalogo";
import { CardProducto } from "../components/CardProducto";
import { ModalDetalleProducto } from "../components/ModalDetalleProducto";

const PRODUCTOS_POR_PAGINA = 16;

export const CatalogoPage = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState("relevantes");
  const [paginaActual, setPaginaActual] = useState(1);
  const [mostrarFiltrosMobile, setMostrarFiltrosMobile] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const [filtros, setFiltros] = useState({
    soloOferta: false,
    rubros: [],
    subrubros: [],
    precioMin: "",
    precioMax: "",
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await obtenerProductos();
        setProductos(Array.isArray(data) ? data : []);
      } catch {
        setProductos([]);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  // Conteo dinámico de Rubros activos
  const rubrosConConteo = useMemo(() => {
    const mapa = {};
    productos.forEach((p) => {
      if (p.activo === false || !p.rubro) return;
      mapa[p.rubro] = (mapa[p.rubro] || 0) + 1;
    });
    return Object.entries(mapa)
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [productos]);

  // Conteo dinámico de Subrubros (acotado a los rubros seleccionados si hay alguno tildado)
  const subrubrosConConteo = useMemo(() => {
    const mapa = {};
    productos.forEach((p) => {
      if (p.activo === false || !p.subrubro) return;
      if (filtros.rubros.length > 0 && !filtros.rubros.includes(p.rubro)) {
        return;
      }
      mapa[p.subrubro] = (mapa[p.subrubro] || 0) + 1;
    });
    return Object.entries(mapa)
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [productos, filtros.rubros]);

  // Filtrado y ordenamiento
  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const subrubrosValidos = filtros.subrubros.filter((s) =>
      subrubrosConConteo.some((item) => item.nombre === s)
    );

    const filtrados = productos.filter((p) => {
      if (p.activo === false) return false;
      if (filtros.soloOferta && !p.en_oferta) return false;
      if (filtros.rubros.length > 0 && !filtros.rubros.includes(p.rubro)) {
        return false;
      }
      if (
        subrubrosValidos.length > 0 &&
        !subrubrosValidos.includes(p.subrubro)
      ) {
        return false;
      }

      const precioEfectivo =
        p.en_oferta && p.precio_oferta ? p.precio_oferta : p.precio_venta;
      if (filtros.precioMin !== "" && precioEfectivo < Number(filtros.precioMin)) {
        return false;
      }
      if (filtros.precioMax !== "" && precioEfectivo > Number(filtros.precioMax)) {
        return false;
      }

      if (termino) {
        const coincideTexto =
          p.nombre?.toLowerCase().includes(termino) ||
          p.descripcion?.toLowerCase().includes(termino) ||
          p.rubro?.toLowerCase().includes(termino) ||
          p.subrubro?.toLowerCase().includes(termino) ||
          String(p.cod_articulo).includes(termino) ||
          p.cod_fabricante?.toLowerCase().includes(termino);
        if (!coincideTexto) return false;
      }

      return true;
    });

    return [...filtrados].sort((a, b) => {
      const precioA = a.en_oferta && a.precio_oferta ? a.precio_oferta : a.precio_venta;
      const precioB = b.en_oferta && b.precio_oferta ? b.precio_oferta : b.precio_venta;
      if (orden === "menor_precio") return precioA - precioB;
      if (orden === "mayor_precio") return precioB - precioA;
      if (orden === "alfabetico") return a.nombre.localeCompare(b.nombre);
      return 0;
    });
  }, [productos, busqueda, filtros, orden, subrubrosConConteo]);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, filtros, orden]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA)
  );
  const inicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
  const productosPaginados = productosFiltrados.slice(
    inicio,
    inicio + PRODUCTOS_POR_PAGINA
  );

  const limpiarFiltros = () => {
    setFiltros({
      soloOferta: false,
      rubros: [],
      subrubros: [],
      precioMin: "",
      precioMax: "",
    });
    setBusqueda("");
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-6">
      {/* Encabezado + Buscador + Orden */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-black/10">
        <div>
          <h1 className="text-2xl font-extrabold text-negro">Catálogo</h1>
          <p className="text-xs text-negro/60 mt-0.5">
            Mostrando {productosPaginados.length} de {productosFiltrados.length} productos
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-negro/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre, rubro, subrubro o código..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-black/15 rounded-lg text-sm focus:outline-none focus:border-naranja"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMostrarFiltrosMobile((prev) => !prev)}
              className="lg:hidden flex items-center justify-center gap-1.5 px-3 py-2 border border-black/15 rounded-lg text-sm font-medium bg-gris-claro"
            >
              <SlidersHorizontal className="w-4 h-4 text-naranja" />
              <span>Filtros</span>
            </button>

            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
              className="border border-black/15 rounded-lg px-3 py-2 text-sm bg-blanco focus:outline-none focus:border-naranja"
            >
              <option value="relevantes">Más relevantes</option>
              <option value="menor_precio">Menor precio</option>
              <option value="mayor_precio">Mayor precio</option>
              <option value="alfabetico">Nombre (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Contenido: Sidebar + Grilla */}
      <div className="flex flex-col lg:flex-row gap-6 mt-6">
        <div
          className={`lg:w-64 shrink-0 ${
            mostrarFiltrosMobile ? "block" : "hidden lg:block"
          }`}
        >
          <FiltrosCatalogo
            rubrosConConteo={rubrosConConteo}
            subrubrosConConteo={subrubrosConConteo}
            filtros={filtros}
            setFiltros={setFiltros}
            limpiarFiltros={limpiarFiltros}
          />
        </div>

        <div className="flex-1">
          {cargando ? (
            <p className="text-center py-16 text-sm text-negro/60">
              Cargando catálogo...
            </p>
          ) : productosPaginados.length === 0 ? (
            <div className="bg-gris-claro rounded-xl p-10 text-center">
              <p className="font-semibold text-negro">
                No encontramos productos con esos filtros.
              </p>
              <button
                type="button"
                onClick={limpiarFiltros}
                className="mt-3 text-sm font-semibold text-naranja hover:underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {productosPaginados.map((producto) => (
                  <CardProducto
                    key={producto._id || producto.cod_articulo}
                    producto={producto}
                    onVerDetalle={setProductoSeleccionado}
                  />
                ))}
              </div>

              {/* Paginación */}
              {totalPaginas > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    type="button"
                    disabled={paginaActual === 1}
                    onClick={() => setPaginaActual((p) => p - 1)}
                    className="p-2 rounded-lg border border-black/15 disabled:opacity-40 hover:border-naranja cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPaginaActual(num)}
                      className={`w-9 h-9 rounded-lg text-sm font-semibold transition cursor-pointer ${
                        paginaActual === num
                          ? "bg-naranja text-blanco"
                          : "border border-black/15 text-negro hover:border-naranja"
                      }`}
                    >
                      {num}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={paginaActual === totalPaginas}
                    onClick={() => setPaginaActual((p) => p + 1)}
                    className="p-2 rounded-lg border border-black/15 disabled:opacity-40 hover:border-naranja cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ModalDetalleProducto
        producto={productoSeleccionado}
        onClose={() => setProductoSeleccionado(null)}
      />
    </section>
  );
};