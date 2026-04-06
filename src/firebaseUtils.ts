import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  getDocFromServer,
  query, 
  where, 
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  increment,
  Timestamp
} from 'firebase/firestore';
import { db, auth } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}

export const seedData = async () => {
  try {
    const postsSnap = await getDocs(collection(db, 'posts'));
    if (postsSnap.empty) {
      const initialPosts = [
        {
          title: 'Campaña de Vacunación',
          author: 'Vet San Roque',
          authorAvatar: 'https://picsum.photos/seed/vet1/200',
          authorUid: 'system',
          content: 'Este sábado tendremos campaña de vacunación gratuita para perros y gatos. ¡Los esperamos!',
          type: 'Veterinaria',
          location: 'Av. Principal 123',
          likes: 12,
          commentCount: 0,
          rating: 5,
          createdAt: new Date().toISOString(),
        },
        {
          title: 'Busco Hogar para Toby',
          author: 'María García',
          authorAvatar: 'https://picsum.photos/seed/user1/200',
          authorUid: 'system',
          content: 'Toby es un perrito muy juguetón de 2 años. Está buscando una familia que lo quiera mucho.',
          type: 'Adopción',
          image: 'https://picsum.photos/seed/dog1/800/600',
          likes: 45,
          commentCount: 1,
          createdAt: new Date().toISOString(),
        },
        {
          title: '¡Gatito Perdido!',
          author: 'Carlos Ruiz',
          authorAvatar: 'https://picsum.photos/seed/user2/200',
          authorUid: 'system',
          content: 'Se perdió mi gato "Michi" cerca del parque central. Es color naranja y tiene un collar azul.',
          type: 'Desaparecido',
          image: 'https://picsum.photos/seed/cat1/800/600',
          location: 'Cerca del Parque Central',
          likes: 8,
          commentCount: 0,
          createdAt: new Date().toISOString(),
        }
      ];

      for (const post of initialPosts) {
        const postRef = await addDoc(collection(db, 'posts'), post);
        if (post.title === 'Busco Hogar para Toby') {
          await addDoc(collection(db, `posts/${postRef.id}/comments`), {
            author: 'Juan Pérez',
            authorUid: 'system',
            text: '¡Qué lindo es Toby!',
            createdAt: new Date().toISOString()
          });
        }
      }
      console.log('Seed: Posts added');
    }

    const initialUser = {
      name: 'Jorge',
      lastName: 'Copa',
      email: 'jorge@example.com',
      birthDate: '1995-05-15',
      gender: 'Masculino',
      avatar: 'https://picsum.photos/seed/me/200',
    };

    // We use a fixed ID for the initial user for testing if not logged in
    await setDoc(doc(db, 'users', 'u1'), initialUser, { merge: true });
    
    const petsSnap = await getDocs(collection(db, 'users/u1/pets'));
    if (petsSnap.empty) {
      await addDoc(collection(db, 'users/u1/pets'), {
        name: 'Firulais',
        birthDate: '2020-01-01',
        gender: 'Masculino',
        species: 'Perro',
        breed: 'Labrador'
      });
    }
    
    console.log('Seed: User and pets added');
  } catch (error) {
    console.error('Seed error:', error);
  }
};
