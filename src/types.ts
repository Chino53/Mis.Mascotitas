export type PostType = 'Veterinaria' | 'Adopción' | 'Desaparecido';

export interface Post {
  id: string;
  title: string;
  author: string;
  authorAvatar: string;
  authorUid: string;
  content: string;
  type: PostType;
  image?: string;
  location?: string;
  likes: number;
  commentCount: number;
  rating?: number; // Only for Veterinaries
  createdAt: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Pet {
  id: string;
  name: string;
  birthDate: string;
  gender: 'Masculino' | 'Femenino';
  species: string;
  breed: string;
}

export interface User {
  id: string;
  name: string;
  lastName: string;
  email: string;
  birthDate: string;
  gender: 'Masculino' | 'Femenino';
  avatar: string;
}

export type Tab = 'Inicio' | 'Perfil' | 'Mis Mascotas' | 'Veterinarias' | 'Adopción' | 'Desaparecidos';
