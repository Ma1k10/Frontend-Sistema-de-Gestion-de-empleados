/**
 * Archivo: api.js
 * Descripción: Configuración principal de Axios para comunicación con el backend
 * Propósito: Centralizar la configuración de las peticiones HTTP a la API
 */

import axios from 'axios'; // Librería para realizar peticiones HTTP desde el frontend

// URL base de la API, obtiene de variables de entorno o usa localhost por defecto
// REACT_APP_API_URL se define en el archivo .env del proyecto; si no existe,
// se asume que el backend corre localmente en el puerto 3001 bajo la ruta /api.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Crear instancia de axios con configuración base
// Esta instancia centraliza baseURL, headers y credenciales para todos los servicios.
const api = axios.create({
  baseURL: API_BASE_URL, // Prefijo que se antepone a todas las rutas relativas de las peticiones
  headers: {
    'Content-Type': 'application/json', // Indica que los cuerpos de petición/respuesta viajan en formato JSON
  },
  withCredentials: true, // Importante para CORS con credenciales
  // Permite enviar cookies y credenciales entre frontend y backend en peticiones cross-origin,
  // necesario cuando el backend usa autenticación por cookies o CORS requiere credenciales.
});

// La autenticación se maneja mediante una cookie httpOnly que el backend
// establece en el login. Como withCredentials está activo, el navegador la
// envía automáticamente en cada petición; no hace falta agregar el token
// manualmente al header Authorization.

// Interceptor de respuestas: Maneja errores de autenticación y autorización
// Si el token expira (401), cierra sesión y redirige al login
api.interceptors.response.use(
  (response) => response, // Si la respuesta fue exitosa, se devuelve sin modificaciones
  (error) => { // Se ejecuta cuando el servidor responde con error HTTP o falla la red
    if (error.response?.status === 401) {
      // Sesión expirada o inválida: limpiar datos locales del usuario
      localStorage.removeItem('user'); // Elimina los datos del usuario guardados en localStorage
      // Evitar bucle de redirección si ya estamos en login
      if (window.location.pathname !== '/login') { // Solo redirige si no estamos ya en la página de login
        window.location.href = '/login'; // Navegación completa a la pantalla de inicio de sesión
      }
    } else if (error.response?.status === 403) {
      // No tiene permisos, redirigir a página principal o mostrar error
      console.error('Acceso denegado'); // Registra en consola que el usuario no tiene permisos
    }
    return Promise.reject(error); // Propaga el error para que el servicio que llamó lo maneje
  }
);

export default api; // Exporta la instancia configurada para usarla en los demás servicios
