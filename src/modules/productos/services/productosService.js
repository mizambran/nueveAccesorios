import { apiFetch } from "../../../shared/services/api";

export const obtenerProductos = async () => {
  return await apiFetch("/productos");
};

export const crearProducto = async (datosProducto) => {
  return await apiFetch("/productos", {
    method: "POST",
    body: JSON.stringify(datosProducto),
  });
};

export const actualizarProducto = async (id, datosProducto) => {
  return await apiFetch(`/productos/${id}`, {
    method: "PUT",
    body: JSON.stringify(datosProducto),
  });
};

export const eliminarProducto = async (id) => {
  return await apiFetch(`/productos/${id}`, {
    method: "DELETE",
  });
};

// Recibe modo ("crear" | "actualizar") y el array validado desde la previsualización
export const importarProductosMasivo = async (modo, productos) => {
  return await apiFetch("/productos/importar", {
    method: "POST",
    body: JSON.stringify({ modo, productos }),
  });
};