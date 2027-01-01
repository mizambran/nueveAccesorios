import { useForm } from "react-hook-form";
import { Star, CheckCircle2, Store, Send } from "lucide-react";
import { useAuth } from "../../usuarios/context/AuthContext";

export const MayoristaPage = () => {
  const { configuracion } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (datos) => {
    const telefono = String(
      configuracion?.whatsappMayorista?.numero || "5493810000000"
    ).replace(/\D/g, "");

    const saludo =
      configuracion?.whatsappMayorista?.mensaje ||
      "¡Hola! Quiero postularme como revendedor:";

    const texto = [
      saludo,
      "",
      `*Empresa / Comercio:* ${datos.empresa}`,
      `*Nombre y Apellido:* ${datos.nombre}`,
      `*Celular:* ${datos.celular}`,
      `*Email:* ${datos.email}`,
      datos.infoAdicional ? `*Info adicional:* ${datos.infoAdicional}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(`https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`, "_blank");
  };

  return (
    <section className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      {/* Encabezado */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-2xl md:text-3xl font-extrabold text-negro flex items-center justify-center gap-2">
          {/* <Star className="w-7 h-7 text-dorado fill-dorado shrink-0" /> */}
          <span>¿Querés ser revendedor oficial?</span>
        </h1>
        <p className="text-sm text-negro/65">
          Si tenés un comercio, taller técnico o emprendimiento y querés sumar productos
          de alta rotación, completá la solicitud para acceder a listas de precios exclusivas.
        </p>
      </div>

      {/* Bloque negro: Cómo funciona + Beneficios exclusivos */}
      <div className="bg-negro text-blanco rounded-2xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <h2 className="text-xl font-bold">¿Cómo funciona?</h2>
          <ol className="space-y-3 text-sm text-blanco/85">
            <li>
              <strong className="text-blanco">1. Completá el formulario</strong> de esta
              página y envianos tu solicitud directa por WhatsApp.
            </li>
            <li>
              <strong className="text-blanco">2. Evaluamos tu comercio</strong> para
              validar tu zona y rubro.
            </li>
            <li>
              <strong className="text-blanco">3. Activamos tu cuenta mayorista</strong>{" "}
              para que compres con precios diferenciales.
            </li>
          </ol>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-dorado">
            Beneficios exclusivos
          </h3>
          <ul className="space-y-2.5 text-sm text-blanco/90">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-dorado shrink-0 mt-0.5" />
              <span>Precios mayoristas oficiales y descuentos por volumen</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-dorado shrink-0 mt-0.5" />
              <span>Acceso completo al catálogo de productos disponibles</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-dorado shrink-0 mt-0.5" />
              <span>Atención personalizada directa por WhatsApp</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-dorado shrink-0 mt-0.5" />
              <span>Prioridad en reposición y nuevos lanzamientos</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Requisitos */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold uppercase text-negro">Requisitos</h2>
          <p className="text-xs text-negro/60">
            Para formar parte de nuestra red de revendedores te pedimos cumplir con los
            siguientes puntos:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gris-claro rounded-xl p-5 space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-negro/50">
              Requisito 1
            </span>
            <p className="text-sm text-negro/85">
              Contar con un <strong>punto de venta físico o digital</strong> activo.
            </p>
          </div>
          <div className="bg-gris-claro rounded-xl p-5 space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-negro/50">
              Requisito 2
            </span>
            <p className="text-sm text-negro/85">
              Cumplir con un <strong>pedido mínimo inicial</strong> o reposición periódica.
            </p>
          </div>
          <div className="bg-gris-claro rounded-xl p-5 space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-negro/50">
              Requisito 3
            </span>
            <p className="text-sm text-negro/85">
              Representar la marca <strong>con compromiso y profesionalismo</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Formulario de Postulación */}
      <div className="max-w-2xl mx-auto bg-blanco border border-black/10 rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-negro text-blanco px-6 py-4 flex items-center gap-2.5">
          <Store className="w-5 h-5 text-naranja" />
          <h2 className="font-bold text-base">Completá tus datos para postularte</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                Empresa / Comercio *
              </label>
              <input
                type="text"
                placeholder="Ej: Servicio Técnico Norte"
                {...register("empresa", { required: "Este campo es obligatorio" })}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.empresa && (
                <span className="text-xs text-red-600">{errors.empresa.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">
                Nombre y Apellido *
              </label>
              <input
                type="text"
                placeholder="Ej: Juan Pérez"
                {...register("nombre", { required: "Este campo es obligatorio" })}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.nombre && (
                <span className="text-xs text-red-600">{errors.nombre.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">Celular *</label>
              <input
                type="tel"
                placeholder="Ej: 381 555-4433"
                {...register("celular", { required: "Ingresá un celular de contacto" })}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.celular && (
                <span className="text-xs text-red-600">{errors.celular.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">Email *</label>
              <input
                type="email"
                placeholder="contacto@tuempresa.com"
                {...register("email", { required: "Ingresá un email válido" })}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
              {errors.email && (
                <span className="text-xs text-red-600">{errors.email.message}</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-negro mb-1">
              Información adicional <span className="text-negro/45 font-normal">(Opcional)</span>
            </label>
            <textarea
              rows="3"
              placeholder="Contanos en qué ciudad estás, qué rubro trabajás o qué productos te interesan..."
              {...register("infoAdicional")}
              className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-naranja hover:bg-naranja-hover text-blanco font-bold py-3 rounded-xl text-sm transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Enviar solicitud por WhatsApp</span>
          </button>
        </form>
      </div>
    </section>
  );
};