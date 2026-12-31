import { useState, useEffect } from "react";
import {
  Settings,
  MessageCircle,
  Pencil,
  Save,
  Plus,
  Trash2,
  ShieldCheck,
  Users,
  UserPlus,
} from "lucide-react";
import Swal from "sweetalert2";
import { useAuth } from "../../usuarios/context/AuthContext";
import {
  guardarConfiguracion,
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from "../services/configService";
import { ModalUsuario } from "../components/ModalUsuario";

export const ConfigPage = () => {
  const { configuracion, setConfiguracion } = useAuth();

  // Estados de edición de WhatsApp y Permisos
  const [editandoWhatsapp, setEditandoWhatsapp] = useState(false);
  const [formConfig, setFormConfig] = useState(configuracion);
  const [guardandoConfig, setGuardandoConfig] = useState(false);

  // Estado para agregar nuevo vendedor
  const [nuevoVendedor, setNuevoVendedor] = useState({ nombre: "", whatsapp: "" });

  // Estados de Usuarios Registrados
  const [usuarios, setUsuarios] = useState([]);
  const [modalUsuarioAbierto, setModalUsuarioAbierto] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [guardandoUsuario, setGuardandoUsuario] = useState(false);

  useEffect(() => {
    setFormConfig(configuracion);
  }, [configuracion]);

  const cargarListaUsuarios = async () => {
    try {
      const data = await obtenerUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
    } catch {
      setUsuarios([]);
    }
  };

  useEffect(() => {
    cargarListaUsuarios();
  }, []);

  // Persiste cualquier cambio en el documento global de Configuración
  const persistirConfiguracion = async (nuevaConfig, mensajeExito = "Configuración guardada") => {
    setGuardandoConfig(true);
    try {
      const actualizada = await guardarConfiguracion(nuevaConfig);
      setConfiguracion(actualizada || nuevaConfig);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: mensajeExito,
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al guardar",
        text: error.message,
        confirmButtonColor: "#F25C05",
      });
    } finally {
      setGuardandoConfig(false);
    }
  };

  const guardarWhatsapp = async () => {
    await persistirConfiguracion(formConfig, "Números de WhatsApp actualizados");
    setEditandoWhatsapp(false);
  };

  const agregarVendedor = async (e) => {
    e.preventDefault();
    if (!nuevoVendedor.nombre.trim() || !nuevoVendedor.whatsapp.trim()) return;

    const listaActualizada = [
      ...(formConfig.vendedores || []),
      {
        nombre: nuevoVendedor.nombre.trim(),
        whatsapp: nuevoVendedor.whatsapp.replace(/\D/g, ""),
        activo: true,
      },
    ];

    const nuevaConfig = { ...formConfig, vendedores: listaActualizada };
    setFormConfig(nuevaConfig);
    setNuevoVendedor({ nombre: "", whatsapp: "" });
    await persistirConfiguracion(nuevaConfig, "Vendedor agregado");
  };

  const alternarVendedorActivo = async (indice) => {
    const listaActualizada = formConfig.vendedores.map((v, idx) =>
      idx === indice ? { ...v, activo: !v.activo } : v
    );
    const nuevaConfig = { ...formConfig, vendedores: listaActualizada };
    setFormConfig(nuevaConfig);
    await persistirConfiguracion(nuevaConfig, "Estado de vendedor actualizado");
  };

  const quitarVendedor = async (indice) => {
    const listaActualizada = formConfig.vendedores.filter((_, idx) => idx !== indice);
    const nuevaConfig = { ...formConfig, vendedores: listaActualizada };
    setFormConfig(nuevaConfig);
    await persistirConfiguracion(nuevaConfig, "Vendedor eliminado");
  };

  const alternarPermisoVentas = (grupo, accion) => {
    setFormConfig((prev) => ({
      ...prev,
      permisosVentas: {
        ...prev.permisosVentas,
        [grupo]: {
          ...prev.permisosVentas?.[grupo],
          [accion]: !prev.permisosVentas?.[grupo]?.[accion],
        },
      },
    }));
  };

  const manejarGuardarUsuario = async (payload) => {
    setGuardandoUsuario(true);
    try {
      if (usuarioEditar) {
        await actualizarUsuario(usuarioEditar._id, payload);
      } else {
        await crearUsuario(payload);
      }
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: usuarioEditar ? "Usuario actualizado" : "Usuario creado",
        showConfirmButton: false,
        timer: 1800,
      });
      setModalUsuarioAbierto(false);
      setUsuarioEditar(null);
      cargarListaUsuarios();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error en usuario",
        text: error.message,
        confirmButtonColor: "#F25C05",
      });
    } finally {
      setGuardandoUsuario(false);
    }
  };

  const confirmarBorrarUsuario = async (user) => {
    const res = await Swal.fire({
      title: `¿Eliminar a ${user.nombre}?`,
      text: "Esta acción revoca su acceso al sistema.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#F25C05",
      cancelButtonColor: "#121212",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!res.isConfirmed) return;

    try {
      await eliminarUsuario(user._id);
      cargarListaUsuarios();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Usuario eliminado",
        showConfirmButton: false,
        timer: 1600,
      });
    } catch (error) {
      Swal.fire({ icon: "error", title: "No se pudo eliminar", text: error.message });
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-6 space-y-8">
      <div className="flex items-center gap-2.5 border-b border-black/10 pb-4">
        <Settings className="w-6 h-6 text-naranja" />
        <h1 className="text-2xl font-extrabold text-negro">Configuración del Sistema</h1>
      </div>

      {/* 1. CONFIGURACIÓN DE WHATSAPP */}
      <div className="bg-blanco border border-black/10 rounded-2xl overflow-hidden">
        <div className="bg-negro text-blanco px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-dorado" />
            <h2 className="font-bold text-sm">Configuración de WhatsApp</h2>
          </div>

          {!editandoWhatsapp ? (
            <button
              type="button"
              onClick={() => setEditandoWhatsapp(true)}
              className="flex items-center gap-1.5 border border-white/25 hover:border-dorado hover:text-dorado px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={guardandoConfig}
              onClick={guardarWhatsapp}
              className="flex items-center gap-1.5 bg-naranja hover:bg-naranja-hover text-blanco px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{guardandoConfig ? "Guardando..." : "Guardar"}</span>
            </button>
          )}
        </div>

        <div className="p-5 space-y-6">
          {/* Atención General */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-naranja">
              Atención General
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-negro mb-1">
                  Número (con código de país)
                </label>
                <input
                  type="text"
                  disabled={!editandoWhatsapp}
                  value={formConfig?.whatsappGeneral?.numero || ""}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      whatsappGeneral: {
                        ...prev.whatsappGeneral,
                        numero: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-black/15 disabled:bg-gris-claro rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-negro mb-1">
                  Mensaje Predeterminado General
                </label>
                <input
                  type="text"
                  disabled={!editandoWhatsapp}
                  value={formConfig?.whatsappGeneral?.mensaje || ""}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      whatsappGeneral: {
                        ...prev.whatsappGeneral,
                        mensaje: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-black/15 disabled:bg-gris-claro rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <hr className="border-black/10" />

          {/* Atención Exclusiva Mayoristas */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-naranja">
              Atención Exclusiva Mayoristas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-negro mb-1">
                  Número Mayorista (con código de país)
                </label>
                <input
                  type="text"
                  disabled={!editandoWhatsapp}
                  value={formConfig?.whatsappMayorista?.numero || ""}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      whatsappMayorista: {
                        ...prev.whatsappMayorista,
                        numero: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-black/15 disabled:bg-gris-claro rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-negro mb-1">
                  Mensaje Predeterminado Mayoristas
                </label>
                <input
                  type="text"
                  disabled={!editandoWhatsapp}
                  value={formConfig?.whatsappMayorista?.mensaje || ""}
                  onChange={(e) =>
                    setFormConfig((prev) => ({
                      ...prev,
                      whatsappMayorista: {
                        ...prev.whatsappMayorista,
                        mensaje: e.target.value,
                      },
                    }))
                  }
                  className="w-full border border-black/15 disabled:bg-gris-claro rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. VENDEDORES WHATSAPP + 3. PERMISOS DEL ROL VENTAS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CRUD Vendedores */}
        <div className="bg-blanco border border-black/10 rounded-2xl overflow-hidden flex flex-col">
          <div className="bg-negro text-blanco px-5 py-3.5 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-naranja" />
            <h2 className="font-bold text-sm">Vendedores (Canales WhatsApp)</h2>
          </div>

          <div className="p-5 space-y-4 flex-1">
            <form onSubmit={agregarVendedor} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Nombre (Ej: Eli)"
                value={nuevoVendedor.nombre}
                onChange={(e) =>
                  setNuevoVendedor((p) => ({ ...p, nombre: e.target.value }))
                }
                className="flex-1 border border-black/15 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-naranja"
              />
              <input
                type="text"
                placeholder="5493815949898"
                value={nuevoVendedor.whatsapp}
                onChange={(e) =>
                  setNuevoVendedor((p) => ({ ...p, whatsapp: e.target.value }))
                }
                className="flex-1 border border-black/15 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-naranja"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 bg-naranja hover:bg-naranja-hover text-blanco text-xs font-bold px-3.5 py-2 rounded-lg transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar</span>
              </button>
            </form>

            <div className="divide-y divide-black/10 border border-black/10 rounded-xl overflow-hidden">
              {(formConfig?.vendedores || []).length === 0 ? (
                <p className="p-4 text-xs text-negro/55 text-center">
                  No hay vendedores cargados. Se usará el WhatsApp General en el carrito.
                </p>
              ) : (
                formConfig.vendedores.map((v, idx) => (
                  <div
                    key={`${v.whatsapp}-${idx}`}
                    className="px-3.5 py-2.5 flex items-center justify-between text-xs bg-blanco"
                  >
                    <div>
                      <p className="font-bold text-negro">{v.nombre}</p>
                      <p className="text-negro/60">{v.whatsapp}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => alternarVendedorActivo(idx)}
                        className={`px-2 py-0.5 rounded-full font-semibold cursor-pointer ${
                          v.activo
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gris-claro text-negro/50"
                        }`}
                      >
                        {v.activo ? "Activo" : "Inactivo"}
                      </button>
                      <button
                        type="button"
                        onClick={() => quitarVendedor(idx)}
                        className="text-negro/40 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Matriz de Permisos para "Ventas" */}
        <div className="bg-blanco border border-black/10 rounded-2xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="bg-negro text-blanco px-5 py-3.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-dorado" />
              <h2 className="font-bold text-sm">Permisos del Usuario "Ventas"</h2>
            </div>

            <div className="p-5 space-y-5">
              {/* Módulo Productos */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-negro/70 mb-2.5">
                  Productos (CRUD Individual)
                </h3>
                <div className="flex flex-wrap gap-4">
                  {[
                    { key: "crear", label: "Crear" },
                    { key: "editar", label: "Editar" },
                    { key: "eliminar", label: "Eliminar" },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2 text-sm text-negro cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(
                          formConfig?.permisosVentas?.productos?.[item.key]
                        )}
                        onChange={() => alternarPermisoVentas("productos", item.key)}
                        className="accent-naranja w-4 h-4"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <hr className="border-black/10" />

              {/* Módulo Listas de Precios (Excel) */}
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-negro/70 mb-2.5">
                  Listas de Precios (Importación / Exportación Excel)
                </h3>
                <div className="flex flex-wrap gap-4">
                  {[
                    { key: "crear", label: "Crear (Importar alta)" },
                    { key: "editar", label: "Editar (Actualizar)" },
                    { key: "eliminar", label: "Eliminar" },
                    { key: "exportar", label: "Exportar" },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2 text-sm text-negro cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(
                          formConfig?.permisosVentas?.listasPrecios?.[item.key]
                        )}
                        onChange={() =>
                          alternarPermisoVentas("listasPrecios", item.key)
                        }
                        className="accent-naranja w-4 h-4"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-gris-claro border-t border-black/10 flex justify-end">
            <button
              type="button"
              disabled={guardandoConfig}
              onClick={() =>
                persistirConfiguracion(formConfig, "Permisos de Ventas guardados")
              }
              className="flex items-center gap-1.5 bg-naranja hover:bg-naranja-hover text-blanco text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar Permisos</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. USUARIOS REGISTRADOS */}
      <div className="bg-blanco border border-black/10 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b border-black/10">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-naranja" />
            <h2 className="font-extrabold text-base text-negro">
              Usuarios Registrados
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setUsuarioEditar(null);
              setModalUsuarioAbierto(true);
            }}
            className="flex items-center gap-1.5 bg-naranja hover:bg-naranja-hover text-blanco text-xs font-bold px-3.5 py-2 rounded-lg transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nuevo Usuario</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-negro text-blanco text-xs uppercase tracking-wider">
                <th className="p-3">Usuario / Empresa</th>
                <th className="p-3">Email</th>
                <th className="p-3">Celular</th>
                <th className="p-3">Rol</th>
                <th className="p-3">Activo</th>
                <th className="p-3 text-center">Acciones</th>
                <th className="p-3 text-center">Contacto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {usuarios.map((u) => (
                <tr key={u._id} className="hover:bg-gris-claro/60">
                  <td className="p-3 font-bold text-negro">{u.nombre}</td>
                  <td className="p-3 text-xs text-negro/75">{u.email}</td>
                  <td className="p-3 text-xs text-negro/65">
                    {u.celular || "No cargado"}
                  </td>
                  <td className="p-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        u.rol === "Admin"
                          ? "bg-negro text-dorado"
                          : "bg-gris-claro text-negro"
                      }`}
                    >
                      {u.rol}
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                        u.activo !== false
                          ? "bg-emerald-600 text-blanco"
                          : "bg-red-600 text-blanco"
                      }`}
                    >
                      {u.activo !== false ? "Sí" : "No"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setUsuarioEditar(u);
                          setModalUsuarioAbierto(true);
                        }}
                        className="p-1.5 rounded-lg bg-dorado text-negro hover:opacity-85 cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmarBorrarUsuario(u)}
                        className="p-1.5 rounded-lg bg-red-600 text-blanco hover:opacity-85 cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    {u.celular ? (
                      <a
                        href={`https://wa.me/${String(u.celular).replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex p-1.5 rounded-lg bg-emerald-600 text-blanco hover:opacity-85"
                        title="Escribir por WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    ) : (
                      <span className="text-xs text-negro/35">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ModalUsuario
        abierto={modalUsuarioAbierto}
        onClose={() => {
          setModalUsuarioAbierto(false);
          setUsuarioEditar(null);
        }}
        usuarioEditar={usuarioEditar}
        onGuardar={manejarGuardarUsuario}
        guardando={guardandoUsuario}
      />
    </section>
  );
};