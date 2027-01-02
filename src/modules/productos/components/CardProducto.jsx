import { useState } from "react";
import { ShoppingCart, Eye, Plus, Minus, Package } from "lucide-react";
import Swal from "sweetalert2";
import { useCarrito } from "../../carrito/context/CarritoContext";

export const CardProducto = ({ producto, onVerDetalle }) => {
  const [cantidad, setCantidad] = useState(1);
  const { agregarAlCarrito } = useCarrito();

  const precioFinal =
    producto.en_oferta && producto.precio_oferta
      ? producto.precio_oferta
      : producto.precio_venta;

  const manejarCantidadInput = (e) => {
    const valor = parseInt(e.target.value, 10);
    setCantidad(isNaN(valor) || valor < 1 ? 1 : valor);
  };

  const manejarAgregar = () => {
    agregarAlCarrito({ ...producto, precio_venta: precioFinal }, cantidad);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: `Agregado: ${cantidad}x ${producto.nombre}`,
      showConfirmButton: false,
      timer: 1800,
    });
    setCantidad(1);
  };

  return (
    <article className="bg-blanco border border-black/10 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
      <div>
        {/* Imagen + Badge Oferta */}
        <div className="relative h-48 bg-gris-claro flex items-center justify-center overflow-hidden">
          {producto.en_oferta && (
            <span className="absolute top-2.5 right-2.5 bg-dorado text-negro text-xs font-bold px-2.5 py-0.5 rounded-full shadow-xs">
              Oferta
            </span>
          )}

          {producto.imagen ? (
            <img
              src={producto.imagen}
              alt={producto.nombre}
              className="w-full h-full object-contain p-3"
              loading="lazy"
            />
          ) : (
            <Package className="w-12 h-12 text-negro/25" />
          )}
        </div>

        {/* Info principal */}
        <div className="p-4">
          {/* <span className="text-[11px] font-medium text-negro/50 uppercase tracking-wider block truncate">
            Cód. {producto.cod_articulo} · {producto.rubro}
            {producto.subrubro ? ` / ${producto.subrubro}` : ""}
          </span> */}
          <h3 className="font-bold text-negro text-base leading-snug mt-1 line-clamp-2">
            {producto.nombre}
          </h3>
          <p className="text-xs text-negro/65 mt-1.5 line-clamp-2">
            {producto.descripcion}
          </p>
        </div>
      </div>

      {/* Precio + Selector de cantidad + Acciones */}
      <div className="px-4 pb-4 pt-2 border-t border-black/5">
        <div className="mb-3">
          {producto.en_oferta && producto.precio_oferta && (
            <span className="block text-xs text-negro/45 line-through">
              $ {producto.precio_venta.toLocaleString("es-AR")}
            </span>
          )}
          <span className="text-xl font-extrabold text-naranja">
            $ {precioFinal.toLocaleString("es-AR")}
          </span>
        </div>

        {/* Selector de cantidad */}
        <div className="flex items-center justify-between bg-gris-claro rounded-lg p-1 mb-2.5">
          <button
            type="button"
            onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-blanco text-negro transition cursor-pointer"
            aria-label="Restar cantidad"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="number"
            min="1"
            value={cantidad}
            onChange={manejarCantidadInput}
            className="w-14 text-center bg-transparent text-sm font-bold text-negro focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCantidad((prev) => prev + 1)}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-blanco text-negro transition cursor-pointer"
            aria-label="Sumar cantidad"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Botones Agregar y Ver más */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={manejarAgregar}
            className="flex items-center justify-center gap-1.5 bg-naranja hover:bg-naranja-hover text-blanco text-xs font-semibold py-2.5 px-3 rounded-lg transition cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Agregar</span>
          </button>
          <button
            type="button"
            onClick={() => onVerDetalle(producto)}
            className="flex items-center justify-center gap-1.5 bg-negro hover:bg-negro/85 text-blanco text-xs font-semibold py-2.5 px-3 rounded-lg transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Ver más</span>
          </button>
        </div>
      </div>
    </article>
  );
};