import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { LogIn, Lock, Mail, Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import { loginUsuario } from "../services/usuariosService";
import { useAuth } from "../context/AuthContext";

export const LoginPage = () => {
  const [cargando, setCargando] = useState(false);
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (datos) => {
    setCargando(true);
    try {
      const respuesta = await loginUsuario(datos);
      iniciarSesion(respuesta.usuario, respuesta.token);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Bienvenido, ${respuesta.usuario.nombre}`,
        showConfirmButton: false,
        timer: 1800,
      });

      navigate("/admin/productos");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo iniciar sesión",
        text: error.message || "Verificá tu email y contraseña.",
        confirmButtonColor: "#F25C05",
      });
    } finally {
      setCargando(false);
    }
  };
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const verPassword = () => {
    setMostrarPassword(!mostrarPassword);
  };

  return (
    <section className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-blanco border border-black/10 rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-negro text-blanco px-6 py-5">
          <span className="text-xs font-bold uppercase tracking-wider text-dorado">
            Acceso Interno
          </span>
          <h1 className="text-xl font-extrabold mt-0.5">Nueve Tecno</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-negro mb-1">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-negro/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="ejemplo@gmail.com"
                {...register("email", { required: "Ingresá tu email" })}
                className="w-full pl-9 pr-3 py-2.5 border border-black/15 rounded-lg text-sm focus:outline-none focus:border-naranja"
              />
            </div>
            {errors.email && (
              <span className="text-xs text-red-600">
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-negro mb-1">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-negro/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={mostrarPassword ? "text" : "password"}
                placeholder="••••••••"
                {...register("password", { required: "Ingresá tu contraseña" })}
                className="w-full pl-9 pr-10 py-2.5 border border-black/15 rounded-lg text-sm focus:outline-none focus:border-naranja"
              />
              <button
                type="button"
                onClick={verPassword}
                className="text-negro/40 hover:text-naranja absolute right-3 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
                aria-label="Mostrar u ocultar contraseña"
              >
                {mostrarPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <span className="text-xs text-red-600">
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full flex items-center justify-center gap-2 bg-naranja hover:bg-naranja-hover disabled:opacity-50 text-blanco font-bold py-3 rounded-xl text-sm transition cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{cargando ? "Ingresando..." : "Iniciar Sesión"}</span>
          </button>
        </form>
      </div>
    </section>
  );
};
