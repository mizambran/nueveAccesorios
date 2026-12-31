import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../modules/usuarios/context/AuthContext";

export const RutaProtegida = ({ rolesPermitidos = [] }) => {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};