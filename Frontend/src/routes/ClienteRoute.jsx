import storeAuth from "../context/storeAuth"
import { Forbidden } from "../pages/Forbidden"
import PropTypes from 'prop-types'

const ClienteRoute = ({ children }) => {
  const rol = storeAuth((s) => s.rol)
  return rol === "cliente" ? children : <Forbidden />
}

export default ClienteRoute

ClienteRoute.propTypes = {
    children: PropTypes.node,
}
