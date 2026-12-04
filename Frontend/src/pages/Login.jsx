import { useState } from "react"
import { MdVisibility, MdVisibilityOff } from "react-icons/md"
import { Link, useNavigate } from "react-router"
import {useFetch} from '../hooks/useFetch'
import { ToastContainer } from 'react-toastify'
import { useForm } from 'react-hook-form'
import storeAuth from "../context/storeAuth"
import logo from '../../public/images/login_2.webp'
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { toast } from 'react-toastify'
import { loginUnificado } from '../services/clienteService'
import { reglaEmail, reglaPasswordLogin } from "../helpers/validaciones"

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    // Solo se usa si la cuenta de Google es nueva (si ya existe, el backend respeta su rol registrado)
    const [rolGoogle, setRolGoogle] = useState("cliente");

    const navigate = useNavigate()
    const { register, handleSubmit, formState: { errors } } = useForm()
    const  fetchDataBackend = useFetch()
    const { setToken, setRol } = storeAuth()
    const loginGoogleSuccess = async (credentialResponse) => {
    try {
        const response = await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`,
            {
                credential: credentialResponse.credential,
                rol: rolGoogle,
            }
        )

        setToken(response.data.token)
        setRol(response.data.rol)

        navigate("/dashboard")

    } catch (error) {
        console.error(error)
        toast.error(error.response?.data?.msg || "No se pudo iniciar sesión con Google")
    }
}
 
const loginAdmin = async (dataForm) => {
    const url = `${import.meta.env.VITE_BACKEND_URL}/api/admin/login`;

    const body = {
        email: dataForm.email,
        password: dataForm.password
    };

    const response = await fetchDataBackend(url, body, 'POST');

    if (response && response.token) {
        setToken(response.token);
        setRol(response.rol);
        navigate('/dashboard');
    }
};  

const loginUser = async (dataForm) => {
    const toastId = toast.loading("Procesando solicitud...")
    try {
        const data = await loginUnificado(dataForm)
        toast.dismiss(toastId)
        setRol(data.rol)      // primero el rol, para que ya esté guardado cuando App.jsx llame a profile()
        setToken(data.token)
        navigate("/dashboard")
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
                    <label className="block text-sm font-semibold mb-1">Correo electrónico</label>
                    <input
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
                    <label className="block text-sm font-semibold mb-1">Contraseña</label>

                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="************"
                            className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 "
                            autoComplete="current-password"
                            {...register("password", reglaPasswordLogin)}
                        />
                        {errors.password && <p className="text-red-800">{errors.password.message}</p>}

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                        >
                            {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                        </button>
                    </div>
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

            {/* Google */}
            <div className="w-full mt-5 flex flex-col items-center gap-3">
                <p className="text-xs text-gray-600 dark:text-gray-300">
                    Si es tu primera vez con Google, ¿cómo quieres ingresar?
                </p>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setRolGoogle("cliente")}
                        className={`px-4 py-1.5 rounded-xl text-sm font-semibold border transition ${
                            rolGoogle === "cliente"
                                ? "bg-[#f59e0b] text-white border-[#f59e0b]"
                                : "bg-transparent text-gray-700 dark:text-gray-200 border-gray-400 hover:border-[#f59e0b]"
                        }`}
                    >
                        Soy cliente
                    </button>
                    <button
                        type="button"
                        onClick={() => setRolGoogle("carpintero")}
                        className={`px-4 py-1.5 rounded-xl text-sm font-semibold border transition ${
                            rolGoogle === "carpintero"
                                ? "bg-[#f59e0b] text-white border-[#f59e0b]"
                                : "bg-transparent text-gray-700 dark:text-gray-200 border-gray-400 hover:border-[#f59e0b]"
                        }`}
                    >
                        Soy carpintero
                    </button>
                </div>

                <GoogleLogin
                    onSuccess={loginGoogleSuccess}
                    onError={() => {
                        toast.error("Error al iniciar sesión con Google")
                    }}
                />
            </div>
            {/* Acceso administrador */}
            <div className="mt-5 text-xs text-left">
                <Link to="/admin/login"
                    className="underline text-gray-700 hover:text-gray-900 dark:hover:text-white">
                    Iniciar sesión como administrador
                </Link>
            </div>


            {/* Olvidaste tu contraseña */}
            <div className="mt-5 text-xs text-left">
                <Link to="/forgot/id" className="underline text-gray-700 hover:text-gray-900 dark:hover:text-white">
                    ¿Olvidaste tu contraseña?
                </Link>
            </div>

            {/* Enlaces inferiores */}
            <div className="mt-3 flex justify-between text-sm">
                <Link to="/" className="py-2 px-5 bg-[#f59e0b] text-white rounded-xl hover:bg-[#bb4d00] transition">
                    Regresar
                </Link>
                <Link to="/register" className="py-2 px-5 bg-[#f59e0b] text-white rounded-xl hover:bg-[#bb4d00] transition">
                    Registrarse
                </Link>
            </div>
        </div>

        

    </div>
);

};

export default Login;

