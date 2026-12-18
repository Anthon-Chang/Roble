import storeAuth from "../context/storeAuth";
import { Forbidden } from "../pages/Forbidden";
import PropTypes from 'prop-types'

export default function PrivateRouteWithRole({ children }) {
  const { rol } = storeAuth();

  // ⛔ Bloquea SOLO a clientes
  if (rol === "cliente") {
    return <Forbidden />;
  }

  // ✅ Otros roles sí pasan
  return children;
}

PrivateRouteWithRole.propTypes = {
    children: PropTypes.node,
}
