import { apiFetch } from "../../../shared/services/api";

export const obtenerConfiguracion = async () => {
  return await apiFetch("/config");
};

export const guardarConfiguracion = async (datosConfig) => {
  return await apiFetch("/config", {
    method: "PUT",
    body: JSON.stringify(datosConfig),
  });
};

export const obtenerUsuarios = async () => {
  return await apiFetch("/usuarios");
};

export const crearUsuario = async (datosUsuario) => {
  return await apiFetch("/usuarios", {
    method: "POST",
    body: JSON.stringify(datosUsuario),
  });
};

export const actualizarUsuario = async (id, datosUsuario) => {
  return await apiFetch(`/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(datosUsuario),
  });
};

export const eliminarUsuario = async (id) => {
  return await apiFetch(`/usuarios/${id}`, {
    method: "DELETE",
  });
};