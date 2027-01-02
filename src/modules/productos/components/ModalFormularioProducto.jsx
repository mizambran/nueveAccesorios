import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { X, Save, Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import Swal from "sweetalert2";
import { subirImagenCloudinary } from "../services/productosService";

export const ModalFormularioProducto = ({
  abierto,
  onClose,
  productoEditar,
  onGuardar,
  guardando,
}) => {
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const enOferta = watch("en_oferta");
  const imagenActual = watch("imagen");

  useEffect(() => {
    if (productoEditar) {
      reset({
        cod_articulo: productoEditar.cod_articulo,
        cod_fabricante: productoEditar.cod_fabricante || "",
        nombre: productoEditar.nombre || "",
        descripcion: productoEditar.descripcion || "",
        rubro: productoEditar.rubro || "",
        subrubro: productoEditar.subrubro || "",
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
        rubro: "",
        subrubro: "",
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

  const manejarSeleccionArchivo = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setSubiendoImagen(true);
    try {
      const urlSegura = await subirImagenCloudinary(archivo);
      setValue("imagen", urlSegura, { shouldDirty: true });
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Imagen subida a Cloudinary",
        showConfirmButton: false,
        timer: 1600,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al subir imagen",
        text: error.message,
        confirmButtonColor: "#F25C05",
      });
    } finally {
      setSubiendoImagen(false);
      e.target.value = "";
    }
  };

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
    <div className="fixed inset-0 z-50 bg-negro/60 flex items-center justify-center p-4">
      <div className="bg-blanco rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl ">
        <div className="flex items-center justify-between px-6 py-4 bg-negro text-blanco shrink-0">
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

        <form onSubmit={handleSubmit(procesarEnvio)} className="flex flex-col flex-1 min-h-0">
          <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Fila 1: Códigos y Rubros */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                Rubro *
              </label>
              <input
                type="text"
                placeholder="Ej: Celulares"
                {...register("rubro", { required: "El rubro es obligatorio" })}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.rubro && (
                <span className="text-xs text-red-600">{errors.rubro.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                Subrubro
              </label>
              <input
                type="text"
                placeholder="Ej: Módulos OLED"
                {...register("subrubro")}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
            </div>
          </div>

          {/* Nombre */}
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

          {/* Descripción */}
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

          {/* Precio y Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          </div>

          {/* Imagen con Cloudinary */}
          <div className="border border-black/15 rounded-xl p-3.5 space-y-2.5">
            <label className="block text-xs font-bold text-negro">
              Imagen del artículo
            </label>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="w-16 h-16 rounded-lg bg-gris-claro border border-black/10 flex items-center justify-center overflow-hidden shrink-0">
                {imagenActual ? (
                  <img
                    src={imagenActual}
                    alt="Vista previa"
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-negro/30" />
                )}
              </div>

              <div className="flex-1 w-full space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 bg-negro hover:bg-negro/85 text-blanco text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition">
                    {subiendoImagen ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-naranja" />
                        <span>Subiendo...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5 text-naranja" />
                        <span>Subir foto</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={subiendoImagen}
                      onChange={manejarSeleccionArchivo}
                      className="hidden"
                    />
                  </label>

                  {imagenActual && (
                    <button
                      type="button"
                      onClick={() => setValue("imagen", "")}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Quitar imagen
                    </button>
                  )}
                </div>

                {/* <input
                  type="url"
                  placeholder="O pegá una URL directa (https://res.cloudinary.com/...)"
                  {...register("imagen")}
                  className="w-full border border-black/15 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-naranja"
                /> */}
              </div>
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
              disabled={guardando || subiendoImagen}
              className="flex items-center gap-2 bg-naranja hover:bg-naranja-hover disabled:opacity-50 text-blanco font-bold px-5 py-2 rounded-lg text-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{guardando ? "Guardando..." : "Guardar"}</span>
            </button>
          </div>
          </div>
        </form>
      </div>
    </div>
  );
};