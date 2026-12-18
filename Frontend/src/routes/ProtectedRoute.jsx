import { Navigate } from "react-router"
import storeAuth from "../context/storeAuth"
import PropTypes from 'prop-types'

const ProtectedRoute = ({ children }) => {

    const token = storeAuth(state => state.token)
    
    return token ?  children  : <Navigate to="/login" replace />
}

export default ProtectedRoute

ProtectedRoute.propTypes = {
    children: PropTypes.node,
}
