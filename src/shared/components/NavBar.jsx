import { NavLink, Link } from "react-router-dom";
import {
  Home,
  LayoutGrid,
  Briefcase,
  ShoppingCart,
  Package,
  Settings,
  LogIn,
  LogOut,
} from "lucide-react";
import { useCarrito } from "../../modules/carrito/context/CarritoContext";
import { useAuth } from "../../modules/usuarios/context/AuthContext";

export const Navbar = () => {
  const { totalUnidades } = useCarrito();
  const { usuario, cerrarSesion } = useAuth();

  const linkDesktop = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-naranja" : "text-blanco/80 hover:text-blanco"
    }`;

  const linkMobile = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors ${
      isActive ? "text-naranja" : "text-blanco/70 hover:text-blanco"
    }`;

  return (
    <>
      {/* TOP BAR: En mobile solo logo/sesión; en PC menú completo */}
      <header className="sticky top-0 z-40 bg-negro text-blanco border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-xl font-extrabold tracking-tight">
              <img
                src="/logoNueve.png"
                alt="Nueve Accesorios"
                className="h-10 w-auto object-contain"
                style={{borderRadius:"20%"}}
              />
            </Link>

            {/* Navegación Desktop */}
            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/" className={linkDesktop}>
                Inicio
              </NavLink>
              <NavLink to="/catalogo" className={linkDesktop}>
                Catálogo
              </NavLink>
              <NavLink to="/mayorista" className={linkDesktop}>
                Mayorista
              </NavLink>
              {usuario && (
                <NavLink to="/admin/productos" className={linkDesktop}>
                  Productos
                </NavLink>
              )}
              {usuario?.rol === "Admin" && (
                <NavLink to="/admin/config" className={linkDesktop}>
                  Config
                </NavLink>
              )}
            </nav>
          </div>

          {/* Acciones derecha Desktop + Login rápido Mobile */}
          <div className="flex items-center gap-4">
            <Link
              to="/carrito"
              className="hidden md:flex relative items-center gap-2 bg-white/10 hover:bg-white/15 px-3 py-2 rounded-lg text-sm font-medium transition"
            >
              <ShoppingCart className="w-4 h-4 text-naranja" />
              <span>Carrito</span>
              {totalUnidades > 0 && (
                <span className="bg-naranja text-blanco text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {totalUnidades}
                </span>
              )}
            </Link>

            {usuario ? (
              <div className="flex items-center gap-3">
                <span className="text-xs text-blanco/70 hidden sm:inline">
                  {usuario.nombre} ({usuario.rol})
                </span>
                <button
                  onClick={cerrarSesion}
                  className="flex items-center gap-1.5 border border-white/20 hover:border-naranja hover:text-naranja px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 bg-naranja hover:bg-naranja-hover text-blanco px-3.5 py-2 rounded-lg text-xs font-semibold transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Ingresar</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* BOTTOM APP BAR: Solo visible en celulares (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-negro border-t border-white/10 grid grid-flow-col auto-cols-fr">
        <NavLink to="/" className={linkMobile}>
          <Home className="w-5 h-5" />
          <span>Inicio</span>
        </NavLink>

        <NavLink to="/catalogo" className={linkMobile}>
          <LayoutGrid className="w-5 h-5" />
          <span>Catálogo</span>
        </NavLink>

        <NavLink to="/mayorista" className={linkMobile}>
          <Briefcase className="w-5 h-5" />
          <span>Mayorista</span>
        </NavLink>

        <NavLink to="/carrito" className={`${linkMobile} relative`}>
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {totalUnidades > 0 && (
              <span className="absolute -top-1.5 -right-2.5 bg-naranja text-blanco text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {totalUnidades}
              </span>
            )}
          </div>
          <span>Carrito</span>
        </NavLink>

        {usuario && (
          <NavLink to="/admin/productos" className={linkMobile}>
            <Package className="w-5 h-5" />
            <span>Productos</span>
          </NavLink>
        )}

        {usuario?.rol === "Admin" && (
          <NavLink to="/admin/config" className={linkMobile}>
            <Settings className="w-5 h-5" />
            <span>Config</span>
          </NavLink>
        )}
      </nav>
    </>
  );
};
