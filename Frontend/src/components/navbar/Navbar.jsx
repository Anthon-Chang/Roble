import { Link } from "react-router";
import logo from "../../assets/logo.webp";
import logoDarkMode from "../../assets/dark.png";
import PropTypes from 'prop-types'

const Navbar = ({ darkMode, setDarkMode }) => {

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white dark:bg-gray-800 shadow-md transition-colors">
      <div className="mx-auto h-28 md:h-20 flex flex-wrap content-center md:flex-nowrap justify-between items-center gap-x-3 px-4">

        {/* LOGO */}
        <p className="flex items-center gap-2 font-bold text-2xl text-[#87431b] dark:text-amber-400">
          <img src={logo} alt="logoRoble" width={64} height={64} className="w-12 h-12 md:w-16 md:h-16" />
          Roble
        </p>

        {/* MENÚ */}
        <ul className="order-3 w-full md:order-none md:w-auto flex gap-5 justify-center mt-1 md:mt-0">
          <li><Link to="/" className="font-bold hover:text-amber-700 dark:hover:text-amber-400 dark:text-white">Inicio</Link></li>
          <li><Link to="/verPlano" className="font-bold hover:text-amber-700 dark:hover:text-amber-400 dark:text-white">carpinteros</Link></li>
        </ul>

        {/* LOGIN + DARKMODE (REORDENADO) */}
        <ul className="flex justify-center items-center gap-3">

          {/* Iniciar sesión primero */}
          <li>
            <Link
              to="/login"
              className="block bg-amber-700 px-4 py-1 text-white rounded-2xl text-center whitespace-nowrap hover:bg-amber-800"
            >
              Iniciar sesión
            </Link>
          </li>

          {/* Modo oscuro */}
          <li>
            <button type="button" onClick={() => setDarkMode(!darkMode)} aria-label="Cambiar modo oscuro" aria-pressed={darkMode} title="Cambiar modo oscuro" className="block cursor-pointer">
              <img src={logoDarkMode} alt="" width={35} height={35} />
            </button>
          </li>

        </ul>
        
      </div>
    </header>
  );
};

export default Navbar;

Navbar.propTypes = {
    darkMode: PropTypes.bool,
    setDarkMode: PropTypes.func,
}
