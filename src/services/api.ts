import axios from 'axios'; // Librería para realizar peticiones HTTP desde el frontend

// URL base de la API del backend.
// Primero intenta usar la variable de entorno REACT_APP_API_URL (configurada en .env)
// y, si no existe, usa por defecto el servidor local en el puerto 3001.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Crear instancia de axios
// Se crea una instancia propia (no el axios global) para centralizar la configuración:
// baseURL evita repetir la URL en cada petición y los headers/timeouts aplican a todo.
const api = axios.create({
  baseURL: API_BASE_URL, // Todas las rutas relativas de las peticiones se resuelven contra esta URL
  timeout: 10000, // Tiempo máximo de espera de 10 segundos; si el backend no responde, la petición falla
  headers: {
    'Content-Type': 'application/json', // Indica que los cuerpos de petición/respuesta viajan en formato JSON
  },
  withCredentials: true, // Envía la cookie httpOnly de sesión en las peticiones cross-origin
});

// La autenticación se maneja mediante una cookie httpOnly que el backend
// establece en el login. Como withCredentials está activo, el navegador la
// envía automáticamente en cada petición; no hace falta agregar el token
// manualmente al header Authorization.

// Interceptor para manejar errores
// Se ejecuta DESPUÉS de cada respuesta: deja pasar las respuestas exitosas tal cual
// y intercepta los errores para detectar sesiones expiradas o sin permisos.
api.interceptors.response.use(
  (response) => response, // Si la respuesta fue exitosa, se devuelve sin cambios
  (error) => { // Se ejecuta cuando el servidor responde con error HTTP o falla la red
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Sesión expirada o inválida (401) o sin permisos (403)
      localStorage.removeItem('user'); // Limpia los datos del usuario guardados
      // Evitar bucle de redirección si ya estamos en login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'; // Redirige al usuario a la página de inicio de sesión
      }
    }
    return Promise.reject(error); // Propaga el error para que el servicio que llamó lo maneje
  }
);

export default api; // Exporta la instancia configurada para usarla en los demás servicios
