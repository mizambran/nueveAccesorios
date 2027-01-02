import { createContext, useContext, useState, useEffect } from "react";

const CarritoContext = createContext();

export const CarritoProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const guardado = localStorage.getItem("carrito_tienda");
    return guardado ? JSON.parse(guardado) : [];
  });

  useEffect(() => {
    localStorage.setItem("carrito_tienda", JSON.stringify(items));
  }, [items]);

  const agregarAlCarrito = (producto, cantidad = 1) => {
    const cantNumerica = Math.max(1, Number(cantidad) || 1);

    setItems((prev) => {
      const existe = prev.find((item) => item.cod_articulo === producto.cod_articulo);
      if (existe) {
        return prev.map((item) =>
          item.cod_articulo === producto.cod_articulo
            ? { ...item, cantidad: item.cantidad + cantNumerica }
            : item
        );
      }
      return [...prev, { ...producto, cantidad: cantNumerica }];
    });
  };

  const actualizarCantidad = (cod_articulo, nuevaCantidad) => {
    const cant = Number(nuevaCantidad);
    if (cant <= 0) {
      eliminarDelCarrito(cod_articulo);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cod_articulo === cod_articulo ? { ...item, cantidad: cant } : item
      )
    );
  };

  const eliminarDelCarrito = (cod_articulo) => {
    setItems((prev) => prev.filter((item) => item.cod_articulo !== cod_articulo));
  };

  const vaciarCarrito = () => setItems([]);

  const totalUnidades = items.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = items.reduce(
    (acc, item) => acc + item.precio_venta * item.cantidad,
    0
  );

  const generarUrlWhatsApp = (telefonoDestino, saludoInicial = "¡Hola! Te paso mi pedido:") => {
    const lineas = items.map(
      (item) =>
        `• *Cod Art:* ${item.cod_articulo} , *Descrip:* ${item.nombre} , *Cant:* ${item.cantidad} , *Total:* $${(
          item.precio_venta * item.cantidad
        ).toLocaleString("es-AR")}`
    );

    const texto = [
      saludoInicial,
      "",
      ...lineas,
      "",
      `*Total pedido (aprox): $${totalPrecio.toLocaleString("es-AR")}*`,
    ].join("\n");

    const numeroLimpio = String(telefonoDestino).replace(/\D/g, "");
    return `https://wa.me/${numeroLimpio}?text=${encodeURIComponent(texto)}`;
  };

  return (
    <CarritoContext.Provider
      value={{
        items,
        agregarAlCarrito,
        actualizarCantidad,
        eliminarDelCarrito,
        vaciarCarrito,
        totalUnidades,
        totalPrecio,
        generarUrlWhatsApp,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
};

export const useCarrito = () => useContext(CarritoContext);