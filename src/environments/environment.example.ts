// Archivo de EJEMPLO. Copiarlo como environment.ts y reemplazar los valores
// con la configuración de la app web de Firebase
// (Consola de Firebase → Configuración del proyecto → Tus apps → Configuración del SDK).
export const environment = {
  firebase: {
    apiKey: 'TU_API_KEY',
    authDomain: 'TU_PROYECTO.firebaseapp.com',
    projectId: 'TU_PROYECTO',
    storageBucket: 'TU_PROYECTO.firebasestorage.app',
    messagingSenderId: '000000000000',
    appId: '1:000000000000:web:0000000000000000',
  },
  // Zona horaria del negocio (Ecuador continental, UTC-5, sin horario de verano).
  zonaHoraria: 'America/Guayaquil',
};
