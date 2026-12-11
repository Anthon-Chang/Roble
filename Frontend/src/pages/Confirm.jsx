import {Link} from 'react-router'
import {useParams, useSearchParams} from 'react-router'
import { useEffect } from 'react'
import { ToastContainer} from 'react-toastify'
import { useFetch } from '../hooks/useFetch'
import FConfirm from '../assets/confirm.png'


export const Confirm = () => {

   const fetchDataBackend = useFetch()
    const { token } = useParams()
    const [searchParams] = useSearchParams()
    const rol = searchParams.get('rol') === 'cliente' ? 'cliente' : 'carpintero'
    
    const verifyToken = async()=>{
        const url = `${import.meta.env.VITE_BACKEND_URL}/api/${rol}/confirmar/${token}`
        await fetchDataBackend(url)
    }

    useEffect(() => {
        verifyToken()
    },[])

    return (
        
        <div className="flex flex-col items-center justify-center h-screen">

            <ToastContainer/>

            <img className="object-cover h-80 w-80 border-solid border-slate-600" src={FConfirm} alt="image description"/>

            <div className="flex flex-col items-center justify-center">
                <p className="text-3xl md:text-4xl lg:text-5xl mt-12">Muchas Gracias</p>
                <p className="md:text-lg lg:text-xl text-gray-600 mt-8">Ya puedes iniciar sesión</p>
                <Link to="/login" className="p-3 m-5 w-full text-center bg-gray-600 text-slate-300 border rounded-xl hover:scale-110 duration-300 hover:bg-gray-900 hover:text-white">Login</Link>
            </div>

        </div>
    )
}