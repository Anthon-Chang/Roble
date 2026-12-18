import { useState } from "react";
import { FaFacebook } from "react-icons/fa";
import { FaSquareInstagram } from "react-icons/fa6";
import { FaXTwitter } from "react-icons/fa6";
import contac from '../assets/contacto.webp'

const CORREO_CONTACTO = "admin_Roble@gmail.com"

const Contactanos = () => {
  const [aviso, setAviso] = useState("")

  // No hay endpoint de contacto: se abre el correo del visitante con el mensaje ya escrito
  const enviar = (e) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const cuerpo = `${d.get("mensaje")}\n\n${d.get("nombre")} ${d.get("apellido")}\n${d.get("correo")}`
    window.location.href = `mailto:${CORREO_CONTACTO}?subject=${encodeURIComponent("Consulta desde Roble")}&body=${encodeURIComponent(cuerpo)}`
    setAviso("¡Gracias! Se abrirá tu aplicación de correo: pulsa enviar allí para completar. Si no se abre, escríbenos a " + CORREO_CONTACTO)
  }

  return (
    <footer id="contactanos" className="bg-[#fff7ed] dark:bg-[#1e2939] p-8 sm:p-16 space-y-10">
      <h2 className="text-4xl font-extrabold text-amber-800 text-left mb-1">Contáctanos</h2>
      <span className="block h-1 w-24 bg-amber-900 mx-15 mt-2 rounded-full"></span>

      <div className="flex flex-col lg:flex-row justify-center items-center">
        <img 
            src={contac}
            alt="contacto"
            className="w-full max-w-md lg:max-w-xl h-auto object-contain mx-auto"
        />

  <form onSubmit={enviar} className="w-full max-w-lg bg-white dark:bg-[#1a222e] p-6 rounded-lg shadow-md mx-auto">
      <fieldset className="space-y-4">
          <legend className="text-xl font-semibold text-amber-800 dark:text-amber-400 text-center">
          Para más información
          </legend>

          <input
          type="text"
          placeholder="Nombre" name="nombre" aria-label="Nombre" required
          className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <input
          type="text"
          placeholder="Apellido" name="apellido" aria-label="Apellido"
          className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <input
          type="email"
          placeholder="Correo" name="correo" aria-label="Correo"
          className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <textarea
          placeholder="Escribe tu mensaje" name="mensaje" aria-label="Escribe tu mensaje" required
          className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-4 resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          ></textarea>

          <button
          type="submit"
          className="w-full bg-amber-950 dark:bg-amber-700 text-white py-2 rounded-md hover:bg-amber-800 dark:hover:bg-amber-600 transition-colors"
          >
          Enviar
          </button>
          {aviso && <p role="status" className="text-sm text-center">{aviso}</p>}
      </fieldset>
  </form>
</div>


      <div className="text-center space-y-4">
        <p className="text-2xl font-bold text-amber-800">Redes Sociales</p>
        <div className="flex justify-center gap-6 text-amber-800 text-2xl">
          <a href="https://www.facebook.com" aria-label="Facebook" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
          <a href="https://www.instagram.com" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><FaSquareInstagram /></a>
          <a href="https://twitter.com" aria-label="X (Twitter)" target="_blank" rel="noopener noreferrer"><FaXTwitter /></a>
        </div>
      </div>
    </footer>
  );
};

export default Contactanos;
