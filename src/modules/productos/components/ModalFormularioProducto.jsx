import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { X, Save } from "lucide-react";

export const ModalFormularioProducto = ({
  abierto,
  onClose,
  productoEditar,
  onGuardar,
  guardando,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();

  const enOferta = watch("en_oferta");

  useEffect(() => {
    if (productoEditar) {
      reset({
        cod_articulo: productoEditar.cod_articulo,
        cod_fabricante: productoEditar.cod_fabricante || "",
        nombre: productoEditar.nombre || "",
        descripcion: productoEditar.descripcion || "",
        categoria: productoEditar.categoria || "",
        precio_venta: productoEditar.precio_venta,
        stock: productoEditar.stock ?? 0,
        imagen: productoEditar.imagen || "",
        en_oferta: Boolean(productoEditar.en_oferta),
        precio_oferta: productoEditar.precio_oferta || "",
        activo: productoEditar.activo !== false,
      });
    } else {
      reset({
        cod_articulo: "",
        cod_fabricante: "",
        nombre: "",
        descripcion: "",
        categoria: "",
        precio_venta: "",
        stock: 0,
        imagen: "",
        en_oferta: false,
        precio_oferta: "",
        activo: true,
      });
    }
  }, [productoEditar, abierto, reset]);

  if (!abierto) return null;

  const procesarEnvio = (datos) => {
    const payload = {
      ...datos,
      cod_articulo: Number(datos.cod_articulo),
      precio_venta: Number(datos.precio_venta),
      stock: Number(datos.stock) || 0,
      precio_oferta:
        datos.en_oferta && datos.precio_oferta ? Number(datos.precio_oferta) : null,
    };
    onGuardar(payload);
  };

  return (
    <div className="fixed inset-0 z-50 bg-negro/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-blanco rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl my-8">
        <div className="flex items-center justify-between px-6 py-4 bg-negro text-blanco">
          <h2 className="font-bold text-base">
            {productoEditar
              ? `Editar Artículo #${productoEditar.cod_articulo}`
              : "Nuevo Artículo"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-blanco/70 hover:text-blanco cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(procesarEnvio)} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                Cód. Artículo (Numérico) *
              </label>
              <input
                type="number"
                step="1"
                disabled={Boolean(productoEditar)}
                placeholder="Ej: 1050"
                {...register("cod_articulo", {
                  required: "Obligatorio",
                  min: { value: 1, message: "Debe ser mayor a 0" },
                  validate: (v) =>
                    Number.isInteger(Number(v)) || "Solo números enteros",
                })}
                className="w-full border border-black/15 disabled:bg-gris-claro rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.cod_articulo && (
                <span className="text-xs text-red-600">
                  {errors.cod_articulo.message}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                Cód. Fabricante
              </label>
              <input
                type="text"
                placeholder="Ej: SAM-A54-OLED"
                {...register("cod_fabricante")}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                Categoría *
              </label>
              <input
                type="text"
                placeholder="Ej: Módulos"
                {...register("categoria", { required: "Obligatoria" })}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.categoria && (
                <span className="text-xs text-red-600">
                  {errors.categoria.message}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-negro mb-1">
              Nombre del producto *
            </label>
            <input
              type="text"
              placeholder="Ej: Módulo Samsung Galaxy A54 OLED con marco"
              {...register("nombre", { required: "El nombre es obligatorio" })}
              className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
            />
            {errors.nombre && (
              <span className="text-xs text-red-600">{errors.nombre.message}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-negro mb-1">
              Descripción
            </label>
            <textarea
              rows="2"
              placeholder="Detalle técnico, compatibilidad o garantía..."
              {...register("descripcion")}
              className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                Precio Venta ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register("precio_venta", {
                  required: "Obligatorio",
                  min: { value: 0, message: "No puede ser negativo" },
                })}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.precio_venta && (
                <span className="text-xs text-red-600">
                  {errors.precio_venta.message}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">Stock</label>
              <input
                type="number"
                min="0"
                {...register("stock")}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                URL de Imagen
              </label>
              <input
                type="url"
                placeholder="https://..."
                {...register("imagen")}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
            </div>
          </div>

          {/* Oferta y Estado */}
          <div className="bg-gris-claro rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  {...register("en_oferta")}
                  className="accent-naranja w-4 h-4"
                />
                <span>En Oferta</span>
              </label>

              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  {...register("activo")}
                  className="accent-naranja w-4 h-4"
                />
                <span>Visible en catálogo</span>
              </label>
            </div>

            {enOferta && (
              <div className="sm:w-48">
                <label className="block text-[11px] font-bold text-negro mb-1">
                  Precio Oferta ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  {...register("precio_oferta", {
                    required: enOferta ? "Ingresá el precio promocional" : false,
                  })}
                  className="w-full bg-blanco border border-black/15 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-naranja"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-black/15 text-sm font-medium hover:bg-gris-claro cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="flex items-center gap-2 bg-naranja hover:bg-naranja-hover disabled:opacity-50 text-blanco font-bold px-5 py-2 rounded-lg text-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{guardando ? "Guardando..." : "Guardar Artículo"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};