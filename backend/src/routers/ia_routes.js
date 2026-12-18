import { Router } from "express"
import { generarImagen } from "../controllers/ia_controller.js"
import { verificarTokenJWT } from "../middlewares/JWT.js"
import { carpinteroAprobado } from "../middlewares/roles.js"
import { limitadorIA } from "../middlewares/limitadores.js"

const router = Router()

// Cada imagen consume cuota de HuggingFace: solo carpinteros aprobados y con límite
router.post("/imagen", limitadorIA, verificarTokenJWT, carpinteroAprobado, generarImagen)

export default router
