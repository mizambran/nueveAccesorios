import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./modules/usuarios/context/AuthContext";
import { CarritoProvider } from "./modules/carrito/context/CarritoContext";
import { Navbar } from "./shared/components/NavBar";
import { Footer } from "./shared/components/Footer";
import { RutaProtegida } from "./shared/components/RutaProtegida";

// Páginas públicas
import { InicioPage } from "./modules/inicio/pages/InicioPage";
import { CatalogoPage } from "./modules/productos/pages/CatalogoPage";
import { MayoristaPage } from "./modules/mayorista/pages/MayoristaPage";
import { CarritoPage } from "./modules/carrito/pages/CarritoPage";
import { LoginPage } from "./modules/usuarios/pages/LoginPage";

// Páginas privadas
import { GestionProductosPage } from "./modules/productos/pages/GestionProductosPage";
import { ConfigPage } from "./modules/config/pages/ConfigPage";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CarritoProvider>
          <div className="min-h-screen flex flex-col bg-blanco text-negro">
            <Navbar />

            <main className="flex-1 pb-10">
              <Routes>
                {/* Rutas públicas */}
                <Route path="/" element={<InicioPage />} />
                <Route path="/catalogo" element={<CatalogoPage />} />
                <Route path="/mayorista" element={<MayoristaPage />} />
                <Route path="/carrito" element={<CarritoPage />} />
                <Route path="/login" element={<LoginPage />} />

                {/* Gestión de Productos (Admin y Ventas según permisos) */}
                <Route
                  element={<RutaProtegida rolesPermitidos={["Admin", "Ventas"]} />}
                >
                  <Route
                    path="/admin/productos"
                    element={<GestionProductosPage />}
                  />
                </Route>

                {/* Configuración General (Exclusivo Admin) */}
                <Route element={<RutaProtegida rolesPermitidos={["Admin"]} />}>
                  <Route path="/admin/config" element={<ConfigPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </CarritoProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;