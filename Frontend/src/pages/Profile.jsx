import CardPassword from '../components/profile/CardPassword'
import { CardProfile } from '../components/profile/CardProfile'
import FormProfile from '../components/profile/FormProfile'
import storeProfile from '../context/storeProfile'

const Profile = () => {
  const { user } = storeProfile()

  if (!user) {
    return (
      <p className="text-center text-gray-500 dark:text-gray-400">
        Cargando perfil...
      </p>
    )
  }

  // El administrador no tiene endpoint de cambio de contraseña (no existe en el backend).
  const puedeCambiarPassword = user.rol !== 'administrador'

  return (
    <div className="max-w-5xl mx-auto">
      <div>
        <h1 className="font-black text-4xl text-gray-500 dark:text-gray-200">Perfil</h1>
        <hr className="my-4 border-gray-300 dark:border-gray-700" />
        <p className="mb-8 text-gray-600 dark:text-gray-400">
          Este módulo te permite gestionar el perfil del usuario
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        <CardProfile />

        <div className="flex flex-col gap-6">
          <FormProfile />
          {puedeCambiarPassword && <CardPassword />}
        </div>
      </div>
    </div>
  )
}

export default Profile
