import { useState, useEffect, useMemo } from "react";
import * as XLSX from "xlsx";
import {
  Plus,
  FileSpreadsheet,
  Download,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from "../services/productosService";
import { useAuth } from "../../usuarios/context/AuthContext";
import { ModalFormularioProducto } from "../components/ModalFormularioProducto";
import { ModalImportarExcel } from "../components/ModalImportarExcel";

const FILAS_POR_PAGINA = 10;

export const GestionProductosPage = () => {
  const { tienePermiso } = useAuth();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);

  const [modalFormAbierto, setModalFormAbierto] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [modalExcelAbierto, setModalExcelAbierto] = useState(false);

  const puedeCrearProducto = tienePermiso("productos", "crear");
  const puedeEditarProducto = tienePermiso("productos", "editar");
  const puedeEliminarProducto = tienePermiso("productos", "eliminar");
  const puedeExportarExcel = tienePermiso("listasPrecios", "exportar");
  const puedeImportarCrear = tienePermiso("listasPrecios", "crear");
  const puedeImportarActualizar = tienePermiso("listasPrecios", "editar");

  const cargarProductos = async () => {
    setCargando(true);
    try {
      const data = await obtenerProductos();
      setProductos(Array.isArray(data) ? data : []);
    } catch {
      setProductos([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const productosFiltrados = useMemo(() => {
    const t = busqueda.trim().toLowerCase();
    if (!t) return productos;
    return productos.filter(
      (p) =>
        String(p.cod_articulo).includes(t) ||
        p.cod_fabricante?.toLowerCase().includes(t) ||
        p.nombre?.toLowerCase().includes(t) ||
        p.rubro?.toLowerCase().includes(t) ||
        p.subrubro?.toLowerCase().includes(t)
    );
  }, [productos, busqueda]);

  useEffect(() => {
    setPagina(1);
  }, [busqueda]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(productosFiltrados.length / FILAS_POR_PAGINA)
  );
  const paginados = productosFiltrados.slice(
    (pagina - 1) * FILAS_POR_PAGINA,
    pagina * FILAS_POR_PAGINA
  );

  const exportarExcel = () => {
    const datosExportar = productosFiltrados.map((p) => ({
      cod_articulo: p.cod_articulo,
      cod_fabricante: p.cod_fabricante || "",
      nombre: p.nombre,
      descripcion: p.descripcion || "",
      rubro: p.rubro,
      subrubro: p.subrubro || "",
      precio_venta: p.precio_venta,
      stock: p.stock ?? 0,
      en_oferta: p.en_oferta ? "SI" : "NO",
      precio_oferta: p.precio_oferta || "",
    }));

    const hoja = XLSX.utils.json_to_sheet(datosExportar);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Articulos");
    XLSX.writeFile(libro, "articulos_nueve_accesorios.xlsx");
  };

  const manejarGuardarProducto = async (payload) => {
    setGuardando(true);
    try {
      if (productoEditar) {
        await actualizarProducto(productoEditar._id, payload);
      } else {
        await crearProducto(payload);
      }
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: productoEditar ? "Artículo actualizado" : "Artículo creado",
        showConfirmButton: false,
        timer: 1800,
      });
      setModalFormAbierto(false);
      setProductoEditar(null);
      cargarProductos();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "No se pudo guardar",
        text: error.message,
        confirmButtonColor: "#F25C05",
      });
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async (producto) => {
    const resultado = await Swal.fire({
      title: `¿Eliminar #${producto.cod_articulo}?`,
      text: producto.nombre,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#F25C05",
      cancelButtonColor: "#121212",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!resultado.isConfirmed) return;

    try {
      await eliminarProducto(producto._id);
      cargarProductos();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Artículo eliminado",
        showConfirmButton: false,
        timer: 1600,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al eliminar",
        text: error.message,
      });
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/10 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-negro">Gestión de Productos</h1>
          <p className="text-xs text-negro/60">
            {productosFiltrados.length} artículos registrados
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {puedeExportarExcel && (
            <button
              type="button"
              onClick={exportarExcel}
              className="flex items-center gap-1.5 border border-black/20 hover:bg-gris-claro text-negro text-xs font-bold px-3.5 py-2.5 rounded-lg transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-negro" />
              <span>Exportar Excel</span>
            </button>
          )}

          {(puedeImportarCrear || puedeImportarActualizar) && (
            <button
              type="button"
              onClick={() => setModalExcelAbierto(true)}
              className="flex items-center gap-1.5 bg-negro hover:bg-negro/85 text-dorado text-xs font-bold px-3.5 py-2.5 rounded-lg transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Importar Excel</span>
            </button>
          )}

          {puedeCrearProducto && (
            <button
              type="button"
              onClick={() => {
                setProductoEditar(null);
                setModalFormAbierto(true);
              }}
              className="flex items-center gap-1.5 bg-naranja hover:bg-naranja-hover text-blanco text-xs font-bold px-4 py-2.5 rounded-lg transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar producto</span>
            </button>
          )}
        </div>
      </div>

      {/* Buscador */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-negro/40 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filtrar por código, nombre, rubro o subrubro..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full pl-9 pr-3 py-2 border border-black/15 rounded-lg text-sm focus:outline-none focus:border-naranja"
        />
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto bg-blanco border border-black/10 rounded-xl">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-negro text-blanco text-xs uppercase tracking-wider">
              <th className="p-3">Cód. Art</th>
              <th className="p-3">Cód. Fáb</th>
              <th className="p-3">Producto</th>
              <th className="p-3">Rubro / Subrubro</th>
              <th className="p-3 text-center">Precio</th>
              <th className="p-3">Stock</th>
              <th className="p-3 text-center">Estado</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {cargando ? (
              <tr>
                <td colSpan="8" className="p-8 text-center text-negro/60 text-xs">
                  Cargando artículos...
                </td>
              </tr>
            ) : paginados.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-8 text-center text-negro/60 text-xs">
                  No hay artículos para mostrar.
                </td>
              </tr>
            ) : (
              paginados.map((prod) => (
                <tr key={prod._id || prod.cod_articulo} className="hover:bg-gris-claro/60">
                  <td className="p-3 font-bold text-negro">{prod.cod_articulo}</td>
                  <td className="p-3 text-xs text-negro/65">
                    {prod.cod_fabricante || "-"}
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-negro">{prod.nombre}</p>
                    <p className="text-xs text-negro/55 line-clamp-1">
                      {prod.descripcion}
                    </p>
                  </td>
                  <td className="p-3 text-xs">
                    <span className="font-semibold text-negro">{prod.rubro}</span>
                    {prod.subrubro && (
                      <span className="block text-negro/55">{prod.subrubro}</span>
                    )}
                  </td>
                  <td className="p-3 font-bold text-naranja">
                    ${Number(prod.precio_venta).toLocaleString("es-AR")}
                  </td>
                  <td className="p-3 text-xs font-semibold">{prod.stock}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      {prod.en_oferta && (
                        <span className="bg-dorado text-negro text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Oferta
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          prod.activo !== false
                            ? "bg-gris-claro text-negro"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {prod.activo !== false ? "Activo" : "Pausado"}
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-2">
                      {puedeEditarProducto && (
                        <button
                          type="button"
                          onClick={() => {
                            setProductoEditar(prod);
                            setModalFormAbierto(true);
                          }}
                          className="p-1.5 rounded-lg bg-dorado/20 hover:bg-dorado text-negro transition cursor-pointer"
                          title="Editar"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      {puedeEliminarProducto && (
                        <button
                          type="button"
                          onClick={() => confirmarEliminacion(prod)}
                          className="p-1.5 rounded-lg bg-red-100 hover:bg-red-600 text-red-700 hover:text-blanco transition cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={pagina === 1}
            onClick={() => setPagina((p) => p - 1)}
            className="p-2 rounded-lg border border-black/15 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold px-2">
            Página {pagina} de {totalPaginas}
          </span>
          <button
            type="button"
            disabled={pagina === totalPaginas}
            onClick={() => setPagina((p) => p + 1)}
            className="p-2 rounded-lg border border-black/15 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modales */}
      <ModalFormularioProducto
        abierto={modalFormAbierto}
        onClose={() => {
          setModalFormAbierto(false);
          setProductoEditar(null);
        }}
        productoEditar={productoEditar}
        onGuardar={manejarGuardarProducto}
        guardando={guardando}
      />

      <ModalImportarExcel
        abierto={modalExcelAbierto}
        onClose={() => setModalExcelAbierto(false)}
        productosExistentes={productos}
        puedeCrear={puedeImportarCrear}
        puedeActualizar={puedeImportarActualizar}
        onImportacionExitosa={cargarProductos}
      />
    </section>
  );
};