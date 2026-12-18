import {Link} from 'react-router'
import {useParams, useSearchParams} from 'react-router'
import { useEffect, useState } from 'react'
import { ToastContainer} from 'react-toastify'
import { useFetch } from '../hooks/useFetch'
import FConfirm from '../assets/confirm.webp'


export const Confirm = () => {

   const fetchDataBackend = useFetch()
    const { token } = useParams()
    const [estado, setEstado] = useState("cargando")
    const [searchParams] = useSearchParams()
    const rol = searchParams.get('rol') === 'cliente' ? 'cliente' : 'carpintero'
    
    const verifyToken = async()=>{
        const url = `${import.meta.env.VITE_BACKEND_URL}/api/${rol}/confirmar/${token}`
        try {
            await fetchDataBackend(url)
            setEstado("ok")
        } catch {
            setEstado("error")
        }
    }

    useEffect(() => {
        verifyToken()
    },[])

    return (
        
        <div className="flex flex-col items-center justify-center h-screen">

            <ToastContainer/>

            <img className="object-cover h-80 w-80 border-solid border-slate-600" src={FConfirm} alt="image description"/>

            <div className="flex flex-col items-center justify-center">
                <p className="text-3xl md:text-4xl lg:text-5xl mt-12">{estado === "ok" ? "Muchas Gracias" : estado === "error" ? "No se pudo confirmar" : "Verificando..."}</p>
                <p className="md:text-lg lg:text-xl text-gray-600 mt-8">{estado === "ok" ? "Ya puedes iniciar sesión" : estado === "error" ? "El enlace no es válido o ya fue usado" : "Estamos validando tu enlace"}</p>
                <Link to="/login" className="p-3 m-5 w-full text-center bg-gray-600 text-slate-300 border rounded-xl hover:scale-110 duration-300 hover:bg-gray-900 hover:text-white">Login</Link>
            </div>

        </div>
    )
}