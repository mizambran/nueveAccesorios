import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ShoppingBag, Send, ArrowLeft } from "lucide-react";
import { useCarrito } from "../context/CarritoContext";
import { useAuth } from "../../usuarios/context/AuthContext";

export const CarritoPage = () => {
  const {
    items,
    actualizarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    totalPrecio,
    generarUrlWhatsApp,
  } = useCarrito();
  const { configuracion } = useAuth();

  const vendedoresActivos = (configuracion?.vendedores || []).filter((v) => v.activo);
  const [telefonoDestino, setTelefonoDestino] = useState("");

  const numeroFinal =
    telefonoDestino ||
    vendedoresActivos[0]?.whatsapp ||
    configuracion?.whatsappGeneral?.numero ||
    "5493810000000";

  const enviarPedido = () => {
    const url = generarUrlWhatsApp(
      numeroFinal,
      configuracion?.whatsappGeneral?.mensaje
    );
    window.open(url, "_blank");
  };

  if (items.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-negro/30 mx-auto" />
        <h1 className="text-xl font-extrabold text-negro">Tu carrito está vacío</h1>
        <p className="text-sm text-negro/60">
          Agregá repuestos o accesorios desde el catálogo para armar tu pedido.
        </p>
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-2 bg-naranja hover:bg-naranja-hover text-blanco text-sm font-semibold px-5 py-2.5 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ir al Catálogo</span>
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between border-b border-black/10 pb-4">
        <h1 className="text-2xl font-extrabold text-negro">Tu Pedido</h1>
        <button
          onClick={vaciarCarrito}
          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
        >
          Vaciar carrito
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div
              key={item.cod_articulo}
              className="bg-blanco border border-black/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <span className="text-[11px] text-negro/50">
                  Cód. {item.cod_articulo}
                </span>
                <h3 className="font-bold text-sm text-negro">{item.nombre}</h3>
                <span className="text-xs text-negro/65">
                  Unitario: $ {item.precio_venta.toLocaleString("es-AR")}
                </span>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <input
                  type="number"
                  min="1"
                  value={item.cantidad}
                  onChange={(e) =>
                    actualizarCantidad(item.cod_articulo, e.target.value)
                  }
                  className="w-16 border border-black/15 rounded-lg px-2 py-1 text-center text-sm font-bold"
                />

                <span className="font-extrabold text-naranja text-sm w-28 text-right">
                  $ {(item.precio_venta * item.cantidad).toLocaleString("es-AR")}
                </span>

                <button
                  onClick={() => eliminarDelCarrito(item.cod_articulo)}
                  className="text-negro/40 hover:text-red-600 transition cursor-pointer"
                  aria-label="Eliminar producto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen y envío */}
        <div className="bg-gris-claro rounded-2xl p-5 h-fit space-y-4">
          <h2 className="font-extrabold text-base text-negro">Resumen del pedido</h2>

          {vendedoresActivos.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-negro/70 mb-1">
                Elegí un vendedor para atenderte
              </label>
              <select
                value={numeroFinal}
                onChange={(e) => setTelefonoDestino(e.target.value)}
                className="w-full bg-blanco border border-black/15 rounded-lg px-3 py-2 text-sm"
              >
                {vendedoresActivos.map((v) => (
                  <option key={v.whatsapp} value={v.whatsapp}>
                    {v.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-black/10">
            <span className="text-sm font-semibold text-negro/75">Total estimado</span>
            <span className="text-2xl font-extrabold text-naranja">
              $ {totalPrecio.toLocaleString("es-AR")}
            </span>
          </div>

          <button
            type="button"
            onClick={enviarPedido}
            className="w-full flex items-center justify-center gap-2 bg-naranja hover:bg-naranja-hover text-blanco font-bold py-3 rounded-xl text-sm transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Enviar pedido por WhatsApp</span>
          </button>
        </div>
      </div>
    </section>
  );
};