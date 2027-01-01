import { X, Package } from "lucide-react";

export const ModalDetalleProducto = ({ producto, onClose }) => {
  if (!producto) return null;

  return (
    <div className="fixed inset-0 z-50 bg-negro/60 flex items-center justify-center p-4">
      <div className="bg-blanco rounded-2xl max-w-lg w-full overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 bg-negro text-blanco">
          <span className="text-xs font-semibold uppercase tracking-wider text-dorado">
            Cód. Artículo: {producto.cod_articulo}
          </span>
          <button
            onClick={onClose}
            className="text-blanco/70 hover:text-blanco cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="h-56 bg-gris-claro rounded-xl flex items-center justify-center overflow-hidden">
            {producto.imagen ? (
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="w-full h-full object-contain p-4"
              />
            ) : (
              <Package className="w-16 h-16 text-negro/25" />
            )}
          </div>

          <div>
            <span className="text-xs font-medium text-negro/55 block">
              Rubro: {producto.rubro}
              {producto.subrubro && ` · Subrubro: ${producto.subrubro}`}
              {producto.cod_fabricante && ` · Cód. Fábrica: ${producto.cod_fabricante}`}
            </span>
            <h2 className="text-xl font-bold text-negro mt-1">
              {producto.nombre}
            </h2>
            <p className="text-sm text-negro/75 mt-2 leading-relaxed">
              {producto.descripcion || "Sin descripción adicional."}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-black/10">
            <div>
              <span className="text-xs text-negro/55 block">Precio unitario</span>
              <span className="text-2xl font-extrabold text-naranja">
                ${" "}
                {(producto.en_oferta && producto.precio_oferta
                  ? producto.precio_oferta
                  : producto.precio_venta
                ).toLocaleString("es-AR")}
              </span>
            </div>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                producto.stock > 0
                  ? "bg-gris-claro text-negro"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {producto.stock > 0
                ? `Stock disponible (${producto.stock})`
                : "Consultar stock"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};