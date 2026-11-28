import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

// Único punto donde se inicializa Firebase. Los componentes NO importan este archivo:
// acceden a Firebase a través de los servicios de src/app/core/services.
const app = initializeApp(environment.firebase);

export const fbAuth = getAuth(app);
export const db = getFirestore(app);