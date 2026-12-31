import { createContext, useContext, useState, useEffect } from "react";
import { apiFetch } from "../../../shared/services/api";

const AuthContext = createContext();

const PERMISOS_DEFAULT_VENTAS = {
  productos: { crear: false, editar: false, eliminar: false },
  listasPrecios: { crear: false, editar: false, eliminar: false, exportar: true },
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem("usuario");
    return guardado ? JSON.parse(guardado) : null;
  });

  const [configuracion, setConfiguracion] = useState({
    whatsappGeneral: { numero: "5493810000000", mensaje: "¡Hola! Quisiera hacer un pedido:" },
    whatsappMayorista: { numero: "5493810000000", mensaje: "¡Hola! Quiero postularme como revendedor:" },
    vendedores: [],
    permisosVentas: PERMISOS_DEFAULT_VENTAS,
  });

  const cargarConfiguracion = async () => {
    try {
      const data = await apiFetch("/config");
      if (data) setConfiguracion(data);
    } catch {
      // Mantiene valores por defecto si aún no levantaste el backend
    }
  };

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  const iniciarSesion = (datosUsuario, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(datosUsuario));
    setUsuario(datosUsuario);
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  };

  // Verifica permisos dinámicos: Admin siempre tiene acceso total; Ventas depende de Config
  const tienePermiso = (modulo, accion) => {
    if (!usuario) return false;
    if (usuario.rol === "Admin") return true;
    if (usuario.rol === "Ventas") {
      return Boolean(configuracion?.permisosVentas?.[modulo]?.[accion]);
    }
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        iniciarSesion,
        cerrarSesion,
        tienePermiso,
        configuracion,
        setConfiguracion,
        cargarConfiguracion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);