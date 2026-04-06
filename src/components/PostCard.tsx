import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, MapPin, Star, User } from 'lucide-react';
import { Post, Comment } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../firebaseUtils';

interface PostCardProps {
  post: Post;
  isLoggedIn: boolean;
  onActionRequired: () => void;
  onLike: (postId: string) => void;
  onComment: (postId: string, text: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, isLoggedIn, onActionRequired, onLike, onComment }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    if (showComments) {
      const q = query(collection(db, `posts/${post.id}/comments`), orderBy('createdAt', 'asc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const commentsData: Comment[] = [];
        snapshot.forEach((doc) => {
          commentsData.push({ id: doc.id, ...doc.data() } as Comment);
        });
        setComments(commentsData);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, `posts/${post.id}/comments`);
      });
      return () => unsubscribe();
    }
  }, [showComments, post.id]);

  const handleLike = () => {
    if (!isLoggedIn) return onActionRequired();
    onLike(post.id);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return onActionRequired();
    if (commentText.trim()) {
      onComment(post.id, commentText);
      setCommentText('');
    }
  };

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'Veterinaria': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'Adopción': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'Desaparecido': return 'bg-red-100 text-red-700 font-bold animate-pulse dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 border border-orange-100 dark:border-gray-800 rounded-xl overflow-hidden mb-4 hover:shadow-md transition-all"
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
              {post.authorAvatar ? (
                <img src={post.authorAvatar} alt={post.author} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <User className="text-gray-400" size={20} />
              )}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">{post.author}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeStyles(post.type)}`}>
            {post.type}
          </span>
        </div>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{post.title}</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4 whitespace-pre-wrap">{post.content}</p>

        {post.image && (
          <div className="rounded-lg overflow-hidden mb-4 border border-gray-100 dark:border-gray-800">
            <img src={post.image} alt={post.title} className="w-full h-auto max-h-96 object-cover" referrerPolicy="no-referrer" />
          </div>
        )}

        {post.location && (
          <div className={`flex items-center gap-1 text-sm mb-4 ${post.type === 'Desaparecido' ? 'text-red-600 font-bold dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
            <MapPin size={16} />
            <span>{post.location}</span>
          </div>
        )}

        {post.type === 'Veterinaria' && post.rating && (
          <div className="flex items-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} className={i < post.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-700'} />
            ))}
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">({post.rating}/5)</span>
          </div>
        )}

        <div className="flex items-center gap-6 pt-4 border-t border-gray-100 dark:border-gray-800">
          <button 
            onClick={handleLike}
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors"
          >
            <Heart size={20} className={post.likes > 0 ? 'fill-red-500 text-red-500' : ''} />
            <span>{post.likes}</span>
          </button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors"
          >
            <MessageCircle size={20} />
            <span>{post.commentCount || 0}</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 overflow-hidden"
          >
            <div className="p-4 space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    <User size={16} className="text-gray-400" />
                  </div>
                  <div className="bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-800 flex-1 shadow-sm">
                    <p className="text-xs font-bold text-gray-900 dark:text-white mb-1">{comment.author}</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{comment.text}</p>
                  </div>
                </div>
              ))}

              <form onSubmit={handleCommentSubmit} className="flex gap-2 mt-4">
                <input
                  type="text"
                  placeholder="Escribe un comentario (máx 150)..."
                  maxLength={150}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 dark:text-white rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button 
                  type="submit"
                  disabled={!commentText.trim()}
                  className="bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold disabled:opacity-50"
                >
                  Enviar
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PostCard;
