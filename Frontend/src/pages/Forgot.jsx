import {Link} from 'react-router'
import { useForm } from 'react-hook-form';
import { ToastContainer, toast} from 'react-toastify'
import { recuperarPasswordUnificado } from '../services/clienteService'
import { reglaEmail } from "../helpers/validaciones"


export const Forgot = () => {

    const { register, handleSubmit, formState: { errors } } = useForm()

    const sendMail = async ({ email }) => {
        const toastId = toast.loading("Procesando solicitud...")
        try {
            const data = await recuperarPasswordUnificado(email)
            toast.dismiss(toastId)
            toast.success(data?.msg || "Revisa tu correo electrónico")
        } catch (error) {
            toast.dismiss(toastId)
            toast.error(error.response?.data?.msg || "No se pudo procesar la solicitud")
        }
    }


    return (

        <div className="flex flex-col sm:flex-row h-screen">

            <ToastContainer/>

            <div className="w-full sm:w-1/2 h-screen bg-white dark:bg-[#1e2939] flex justify-center items-center">

                <div className="md:w-4/5 sm:w-full">

                    <h1 className="text-3xl font-semibold mb-2 text-center uppercase ">!Olvidaste tu contraseña¡</h1>
                    <small className="text-gray-400 block my-4 text-sm">No te preocupes</small>


                    {/* Formulario */}
                    <form onSubmit={handleSubmit(sendMail)}>

                        {/* Campo correo electrónico */}
                        <div className="mb-1">
                            <label htmlFor="campo-email" className="mb-2 block text-sm font-semibold">Correo electrónico</label>
                            <input id="campo-email" type="email" placeholder="Ingresa un correo electrónico válido" className="block w-full rounded-md border border-gray-300 py-1 px-1.5 text-gray-500"
                            {...register("email",  reglaEmail)}
                            />
                            {errors.email && <p className="text-red-800">{errors.email.message}</p>}
                        </div>


                        {/* Botón Forgot password */}
                        <div className="mb-3">
                            <button className="bg-[#f59e0b] text-white border py-2 w-full rounded-xl mt-5 hover:scale-105 duration-300 hover:bg-[#bb4d00] hover:text-white">Enviar correo 
                            </button>
                        </div>

                    </form>


                    <div className="mt-5 text-xs border-b-2 py-4 "/>


                    {/* Enlace para iniciar sesión si ya posee una cuenta */}
                    <div className="mt-3 text-sm flex justify-between items-center">
                        <p>¿Ya posees una cuenta?</p>
                        <Link to="/login" className="py-2 px-5 bg-[#f59e0b] text-white border rounded-xl hover:scale-110 duration-300 hover:bg-[#bb4d00] hover:text-white">Iniciar sesión</Link>
                    </div>

                </div>

            </div>

            {/* Imagen */}
            <div className="w-full sm:w-1/2 h-1/3 sm:h-screen bg-[url('/public/images/forgot.webp')] 
                bg-no-repeat bg-cover bg-center sm:block hidden">
            </div>

        </div>
    )
}
