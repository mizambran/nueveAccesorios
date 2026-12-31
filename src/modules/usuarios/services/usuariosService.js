import { apiFetch } from "../../../shared/services/api";

export const loginUsuario = async (credenciales) => {
  return await apiFetch("/usuarios/login", {
    method: "POST",
    body: JSON.stringify(credenciales),
  });
};