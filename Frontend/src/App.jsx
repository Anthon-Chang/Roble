import PrivateRouteWithRole from './routes/PrivateRouteWithRole'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })))
const Forgot = lazy(() => import('./pages/Forgot').then((m) => ({ default: m.Forgot })))
const Confirm = lazy(() => import('./pages/Confirm').then((m) => ({ default: m.Confirm })))
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })))
import Dashboard from './layout/Dashboard'
const Profile = lazy(() => import('./pages/Profile'))
const List = lazy(() => import('./pages/List'))
const Details = lazy(() => import('./pages/Details'))
const Create = lazy(() => import('./pages/Create'))
const Update = lazy(() => import('./pages/Update'))
const Reset = lazy(() => import('./pages/Reset'))
const Panel = lazy(() => import('./pages/Panel'))
const ClienteInicio = lazy(() => import('./pages/ClienteInicio'))
import ViewPlane from './pages/ViewPlane'
import Navbar from './components/navbar/Navbar'
import Finish from './components/navbar/footer'
import { useState, useEffect, lazy, Suspense } from "react";
import PublicRoute from './routes/PublicRoute'
import ProtectedRoute from './routes/ProtectedRoute'
import storeProfile from './context/storeProfile'
import storeAuth from './context/storeAuth'
const Forbidden = lazy(() => import('./pages/Forbidden').then((m) => ({ default: m.Forbidden })))
import AdminRoute from './routes/AdminRoute'
const AdminPanel = lazy(() => import('./pages/AdminPanel'))
const AdminCarpinteroDetail = lazy(() => import('./pages/AdminCarpinteroDetail'))
import CarpinteroRoute from './routes/CarpinteroRoute'
const CarpinteroCV = lazy(() => import('./pages/CarpinteroCV'))
const PerfilEstado = lazy(() => import('./pages/PerfilEstado'))
const Modelos3D = lazy(() => import('./pages/Modelos3D'))
import ClienteRoute from './routes/ClienteRoute'
const Carpinteros = lazy(() => import('./pages/cliente/Carpinteros'))
const CarpinteroPerfil = lazy(() => import('./pages/cliente/CarpinteroPerfil'))
const Catalogo = lazy(() => import('./pages/cliente/Catalogo'))
const ModeloDetalle = lazy(() => import('./pages/cliente/ModeloDetalle'))
const SolicitarProyecto = lazy(() => import('./pages/cliente/SolicitarProyecto'))
const MisProyectos = lazy(() => import('./pages/cliente/MisProyectos'))
const Propuestas = lazy(() => import('./pages/Propuestas'))
const ChatProyecto = lazy(() => import('./pages/ChatProyecto'))
const Quejas = lazy(() => import('./pages/cliente/Quejas'))
const AdminQuejas = lazy(() => import('./pages/AdminQuejas'))
const AdminSanciones = lazy(() => import('./pages/AdminSanciones'))
const MisSanciones = lazy(() => import('./pages/MisSanciones'))
const Mensajes = lazy(() => import('./pages/Mensajes'))
import Landing from './pages/Landing'

const DashboardInicio = () => {
  const rol = storeAuth((state) => state.rol)
  if (rol === "administrador") return <Navigate to="/dashboard/admin" replace />
  if (rol === "carpintero") return <Navigate to="/dashboard/estado-perfil" replace />
  if (rol === "cliente") return <ClienteInicio />
  return <Panel />
}

function App() {

  const [darkMode, setDarkMode] = useState(false);
  
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const { profile} = storeProfile()
  const { token } = storeAuth()

  useEffect(() => {
    if(token){
      profile()
    }
  }, [token])

  return (
    <>
    <BrowserRouter>
    {!token && <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />}
      <main className={`${!token ? "pt-28 md:pt-20" : "pt-0"} min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white transition-colors`}>
      <Suspense fallback={<p role="status" className="p-8 text-center">Cargando...</p>}>
      <Routes>
        
        <Route element={<PublicRoute />}>
          <Route path="forbidden" element={<Forbidden />} />
          <Route index element={<Landing/>}/>
          <Route path='home' element={<Landing/>}/>
          <Route path='login' element={<Login/>}/>
          <Route path='register' element={<Register/>}/>
          <Route path='forgot/:id' element={<Forgot/>}/>
          <Route path='confirm/:token' element={<Confirm/>}/>
          <Route path='reset/:token' element={<Reset/>}/>
          <Route path='viewplane' element={<ViewPlane />} />  
          <Route path='/verPlano' element={<ViewPlane/>}/>
          <Route path='*' element={<NotFound />} />
        </Route>

        <Route path='dashboard/*' element={
            <ProtectedRoute>
              <Routes>
                <Route element={<Dashboard />}>
                  <Route index element={<DashboardInicio />} />
                  <Route path='profile' element={<Profile/>}/>
                  <Route path='list' element={<List/>}/>
                  <Route path='details/:id' element={<Details/>}/>
                  <Route path='create' element={
                    <PrivateRouteWithRole>
                      <Create />
                    </PrivateRouteWithRole>
                  } />
                  <Route path='update/:id' element={
                    <PrivateRouteWithRole>
                      <Update />
                    </PrivateRouteWithRole>
                  } /> 
                  <Route path='chat' element={<Navigate to="/dashboard/mensajes" replace />}/>
                  <Route path='admin' element={<AdminRoute><AdminPanel /></AdminRoute>} />
                  <Route path='admin/carpintero/:id' element={<AdminRoute><AdminCarpinteroDetail /></AdminRoute>} />
                  <Route path='admin/quejas' element={<AdminRoute><AdminQuejas /></AdminRoute>} />
                  <Route path='admin/sanciones' element={<AdminRoute><AdminSanciones /></AdminRoute>} />
                  <Route path='estado-perfil' element={<CarpinteroRoute><PerfilEstado /></CarpinteroRoute>} />
                  <Route path='cv' element={<CarpinteroRoute><CarpinteroCV /></CarpinteroRoute>} />
                  <Route path='modelos3d' element={<CarpinteroRoute><Modelos3D /></CarpinteroRoute>} />
                  <Route path='mis-sanciones' element={<CarpinteroRoute><MisSanciones /></CarpinteroRoute>} />
                  <Route path='explorar' element={<ClienteRoute><Carpinteros /></ClienteRoute>} />
                  <Route path='explorar/:id' element={<ClienteRoute><CarpinteroPerfil /></ClienteRoute>} />
                  <Route path='catalogo' element={<ClienteRoute><Catalogo /></ClienteRoute>} />
                  <Route path='catalogo/modelo/:id' element={<ClienteRoute><ModeloDetalle /></ClienteRoute>} />
                  <Route path='solicitar' element={<ClienteRoute><SolicitarProyecto /></ClienteRoute>} />
                  <Route path='mis-proyectos' element={<ClienteRoute><MisProyectos /></ClienteRoute>} />
                  <Route path='quejas' element={<ClienteRoute><Quejas /></ClienteRoute>} />
                  <Route path='propuestas/:id' element={<Propuestas />} />
                  <Route path='mensajes' element={<Mensajes />} />
                  <Route path='chat/:id' element={<ChatProyecto />} />
                </Route>
              </Routes>
            </ProtectedRoute>
            } />


      </Routes>
      </Suspense>
      </main>
    {!token && <Finish />}

    </BrowserRouter>
    </>
  )
}

export default App
