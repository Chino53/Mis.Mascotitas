import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import PostCard from './components/PostCard';
import CreatePost from './components/CreatePost';
import ProfileForm from './components/ProfileForm';
import AuthModal from './components/AuthModal';
import MyPets from './components/MyPets';
import { Post, User, Pet, Tab, PostType } from './types';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  updateDoc, 
  doc, 
  increment, 
  setDoc, 
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth } from './firebase';
import { seedData, handleFirestoreError, OperationType, testConnection } from './firebaseUtils';

const INITIAL_USER: User = {
  id: 'u1',
  name: 'Jorge',
  lastName: 'Copa',
  email: 'jorge@example.com',
  birthDate: '1995-05-15',
  gender: 'Masculino',
  avatar: 'https://picsum.photos/seed/me/200',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Inicio');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [posts, setPosts] = useState<Post[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    testConnection();
    seedData();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setIsLoggedIn(true);
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ id: firebaseUser.uid, ...userDoc.data() } as User);
        } else {
          const newUser: User = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName?.split(' ')[0] || 'Usuario',
            lastName: firebaseUser.displayName?.split(' ').slice(1).join(' ') || '',
            email: firebaseUser.email || '',
            birthDate: '',
            gender: 'Masculino',
            avatar: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/200`,
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
          setUser(newUser);
        }
      } else {
        setIsLoggedIn(false);
        setUser(INITIAL_USER);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Posts Listener
  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData: Post[] = [];
      snapshot.forEach((doc) => {
        postsData.push({ id: doc.id, ...doc.data() } as Post);
      });
      setPosts(postsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'posts');
    });
    return () => unsubscribe();
  }, []);

  // Pets Listener
  useEffect(() => {
    if (isLoggedIn && auth.currentUser) {
      const q = collection(db, `users/${auth.currentUser.uid}/pets`);
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const petsData: Pet[] = [];
        snapshot.forEach((doc) => {
          petsData.push({ id: doc.id, ...doc.data() } as Pet);
        });
        setPets(petsData);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${auth.currentUser?.uid}/pets`);
      });
      return () => unsubscribe();
    } else {
      setPets([]);
    }
  }, [isLoggedIn]);

  const filteredPosts = useMemo(() => {
    switch (activeTab) {
      case 'Veterinarias': return posts.filter(p => p.type === 'Veterinaria');
      case 'Adopción': return posts.filter(p => p.type === 'Adopción');
      case 'Desaparecidos': return posts.filter(p => p.type === 'Desaparecido');
      default: return posts;
    }
  }, [posts, activeTab]);

  const handleLogin = () => {
    // Handled by AuthModal handleGoogleLogin
    setIsAuthModalOpen(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsLoggedIn(false);
    setActiveTab('Inicio');
  };

  const handleActionRequired = () => {
    setIsAuthModalOpen(true);
  };

  const handleCreatePost = async (data: { title: string; content: string; type: PostType; image?: string; location?: string }) => {
    if (!isLoggedIn) return handleActionRequired();
    
    const newPost = {
      title: data.title,
      author: `${user.name} ${user.lastName}`,
      authorAvatar: user.avatar,
      authorUid: auth.currentUser?.uid,
      content: data.content,
      type: data.type,
      image: data.image || null,
      location: data.location || null,
      likes: 0,
      commentCount: 0,
      createdAt: new Date().toISOString(),
      rating: data.type === 'Veterinaria' ? 5 : null,
    };

    try {
      await addDoc(collection(db, 'posts'), newPost);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'posts');
    }
  };

  const handleLike = async (postId: string) => {
    if (!isLoggedIn) return handleActionRequired();
    
    try {
      const postRef = doc(db, 'posts', postId);
      const likeRef = doc(db, `posts/${postId}/likes`, auth.currentUser!.uid);
      
      const likeDoc = await getDoc(likeRef);
      if (!likeDoc.exists()) {
        await setDoc(likeRef, { uid: auth.currentUser!.uid, createdAt: new Date().toISOString() });
        await updateDoc(postRef, { likes: increment(1) });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  const handleComment = async (postId: string, text: string) => {
    if (!isLoggedIn) return handleActionRequired();
    
    const newComment = {
      author: `${user.name} ${user.lastName}`,
      authorUid: auth.currentUser?.uid,
      text,
      createdAt: new Date().toISOString(),
    };

    try {
      const postRef = doc(db, 'posts', postId);
      await addDoc(collection(db, `posts/${postId}/comments`), newComment);
      await updateDoc(postRef, { commentCount: increment(1) });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `posts/${postId}/comments`);
    }
  };

  const handleAddPet = async (petData: Omit<Pet, 'id'>) => {
    if (!isLoggedIn || !auth.currentUser) return;
    
    try {
      await addDoc(collection(db, `users/${auth.currentUser.uid}/pets`), petData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${auth.currentUser.uid}/pets`);
    }
  };

  const handleDeletePet = async (id: string) => {
    if (!isLoggedIn || !auth.currentUser) return;
    
    try {
      await deleteDoc(doc(db, `users/${auth.currentUser.uid}/pets`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${auth.currentUser.uid}/pets/${id}`);
    }
  };

  const handleUpdateUser = async (data: Partial<User>) => {
    if (!isLoggedIn || !auth.currentUser) return;
    
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), data);
      setUser({ ...user, ...data });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
    }
  };

  const renderContent = () => {
    if (activeTab === 'Perfil') {
      return (
        <ProfileForm 
          user={user} 
          onUpdate={handleUpdateUser} 
          onDeleteAccount={handleLogout}
          onLogout={handleLogout}
          theme={theme}
          onThemeChange={setTheme}
        />
      );
    }

    if (activeTab === 'Mis Mascotas') {
      return <MyPets pets={pets} onAddPet={handleAddPet} onDeletePet={handleDeletePet} />;
    }

    return (
      <div className="max-w-2xl mx-auto">
        {activeTab === 'Inicio' && (
          <CreatePost 
            isLoggedIn={isLoggedIn} 
            onActionRequired={handleActionRequired} 
            onSubmit={handleCreatePost} 
          />
        )}
        
        <div className="space-y-4 pb-20 md:pb-4">
          {filteredPosts.length > 0 ? (
            filteredPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                isLoggedIn={isLoggedIn} 
                onActionRequired={handleActionRequired}
                onLike={handleLike}
                onComment={handleComment}
              />
            ))
          ) : (
            <div className="text-center py-20 bg-white dark:bg-gray-900 border border-orange-100 dark:border-gray-800 rounded-xl transition-colors">
              <p className="text-gray-500 dark:text-gray-400">No hay posts en esta sección todavía.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col md:flex-row transition-colors">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isLoggedIn={isLoggedIn}
        onLogin={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />
      
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="md:hidden flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
              <PawIcon className="text-white" size={18} />
            </div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Mis Mascotitas</h1>
          </div>
          {isLoggedIn && (
            <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-800">
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
          )}
        </header>

        {isAuthReady ? renderContent() : (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        )}
      </main>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLogin={handleLogin} 
      />
    </div>
  );
}

import { PawPrint as PawIcon } from 'lucide-react';
