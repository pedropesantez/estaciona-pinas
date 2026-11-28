// Configuración de la app web de Firebase (Consola de Firebase → Configuración del proyecto → Tus apps).
// La configuración web de Firebase no es un secreto: la seguridad la dan las reglas de Firestore.
export const environment = {
  firebase: {
    apiKey: 'AIzaSyCCnf7YFqXEQ0axcg2U15Ll2yE3vUem_04',
    authDomain: 'estaciona-pinas.firebaseapp.com',
    projectId: 'estaciona-pinas',
    storageBucket: 'estaciona-pinas.firebasestorage.app',
    messagingSenderId: '601887324639',
    appId: '1:601887324639:web:9029e4caf3985917986c6a',
  },
  // Zona horaria del negocio (Ecuador continental, UTC-5, sin horario de verano).
  zonaHoraria: 'America/Guayaquil',
};