import { useState, useMemo } from "react";
import * as XLSX from "xlsx";
import {
  X,
  Download,
  Upload,
  AlertCircle,
  CheckCircle2,
  Trash2,
  FileSpreadsheet,
} from "lucide-react";
import Swal from "sweetalert2";
import { importarProductosMasivo } from "../services/productosService";

export const ModalImportarExcel = ({
  abierto,
  onClose,
  productosExistentes = [],
  puedeCrear,
  puedeActualizar,
  onImportacionExitosa,
}) => {
  const [modo, setModo] = useState(puedeActualizar ? "actualizar" : "crear");
  const [filas, setFilas] = useState([]);
  const [nombreArchivo, setNombreArchivo] = useState("");
  const [procesando, setProcesando] = useState(false);

  const mapaExistentes = useMemo(() => {
    const mapa = new Map();
    productosExistentes.forEach((p) => mapa.set(Number(p.cod_articulo), p));
    return mapa;
  }, [productosExistentes]);

  if (!abierto) return null;

  const descargarPlantilla = () => {
    const ejemplos =
      modo === "actualizar"
        ? [
            {
              cod_articulo: 1001,
              descripcion: "Nueva descripción actualizada",
              rubro: "Celulares",
              subrubro: "Cables y Cargadores",
              precio_venta: 15500,
              stock: 25,
            },
          ]
        : [
            {
              cod_articulo: 2001,
              cod_fabricante: "CB-XTR-31",
              nombre: "Cable Xtreme USB to C 3.1A",
              descripcion: "Conductor de cobre de gran pureza, material TPE",
              rubro: "Celulares",
              subrubro: "Cables",
              precio_venta: 8500,
              stock: 40,
            },
          ];

    const hoja = XLSX.utils.json_to_sheet(ejemplos);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Plantilla");
    XLSX.writeFile(libro, `plantilla_${modo}_articulos.xlsx`);
  };

  const leerArchivoExcel = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setNombreArchivo(archivo.name);
    const buffer = await archivo.arrayBuffer();
    const libro = XLSX.read(buffer, { type: "array" });
    const hoja = libro.Sheets[libro.SheetNames[0]];
    const crudo = XLSX.utils.sheet_to_json(hoja, { defval: "" });

    const normalizado = crudo.map((filaCruda, idx) => {
      const f = {};
      Object.keys(filaCruda).forEach((k) => {
        f[k.trim().toLowerCase()] = filaCruda[k];
      });

      const codNum = Number(f.cod_articulo);
      const existente = mapaExistentes.get(codNum);

      return {
        idTemporal: `${Date.now()}-${idx}`,
        cod_articulo: f.cod_articulo !== "" ? String(f.cod_articulo).trim() : "",
        cod_fabricante:
          f.cod_fabricante !== ""
            ? String(f.cod_fabricante).trim()
            : existente?.cod_fabricante || "",
        nombre:
          f.nombre !== ""
            ? String(f.nombre).trim()
            : existente?.nombre || "",
        descripcion:
          f.descripcion !== ""
            ? String(f.descripcion).trim()
            : existente?.descripcion || "",
        rubro:
          f.rubro !== ""
            ? String(f.rubro).trim()
            : existente?.rubro || "",
        subrubro:
          f.subrubro !== ""
            ? String(f.subrubro).trim()
            : existente?.subrubro || "",
        precio_venta:
          f.precio_venta !== ""
            ? f.precio_venta
            : existente?.precio_venta ?? "",
        stock: f.stock !== "" ? f.stock : existente?.stock ?? 0,
      };
    });

    setFilas(normalizado);
    e.target.value = "";
  };

  const editarCelda = (idTemporal, campo, valor) => {
    setFilas((prev) =>
      prev.map((fila) =>
        fila.idTemporal === idTemporal ? { ...fila, [campo]: valor } : fila
      )
    );
  };

  const quitarFila = (idTemporal) => {
    setFilas((prev) => prev.filter((fila) => fila.idTemporal !== idTemporal));
  };

  const filasValidadas = useMemo(() => {
    const conteoCodigosExcel = {};
    filas.forEach((f) => {
      const n = Number(f.cod_articulo);
      if (f.cod_articulo !== "" && Number.isInteger(n) && n > 0) {
        conteoCodigosExcel[n] = (conteoCodigosExcel[n] || 0) + 1;
      }
    });

    return filas.map((fila) => {
      const errores = [];
      const codNum = Number(fila.cod_articulo);

      if (
        fila.cod_articulo === "" ||
        !Number.isInteger(codNum) ||
        codNum <= 0
      ) {
        errores.push("cod_articulo debe ser entero > 0");
      } else {
        if (conteoCodigosExcel[codNum] > 1) {
          errores.push("Código duplicado en el Excel");
        }
        if (modo === "actualizar" && !mapaExistentes.has(codNum)) {
          errores.push("Código inexistente en la base");
        }
        if (modo === "crear" && mapaExistentes.has(codNum)) {
          errores.push("El código ya existe en la base");
        }
      }

      if (
        fila.precio_venta === "" ||
        isNaN(Number(fila.precio_venta)) ||
        Number(fila.precio_venta) < 0
      ) {
        errores.push("Precio inválido");
      }

      if (!String(fila.rubro).trim()) {
        errores.push("Falta rubro");
      }

      if (modo === "crear" && !String(fila.nombre).trim()) {
        errores.push("Falta nombre");
      }

      return {
        ...fila,
        esValida: errores.length === 0,
        errores,
      };
    });
  }, [filas, modo, mapaExistentes]);

  const cantidadValidas = filasValidadas.filter((f) => f.esValida).length;
  const hayErrores = filasValidadas.some((f) => !f.esValida);

  const confirmarCarga = async () => {
    if (cantidadValidas === 0 || hayErrores) return;

    setProcesando(true);
    try {
      const payload = filasValidadas.map((f) => ({
        cod_articulo: Number(f.cod_articulo),
        cod_fabricante: String(f.cod_fabricante || "").trim(),
        nombre: String(f.nombre || "").trim(),
        descripcion: String(f.descripcion || "").trim(),
        rubro: String(f.rubro || "").trim(),
        subrubro: String(f.subrubro || "").trim(),
        precio_venta: Number(f.precio_venta),
        stock: Number(f.stock) || 0,
      }));

      const res = await importarProductosMasivo(modo, payload);

      Swal.fire({
        icon: "success",
        title: "Importación completada",
        text: res.mensaje || `Se procesaron ${payload.length} artículos correctamente.`,
        confirmButtonColor: "#F25C05",
      });

      setFilas([]);
      setNombreArchivo("");
      onImportacionExitosa();
      onClose();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al importar",
        text: error.message,
        confirmButtonColor: "#F25C05",
      });
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-negro/70 flex items-center justify-center p-4">
      <div className="bg-blanco rounded-2xl max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Cabecera */}
        <div className="flex items-center justify-between px-6 py-4 bg-negro text-blanco shrink-0">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-dorado" />
            <h2 className="font-bold text-base">Importación Masiva desde Excel</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-blanco/70 hover:text-blanco cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Paso 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 bg-gris-claro p-4 rounded-xl border border-black/5">
            <div className="lg:col-span-2 space-y-2 text-xs text-negro/80">
              <p className="font-extrabold text-sm text-negro">
                ¿Cómo funciona la importación?
              </p>
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  Elegí si querés <strong>Actualizar existentes</strong> (modifica precios,
                  descripción, rubro, subrubro o stock buscando por <code>cod_articulo</code>) o{" "}
                  <strong>Crear nuevos</strong> (da de alta artículos inéditos).
                </li>
                <li>
                  Descargá la <strong>plantilla Excel</strong> con las columnas exactas y
                  completala sin cambiar los encabezados de la fila 1.
                </li>
                <li>
                  Subí el archivo: vas a ver una <strong>previsualización editable</strong>{" "}
                  para corregir cualquier celda a mano antes de confirmar.
                </li>
              </ol>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t lg:border-t-0 lg:border-l border-black/10 pt-3 lg:pt-0 lg:pl-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-negro/60 mb-1.5">
                  1. Modo de operación
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {puedeActualizar && (
                    <button
                      type="button"
                      onClick={() => setModo("actualizar")}
                      className={`py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        modo === "actualizar"
                          ? "bg-negro text-dorado"
                          : "bg-blanco text-negro border border-black/15"
                      }`}
                    >
                      Actualizar
                    </button>
                  )}
                  {puedeCrear && (
                    <button
                      type="button"
                      onClick={() => setModo("crear")}
                      className={`py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        modo === "crear"
                          ? "bg-negro text-dorado"
                          : "bg-blanco text-negro border border-black/15"
                      }`}
                    >
                      Crear Nuevos
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={descargarPlantilla}
                className="flex items-center justify-center gap-2 bg-blanco hover:bg-black/5 border border-black/20 text-negro font-bold py-2 px-3 rounded-lg text-xs transition cursor-pointer"
              >
                <Download className="w-4 h-4 text-naranja" />
                <span>2. Descargar Plantilla ({modo})</span>
              </button>
            </div>
          </div>

          {/* Paso 2 */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-dashed border-black/20 rounded-xl p-4">
            <div className="text-xs">
              <p className="font-bold text-negro">
                3. Seleccioná tu archivo (.xlsx o .xls)
              </p>
              <p className="text-negro/60">
                {nombreArchivo
                  ? `Archivo cargado: ${nombreArchivo}`
                  : "Ningún archivo seleccionado todavía"}
              </p>
            </div>

            <label className="inline-flex items-center justify-center gap-2 bg-negro hover:bg-negro/85 text-blanco font-semibold px-4 py-2.5 rounded-lg text-xs cursor-pointer transition">
              <Upload className="w-4 h-4 text-naranja" />
              <span>Subir Excel</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={leerArchivoExcel}
                className="hidden"
              />
            </label>
          </div>

          {/* Paso 3: Previsualización */}
          {filasValidadas.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-negro">
                  Previsualización editable ({filasValidadas.length} filas)
                </h3>
                {hayErrores ? (
                  <span className="text-xs font-semibold text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Corregí o quitá las filas marcadas antes de cargar
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Todas las filas están listas para cargar
                  </span>
                )}
              </div>

              <div className="overflow-x-auto border border-black/15 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-negro text-blanco">
                      <th className="p-2.5">Estado</th>
                      <th className="p-2.5">Cód. Art *</th>
                      {modo === "crear" && <th className="p-2.5">Cód. Fáb</th>}
                      {modo === "crear" && <th className="p-2.5">Nombre *</th>}
                      <th className="p-2.5">Descripción</th>
                      <th className="p-2.5">Rubro *</th>
                      <th className="p-2.5">Subrubro</th>
                      <th className="p-2.5">Precio Venta *</th>
                      <th className="p-2.5">Stock</th>
                      <th className="p-2.5 text-center">Quitar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {filasValidadas.map((fila) => (
                      <tr
                        key={fila.idTemporal}
                        className={fila.esValida ? "bg-blanco" : "bg-red-50"}
                      >
                        <td className="p-2 align-top min-w-36">
                          {fila.esValida ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              OK
                            </span>
                          ) : (
                            <span className="text-red-600 font-semibold block leading-tight">
                              {fila.errores.join(" · ")}
                            </span>
                          )}
                        </td>

                        <td className="p-2">
                          <input
                            type="number"
                            value={fila.cod_articulo}
                            onChange={(e) =>
                              editarCelda(fila.idTemporal, "cod_articulo", e.target.value)
                            }
                            className="w-24 border border-black/20 rounded px-2 py-1 bg-blanco"
                          />
                        </td>

                        {modo === "crear" && (
                          <td className="p-2">
                            <input
                              type="text"
                              value={fila.cod_fabricante}
                              onChange={(e) =>
                                editarCelda(
                                  fila.idTemporal,
                                  "cod_fabricante",
                                  e.target.value
                                )
                              }
                              className="w-28 border border-black/20 rounded px-2 py-1 bg-blanco"
                            />
                          </td>
                        )}

                        {modo === "crear" && (
                          <td className="p-2">
                            <input
                              type="text"
                              value={fila.nombre}
                              onChange={(e) =>
                                editarCelda(fila.idTemporal, "nombre", e.target.value)
                              }
                              className="w-44 border border-black/20 rounded px-2 py-1 bg-blanco"
                            />
                          </td>
                        )}

                        <td className="p-2">
                          <input
                            type="text"
                            value={fila.descripcion}
                            onChange={(e) =>
                              editarCelda(fila.idTemporal, "descripcion", e.target.value)
                            }
                            className="w-44 border border-black/20 rounded px-2 py-1 bg-blanco"
                          />
                        </td>

                        <td className="p-2">
                          <input
                            type="text"
                            value={fila.rubro}
                            onChange={(e) =>
                              editarCelda(fila.idTemporal, "rubro", e.target.value)
                            }
                            className="w-28 border border-black/20 rounded px-2 py-1 bg-blanco"
                          />
                        </td>

                        <td className="p-2">
                          <input
                            type="text"
                            value={fila.subrubro}
                            onChange={(e) =>
                              editarCelda(fila.idTemporal, "subrubro", e.target.value)
                            }
                            className="w-28 border border-black/20 rounded px-2 py-1 bg-blanco"
                          />
                        </td>

                        <td className="p-2">
                          <input
                            type="number"
                            step="0.01"
                            value={fila.precio_venta}
                            onChange={(e) =>
                              editarCelda(fila.idTemporal, "precio_venta", e.target.value)
                            }
                            className="w-28 border border-black/20 rounded px-2 py-1 bg-blanco font-semibold"
                          />
                        </td>

                        <td className="p-2">
                          <input
                            type="number"
                            value={fila.stock}
                            onChange={(e) =>
                              editarCelda(fila.idTemporal, "stock", e.target.value)
                            }
                            className="w-20 border border-black/20 rounded px-2 py-1 bg-blanco"
                          />
                        </td>

                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => quitarFila(fila.idTemporal)}
                            className="text-negro/45 hover:text-red-600 cursor-pointer"
                            title="Descartar fila"
                          >
                            <Trash2 className="w-4 h-4 mx-auto" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Pie del Modal */}
        <div className="px-6 py-4 bg-gris-claro border-t border-black/10 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-black/15 bg-blanco text-sm font-medium cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={procesando || cantidadValidas === 0 || hayErrores}
            onClick={confirmarCarga}
            className="bg-naranja hover:bg-naranja-hover disabled:opacity-40 text-blanco font-bold px-6 py-2 rounded-lg text-sm transition cursor-pointer"
          >
            {procesando
              ? "Cargando..."
              : `Cargar (${cantidadValidas} ${
                  modo === "actualizar" ? "actualizaciones" : "artículos"
                })`}
          </button>
        </div>
      </div>
    </div>
  );
};