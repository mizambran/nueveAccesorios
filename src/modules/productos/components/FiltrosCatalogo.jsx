import { Filter, RotateCcw } from "lucide-react";

export const FiltrosCatalogo = ({
  rubrosConConteo,
  subrubrosConConteo,
  filtros,
  setFiltros,
  limpiarFiltros,
}) => {
  const alternarItem = (campo, valor) => {
    setFiltros((prev) => {
      const existe = prev[campo].includes(valor);
      return {
        ...prev,
        [campo]: existe
          ? prev[campo].filter((item) => item !== valor)
          : [...prev[campo], valor],
      };
    });
  };

  return (
    <aside className="bg-blanco border border-black/10 rounded-xl p-4 space-y-6">
      <div className="flex items-center justify-between border-b border-black/10 pb-3">
        <div className="flex items-center gap-2 font-bold text-sm text-negro">
          <Filter className="w-4 h-4 text-naranja" />
          <span>Filtrar por</span>
        </div>
        <button
          type="button"
          onClick={limpiarFiltros}
          className="flex items-center gap-1 text-xs text-negro/60 hover:text-naranja transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpiar</span>
        </button>
      </div>

      {/* Switch Solo en Oferta */}
      <label className="flex items-center justify-between cursor-pointer select-none">
        <span className="text-sm font-medium text-negro">Solo en Oferta</span>
        <input
          type="checkbox"
          checked={filtros.soloOferta}
          onChange={(e) =>
            setFiltros((prev) => ({ ...prev, soloOferta: e.target.checked }))
          }
          className="sr-only peer"
        />
        <div className="w-10 h-5 bg-gris-claro border border-black/15 rounded-full peer peer-checked:bg-naranja relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-blanco after:border after:border-black/20 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
      </label>

      {/* Rubros */}
      {rubrosConConteo.length > 0 && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-negro/60 mb-3">
            Rubro
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {rubrosConConteo.map(({ nombre, cantidad }) => (
              <label
                key={nombre}
                className="flex items-center gap-2.5 text-sm text-negro/85 cursor-pointer hover:text-negro"
              >
                <input
                  type="checkbox"
                  checked={filtros.rubros.includes(nombre)}
                  onChange={() => alternarItem("rubros", nombre)}
                  className="rounded border-black/30 accent-naranja w-4 h-4"
                />
                <span>
                  {nombre}{" "}
                  <span className="text-negro/45 text-xs">({cantidad})</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Subrubros */}
      {subrubrosConConteo.length > 0 && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-negro/60 mb-3">
            Subrubro
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {subrubrosConConteo.map(({ nombre, cantidad }) => (
              <label
                key={nombre}
                className="flex items-center gap-2.5 text-sm text-negro/85 cursor-pointer hover:text-negro"
              >
                <input
                  type="checkbox"
                  checked={filtros.subrubros.includes(nombre)}
                  onChange={() => alternarItem("subrubros", nombre)}
                  className="rounded border-black/30 accent-naranja w-4 h-4"
                />
                <span>
                  {nombre}{" "}
                  <span className="text-negro/45 text-xs">({cantidad})</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Rango de Precio */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-negro/60 mb-3">
          Precio
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-negro/60 mb-1">Desde</label>
            <input
              type="number"
              min="0"
              placeholder="$ 0"
              value={filtros.precioMin}
              onChange={(e) =>
                setFiltros((prev) => ({ ...prev, precioMin: e.target.value }))
              }
              className="w-full border border-black/15 rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:border-naranja"
            />
          </div>
          <div>
            <label className="block text-[11px] text-negro/60 mb-1">Hasta</label>
            <input
              type="number"
              min="0"
              placeholder="$ Máx"
              value={filtros.precioMax}
              onChange={(e) =>
                setFiltros((prev) => ({ ...prev, precioMax: e.target.value }))
              }
              className="w-full border border-black/15 rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:border-naranja"
            />
          </div>
        </div>
      </div>
    </aside>
  );
};