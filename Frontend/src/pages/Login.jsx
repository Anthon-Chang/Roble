import { useState } from "react"
import { MdVisibility, MdVisibilityOff } from "react-icons/md"
import { Link, useNavigate } from "react-router"
import { ToastContainer } from 'react-toastify'
import { useForm } from 'react-hook-form'
import storeAuth from "../context/storeAuth"
import logo from '../../public/images/login_2.webp'
import { toast } from 'react-toastify'
import { loginUnificado } from '../services/clienteService'
import { reglaEmail, reglaPasswordLogin } from "../helpers/validaciones"

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    // Cuando el mismo correo+contraseña son válidos como cliente y como carpintero a la vez,
    // se guardan aquí las dos respuestas (ya autenticadas) para que el usuario elija con cuál entrar.
    const [opcionesRol, setOpcionesRol] = useState(null);

    const navigate = useNavigate()
    const { register, handleSubmit, formState: { errors } } = useForm()
    const { setToken, setRol } = storeAuth()

    const entrarCon = (data) => {
        setRol(data.rol)      // primero el rol, para que ya esté guardado cuando App.jsx llame a profile()
        setToken(data.token)
        setOpcionesRol(null)
        navigate("/dashboard")
    }

    // Login único para administrador, carpintero y cliente: el rol lo determina
    // la respuesta del backend (ver loginUnificado en clienteService.js), no una
    // elección previa del usuario.
    const loginUser = async (dataForm) => {
        const toastId = toast.loading("Procesando solicitud...")
        try {
            const data = await loginUnificado(dataForm)
            toast.dismiss(toastId)
            if (data.requiereSeleccionRol) {
                // El correo y la contraseña ingresados son válidos tanto para una cuenta
                // de cliente como de carpintero: se le pregunta al usuario con cuál entrar.
                setOpcionesRol(data)
                return
            }
            entrarCon(data)
        } catch (error) {
            toast.dismiss(toastId)
            toast.error(error.response?.data?.msg || "No se pudo iniciar sesión")
        }
    }


    return (
    <div className="relative h-screen w-full flex justify-center items-center">
    {/* Imagen de fondo */}
    <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${logo})`, opacity: 0.7 }} // Ajusta 0.3 a tu gusto
    />

    {/* Contenido encima */}
    <ToastContainer />

        <div className="w-11/12 sm:w-150 min-h-[700px] bg-white/80 dark:bg-[#1e2939]/80 p-8 rounded-xl shadow-xl backdrop-blur flex flex-col items-left justify-center">



            <h1 className="text-3xl font-semibold text-center">Bienvenido(a)</h1>
            <p className="text-gray-600 dark:text-gray-300 text-center my-4">
                Por favor ingresa tus datos
            </p>

            {/* Formulario */}
            <form onSubmit={handleSubmit(loginUser)}>

                {/* Correo */}
                <div className="mb-3">
                    <label htmlFor="campo-email" className="block text-sm font-semibold mb-1">Correo electrónico</label>
                    <input id="campo-email"
                        type="email"
                        placeholder="Ingresa tu correo"
                        className="w-full rounded-md border border-gray-300 focus:ring-1 px-2 py-1"
                        autoComplete="username"
                        {...register("email", reglaEmail)}
                    />
                    {errors.email && <p className="text-red-800">{errors.email.message}</p>}
                </div>

                {/* Contraseña */}
                <div className="mb-3">
                    <label htmlFor="campo-password" className="block text-sm font-semibold mb-1">Contraseña</label>

                    <div className="relative">
                        <input id="campo-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="************"
                            className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 "
                            autoComplete="current-password"
                            {...register("password", reglaPasswordLogin)}
                        />

                        <button
                            type="button"
                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                        >
                            {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                        </button>
                    </div>
                        {errors.password && <p className="text-red-800">{errors.password.message}</p>}
                </div>

                {/* Botón login */}
                <button className="py-2 w-full bg-[#f59e0b] text-white rounded-xl
                    hover:bg-[#bb4d00] transition">
                    Iniciar sesión
                </button>

            </form>

            {/* Separador */}
            <div className="mt-6 flex items-center text-gray-500">
                <hr className="flex-1" />
                <span className="px-2 text-sm">O</span>
                <hr className="flex-1" />
            </div>

            {/* Registrarse: mismo ancho/alto que el botón de Iniciar sesión */}
            <Link
                to="/register"
                className="mt-4 py-2 w-full block text-center bg-[#f59e0b] text-white rounded-xl
                    hover:bg-[#bb4d00] transition"
            >
                Registrarse
            </Link>

            {/* Olvidaste tu contraseña */}
            <div className="mt-5 text-xs text-left">
                <Link to="/forgot/id" className="underline text-gray-700 hover:text-gray-900 dark:hover:text-white">
                    ¿Olvidaste tu contraseña?
                </Link>
            </div>

            {/* Enlace inferior */}
            <div className="mt-3 text-sm">
                <Link to="/" className="py-2 px-5 bg-[#f59e0b] text-white rounded-xl hover:bg-[#bb4d00] transition">
                    Regresar
                </Link>
            </div>
        </div>

        {/* Modal: el correo y la contraseña son válidos para una cuenta de cliente y una de
            carpintero a la vez, así que el usuario debe elegir con cuál rol quiere ingresar. */}
        {opcionesRol && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="w-full max-w-sm rounded-xl bg-white dark:bg-[#1e2939] shadow-xl overflow-hidden">
                    <div className="bg-amber-700 text-white px-5 py-3">
                        <h2 className="text-lg font-semibold">¿Cómo deseas ingresar?</h2>
                    </div>
                    <div className="p-5 space-y-3">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            Este correo tiene una cuenta registrada como cliente y otra como carpintero.
                            Elige con cuál rol quieres iniciar sesión.
                        </p>

                        <button
                            type="button"
                            onClick={() => entrarCon(opcionesRol.cliente)}
                            className="w-full py-2 bg-[#f59e0b] text-white rounded-xl hover:bg-[#bb4d00] transition"
                        >
                            Ingresar como Cliente
                        </button>
                        <button
                            type="button"
                            onClick={() => entrarCon(opcionesRol.carpintero)}
                            className="w-full py-2 bg-[#f59e0b] text-white rounded-xl hover:bg-[#bb4d00] transition"
                        >
                            Ingresar como Carpintero
                        </button>

                        <button
                            type="button"
                            onClick={() => setOpcionesRol(null)}
                            className="w-full py-1.5 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-white underline"
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        )}

    </div>
);

};

export default Login;
