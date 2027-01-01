import { apiFetch } from "../../../shared/services/api";

export const obtenerProductos = async () => {
  return await apiFetch("/articulos");
};

export const crearProducto = async (datosArticulo) => {
  return await apiFetch("/articulos", {
    method: "POST",
    body: JSON.stringify(datosArticulo),
  });
};

export const actualizarProducto = async (id, datosArticulo) => {
  return await apiFetch(`/articulos/${id}`, {
    method: "PUT",
    body: JSON.stringify(datosArticulo),
  });
};

export const eliminarProducto = async (id) => {
  return await apiFetch(`/articulos/${id}`, {
    method: "DELETE",
  });
};

export const importarProductosMasivo = async (modo, productos) => {
  return await apiFetch("/articulos/importar", {
    method: "POST",
    body: JSON.stringify({ modo, productos }),
  });
};

export const subirImagenCloudinary = async (archivo) => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Faltan configurar VITE_CLOUDINARY_CLOUD_NAME o VITE_CLOUDINARY_UPLOAD_PRESET en el .env");
  }

  const formData = new FormData();
  formData.append("file", archivo);
  formData.append("upload_preset", uploadPreset);

  const respuesta = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.error?.message || "No se pudo subir la imagen a Cloudinary");
  }

  return datos.secure_url;
};