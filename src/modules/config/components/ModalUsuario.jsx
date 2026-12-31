import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { X, Save } from "lucide-react";

export const ModalUsuario = ({
  abierto,
  onClose,
  usuarioEditar,
  onGuardar,
  guardando,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (usuarioEditar) {
      reset({
        nombre: usuarioEditar.nombre || "",
        email: usuarioEditar.email || "",
        celular: usuarioEditar.celular || "",
        rol: usuarioEditar.rol || "Ventas",
        activo: usuarioEditar.activo !== false,
        password: "",
      });
    } else {
      reset({
        nombre: "",
        email: "",
        celular: "",
        rol: "Ventas",
        activo: true,
        password: "",
      });
    }
  }, [usuarioEditar, abierto, reset]);

  if (!abierto) return null;

  const enviar = (datos) => {
    const payload = { ...datos };
    // Si está editando y dejó la contraseña vacía, no la enviamos para conservar la actual
    if (usuarioEditar && !payload.password?.trim()) {
      delete payload.password;
    }
    onGuardar(payload);
  };

  return (
    <div className="fixed inset-0 z-50 bg-negro/60 flex items-center justify-center p-4">
      <div className="bg-blanco rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 bg-negro text-blanco">
          <h2 className="font-bold text-base">
            {usuarioEditar ? "Editar Usuario" : "Nuevo Usuario del Sistema"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-blanco/70 hover:text-blanco cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(enviar)} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-negro mb-1">
              Nombre / Empresa *
            </label>
            <input
              type="text"
              placeholder="Ej: Gonzalo Ventas"
              {...register("nombre", { required: "El nombre es obligatorio" })}
              className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
            />
            {errors.nombre && (
              <span className="text-xs text-red-600">{errors.nombre.message}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-negro mb-1">Email *</label>
            <input
              type="email"
              placeholder="ventas@nueveaccesorios.com"
              {...register("email", { required: "El email es obligatorio" })}
              className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
            />
            {errors.email && (
              <span className="text-xs text-red-600">{errors.email.message}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-negro mb-1">Celular</label>
              <input
                type="text"
                placeholder="549381..."
                {...register("celular")}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-negro mb-1">Rol *</label>
              <select
                {...register("rol")}
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm bg-blanco focus:outline-none focus:border-naranja"
              >
                <option value="Ventas">Ventas</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-negro mb-1">
              {usuarioEditar
                ? "Nueva Contraseña (dejar vacío para mantener)"
                : "Contraseña *"}
            </label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("password", {
                required: usuarioEditar ? false : "Ingresá una contraseña",
                minLength: { value: 6, message: "Mínimo 6 caracteres" },
              })}
              className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-naranja"
            />
            {errors.password && (
              <span className="text-xs text-red-600">{errors.password.message}</span>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              {...register("activo")}
              className="accent-naranja w-4 h-4"
            />
            <span>Usuario activo (puede iniciar sesión)</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-black/15 text-sm font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="flex items-center gap-2 bg-naranja hover:bg-naranja-hover disabled:opacity-50 text-blanco font-bold px-5 py-2 rounded-lg text-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{guardando ? "Guardando..." : "Guardar"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};