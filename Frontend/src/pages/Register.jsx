import { useState } from "react"
import { MdVisibility, MdVisibilityOff } from "react-icons/md"
import { Link, useNavigate } from "react-router"
import { useForm } from "react-hook-form"
import { ToastContainer, toast } from "react-toastify"
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google"
import axios from "axios"
import { useFetch } from "../hooks/useFetch"
import storeAuth from "../context/storeAuth"
import logo_forget from "../../public/images/login.webp"
import {
  reglaEmail, reglaPasswordNueva, reglaNombre, reglaCelular,
  reglaCedulaRuc, reglaMaxPalabras, soloDigitos, contarPalabras,
} from "../helpers/validaciones"

const MAX_PALABRAS_DIRECCION = 50

const inputCls =
    "block w-full rounded-md border border-gray-300 py-1 px-1.5 text-gray-500"

export const Register = () => {
    const [showPassword, setShowPassword] = useState(false)
    const [tipo, setTipo] = useState(null) // null | "carpintero" | "cliente"
    const [showAviso, setShowAviso] = useState(false)

    const fetchDataBackend = useFetch()
    const navigate = useNavigate()
    const { setToken, setRol } = storeAuth()
    const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
        shouldUnregister: true,
    })
    const direccionValor = watch("direccion", "")

    const registroGoogleSuccess = async (credentialResponse) => {
        if (!tipo) {
            toast.error("Primero elige si eres cliente o carpintero")
            return
        }
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`,
                { credential: credentialResponse.credential, rol: tipo }
            )
            setToken(response.data.token)
            setRol(response.data.rol)
            navigate("/dashboard")
        } catch (error) {
            console.error(error)
            toast.error(error.response?.data?.msg || "No se pudo registrar con Google")
        }
    }

    const elegirTipo = (nuevoTipo) => {
        if (nuevoTipo === tipo) return
        reset()
        setTipo(nuevoTipo)
        setShowAviso(nuevoTipo === "carpintero")
    }

    const registerUser = async (dataForm) => {
        const url =
            tipo === "carpintero"
                ? `${import.meta.env.VITE_BACKEND_URL}/api/carpintero/registro`
                : `${import.meta.env.VITE_BACKEND_URL}/api/cliente/registro`
        const datosAEnviar = { ...dataForm }
        delete datosAEnviar.confirmpassword
        try {
            await fetchDataBackend(url, datosAEnviar, "POST")
            reset()
        } catch {
            // useFetch ya muestra el toast con el error
        }
    }

    const btnTipo = (valor) =>
        `flex-1 py-2 rounded-xl border font-semibold transition ${
            tipo === valor
                ? "bg-[#f59e0b] text-white border-[#f59e0b]"
                : "bg-white text-gray-700 border-gray-300 hover:border-[#f59e0b]"
        }`

    return (
        <div className="flex flex-col sm:flex-row min-h-screen">
            <ToastContainer />

            {/* Modal de advertencia para carpinteros */}
            {showAviso && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
                    <div className="bg-white dark:bg-[#1e2939] rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
                        <h2 className="text-xl font-bold text-amber-700">⚠️ Aviso importante</h2>
                        <p className="text-sm">
                            Tu perfil como carpintero será <b>supervisado por el administrador</b>.
                            Después de registrarte y subir tu CV, el administrador lo revisará y
                            tu perfil será <b>aprobado o rechazado</b>.
                        </p>
                        <p className="text-sm">
                            Hasta que sea aprobado no podrás publicar mobiliario, modelos 3D ni
                            registrar proyectos. Te avisaremos por correo del resultado.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                type="button"
                                onClick={() => { setShowAviso(false); setTipo(null) }}
                                className="px-4 py-2 rounded-xl border border-gray-300 text-sm"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAviso(false)}
                                className="px-4 py-2 rounded-xl bg-[#f59e0b] text-white text-sm hover:bg-[#bb4d00]"
                            >
                                Entendido, continuar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="w-full sm:w-1/2 min-h-screen bg-white dark:bg-[#1e2939] flex justify-center items-center py-10">
                <div className="md:w-4/5 sm:w-full px-4">
                    <h1 className="text-3xl font-semibold mb-2 text-center">Bienvenido(a)</h1>
                    <small className="text-gray-400 block my-4 text-sm text-center">
                        ¿Cómo quieres registrarte?
                    </small>

                    {/* Botones de tipo de cuenta */}
                    <div className="flex gap-3 mb-5">
                        <button type="button" className={btnTipo("carpintero")} onClick={() => elegirTipo("carpintero")}>
                            Soy carpintero
                        </button>
                        <button type="button" className={btnTipo("cliente")} onClick={() => elegirTipo("cliente")}>
                            Soy cliente
                        </button>
                    </div>

                    {tipo === "carpintero" && !showAviso && (
                        <p className="mb-4 text-xs rounded-md bg-amber-50 text-amber-800 border border-amber-300 p-2">
                            Tu perfil será supervisado por el administrador y podrá ser aprobado o rechazado.
                        </p>
                    )}

                    {/* Registro con Google: usa el tipo elegido arriba (cliente/carpintero) */}
                    <div className="flex flex-col items-center gap-2 mb-5">
                        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                            <GoogleLogin
                                onSuccess={registroGoogleSuccess}
                                onError={() => toast.error("Error al registrarse con Google")}
                            />
                        </GoogleOAuthProvider>
                        {!tipo && (
                            <p className="text-xs text-gray-400">
                                Elige primero &quot;Soy carpintero&quot; o &quot;Soy cliente&quot; para continuar con Google.
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-3 mb-5 text-xs text-gray-400">
                        <div className="flex-1 h-px bg-gray-200" />
                        o regístrate con tus datos
                        <div className="flex-1 h-px bg-gray-200" />
                    </div>

                    {tipo && (
                        <form onSubmit={handleSubmit(registerUser)}>
                            <div className="mb-3">
                                <label htmlFor="campo-nombre" className="mb-2 block text-sm font-semibold">Nombre</label>
                                <input id="campo-nombre" type="text" placeholder="Ingresa tu nombre" className={inputCls}
                                    {...register("nombre", reglaNombre("El nombre"))} />
                                {errors.nombre && <p className="text-red-800">{errors.nombre.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="campo-apellido" className="mb-2 block text-sm font-semibold">Apellido</label>
                                <input id="campo-apellido" type="text" placeholder="Ingresa tu apellido" className={inputCls}
                                    {...register("apellido", reglaNombre("El apellido"))} />
                                {errors.apellido && <p className="text-red-800">{errors.apellido.message}</p>}
                            </div>

                            {tipo === "carpintero" && (
                                <>
                                    <div className="mb-3">
                                        <label htmlFor="campo-direccion" className="mb-2 block text-sm font-semibold">Dirección</label>
                                        <input id="campo-direccion" type="text" placeholder="Ingresa tu dirección" className={inputCls}
                                            {...register("direccion", reglaMaxPalabras("La dirección", MAX_PALABRAS_DIRECCION))} />
                                        <div className="flex justify-between items-start mt-1">
                                            {errors.direccion ? <p className="text-red-800 text-sm">{errors.direccion.message}</p> : <span />}
                                            <p className={`text-xs ml-2 whitespace-nowrap ${contarPalabras(direccionValor) > MAX_PALABRAS_DIRECCION ? "text-red-600" : "text-gray-400"}`}>
                                                {contarPalabras(direccionValor)}/{MAX_PALABRAS_DIRECCION} palabras
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="campo-anios_experiencia" className="mb-2 block text-sm font-semibold">Años de experiencia</label>
                                        <input id="campo-anios_experiencia" type="number" min="0" placeholder="0" className={inputCls}
                                            {...register("anios_experiencia", {
                                                required: "Los años de experiencia son obligatorios",
                                                min: { value: 0, message: "No puede ser negativo" },
                                                max: { value: 70, message: "Valor no realista (máx. 70)" },
                                                validate: (v) => Number.isInteger(Number(v)) || "Debe ser un número entero",
                                            })} />
                                            {errors.anios_experiencia && <p className="text-red-800">{errors.anios_experiencia.message}</p>}
                                    </div>
                                </>
                            )}

                            {tipo === "cliente" && (
                                <div className="mb-3">
                                    <label htmlFor="campo-cedula" className="mb-2 block text-sm font-semibold">Cédula o Ruc</label>
                                    <input id="campo-cedula" type="text" inputMode="numeric" maxLength={13} onInput={soloDigitos(13)}
                                        placeholder="Cédula o RUC (10 a 13 dígitos)" className={inputCls}
                                        {...register("cedula", reglaCedulaRuc(false))} />
                                    {errors.cedula && <p className="text-red-800">{errors.cedula.message}</p>}
                                </div>
                            )}

                            <div className="mb-3">
                                <label htmlFor="campo-celular" className="mb-2 block text-sm font-semibold">Celular</label>
                                <input id="campo-celular" type="text" inputMode="tel" maxLength={10} onInput={soloDigitos(10)}
                                    placeholder="10 dígitos" className={inputCls}
                                    {...register("celular", reglaCelular())} />
                                {errors.celular && <p className="text-red-800">{errors.celular.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="campo-email" className="mb-2 block text-sm font-semibold">Correo electrónico</label>
                                <input id="campo-email" type="email" placeholder="Ingresa tu correo electrónico" className={inputCls}
                                    {...register("email",  reglaEmail)} />
                                {errors.email && <p className="text-red-800">{errors.email.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="campo-password" className="block text-sm font-semibold mb-1">Contraseña</label>
                                <div className="relative">
                                    <input id="campo-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Más de 10 caracteres"
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10"
                                        {...register("password", reglaPasswordNueva)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700 dark:hover:text-white"
                                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    >
                                        {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-red-800">{errors.password.message}</p>}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="campo-confirmpassword" className="block text-sm font-semibold mb-1">Confirmar contraseña</label>
                                <input id="campo-confirmpassword"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Repite la contraseña"
                                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                                    {...register("confirmpassword", {
                                        required: "Debes confirmar la contraseña",
                                        validate: (v) => v === watch("password") || "Las contraseñas no coinciden",
                                    })}
                                />
                                {errors.confirmpassword && <p className="text-red-800">{errors.confirmpassword.message}</p>}
                            </div>

                            <div className="mb-3">
                                <button type="submit" disabled={isSubmitting} className="bg-[#f59e0b] text-white border py-2 w-full rounded-xl mt-5 hover:scale-105 duration-300 hover:bg-[#bb4d00] disabled:opacity-60 disabled:cursor-not-allowed">
                                    {isSubmitting ? "Registrando..." : `Registrarse como ${tipo}`}
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="mt-3 text-sm flex justify-between items-center">
                        <p>¿Ya posees una cuenta?</p>
                        <Link to="/login" className="py-2 px-5 bg-[#f59e0b] text-white border rounded-xl hover:scale-110 duration-300 hover:bg-[#bb4d00]">
                            Iniciar sesión
                        </Link>
                    </div>
                </div>
            </div>

            <div className="hidden sm:block sm:w-1/2">
                <img src={logo_forget} alt="logo_login" className="w-full h-full object-cover" />
            </div>
        </div>
    )
}