import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { enviarPropuesta, mensajeError } from "../../services/propuestaService"
import { reglaMaxPalabras, contarPalabras } from "../../helpers/validaciones"
import FileUploadField from "../common/FileUploadField.jsx"
import PropTypes from 'prop-types'

const FORMATOS_VALIDOS = [".obj", ".glb", ".gltf"]
const MAX_PALABRAS_DESC = 50

// Formulario del carpintero aprobado para enviar una propuesta de diseño 3D (HU-011)
// sobre un proyecto del que es dueño.
const FormPropuesta = ({ proyectoId, onEnviada }) => {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm()
  const [progreso, setProgreso] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [archivoModelo, setArchivoModelo] = useState(null)
  const [estadoArchivo, setEstadoArchivo] = useState("idle") // idle | uploading | success | error
  const [errorArchivo, setErrorArchivo] = useState("")
  const descripcionValor = watch("description", "")

  const elegirModelo = (file) => {
    const extension = `.${file.name.split(".").pop().toLowerCase()}`
    if (!FORMATOS_VALIDOS.includes(extension)) {
      toast.error(`Formato no permitido. Usa: ${FORMATOS_VALIDOS.join(", ")}`)
      setEstadoArchivo("error")
      setErrorArchivo(`Formato no permitido. Usa: ${FORMATOS_VALIDOS.join(", ")}`)
      return
    }
    setArchivoModelo(file)
    setEstadoArchivo("idle")
    setErrorArchivo("")
    setValue("modelo", [file])
  }

  const quitarModelo = () => {
    setArchivoModelo(null)
    setEstadoArchivo("idle")
    setErrorArchivo("")
    setValue("modelo", undefined)
  }

  const onSubmit = async (dataForm) => {
    const archivo = dataForm.modelo?.[0]
    if (!archivo) return toast.error("Debes seleccionar un archivo 3D (.obj, .glb o .gltf)")

    const extension = `.${archivo.name.split(".").pop().toLowerCase()}`
    if (!FORMATOS_VALIDOS.includes(extension)) {
      return toast.error(`Formato no permitido. Usa: ${FORMATOS_VALIDOS.join(", ")}`)
    }

    setEnviando(true)
    setEstadoArchivo("uploading")
    setProgreso(0)
    try {
      const { msg } = await enviarPropuesta(
        { proyectoId, description: dataForm.description, archivo },
        setProgreso
      )
      toast.success(msg || "¡Propuesta enviada correctamente!")
      setEstadoArchivo("success")
      reset()
      setArchivoModelo(null)
      onEnviada?.()
    } catch (error) {
      toast.error(mensajeError(error, "No se pudo enviar la propuesta"))
      setEstadoArchivo("error")
      setErrorArchivo("No se pudo subir el archivo, vuelve a intentarlo")
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-5 space-y-4 max-w-xl">
      <h2 className="font-bold text-lg text-gray-700">Enviar propuesta de diseño 3D</h2>

      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-600">
          Descripción (opcional)
        </label>
        <textarea
          placeholder="Notas sobre la propuesta"
          className="block w-full rounded-md border border-gray-300 py-1 px-2 text-gray-700"
          {...register("description", reglaMaxPalabras("La descripción", MAX_PALABRAS_DESC, false))}
        />
        <div className="flex justify-between items-start mt-1">
          {errors.description ? <p className="text-red-600 text-sm">{errors.description.message}</p> : <span />}
          <p className={`text-xs ml-2 whitespace-nowrap ${contarPalabras(descripcionValor) > MAX_PALABRAS_DESC ? "text-red-600" : "text-gray-400"}`}>
            {contarPalabras(descripcionValor)}/{MAX_PALABRAS_DESC} palabras
          </p>
        </div>
      </div>

      <FileUploadField
        id="modeloPropuestaInput"
        label="Archivo 3D (.obj, .glb, .gltf)"
        hint=".obj, .glb o .gltf"
        accept=".obj,.glb,.gltf"
        file={archivoModelo}
        status={enviando ? "uploading" : estadoArchivo}
        progress={enviando ? progreso : undefined}
        errorMessage={errorArchivo}
        onFileSelected={elegirModelo}
        onClear={quitarModelo}
        disabled={enviando}
      />

      <button
        type="submit"
        disabled={enviando}
        className="px-5 py-2 bg-amber-700 text-white rounded-lg hover:bg-amber-800 disabled:opacity-50"
      >
        {enviando ? `Enviando... ${progreso}%` : "Enviar propuesta"}
      </button>
    </form>
  )
}

export default FormPropuesta

FormPropuesta.propTypes = {
    proyectoId: PropTypes.string,
    onEnviada: PropTypes.func,
}
