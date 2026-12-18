import storeAuth from "../context/storeAuth"
import { Forbidden } from "../pages/Forbidden"
import PropTypes from 'prop-types'

const AdminRoute = ({ children }) => {
  const rol = storeAuth((s) => s.rol)
  return rol === "administrador" ? children : <Forbidden />
}

export default AdminRoute

AdminRoute.propTypes = {
    children: PropTypes.node,
}
