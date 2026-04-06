import React, { useState } from 'react';
import { Image, MapPin, Send, X } from 'lucide-react';
import { PostType } from '../types';

interface CreatePostProps {
  isLoggedIn: boolean;
  onActionRequired: () => void;
  onSubmit: (data: { title: string; content: string; type: PostType; image?: string; location?: string }) => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ isLoggedIn, onActionRequired, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<PostType>('Veterinaria');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return onActionRequired();
    
    if (title.trim() && content.trim()) {
      onSubmit({ title, content, type, location, image: imageUrl || undefined });
      setTitle('');
      setContent('');
      setType('Veterinaria');
      setLocation('');
      setImageUrl('');
      setIsExpanded(false);
    }
  };

  const handleFocus = () => {
    if (!isLoggedIn) {
      onActionRequired();
      return;
    }
    setIsExpanded(true);
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-orange-100 dark:border-gray-800 rounded-xl p-4 mb-6 transition-colors">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
            <Send className="text-orange-500" size={24} />
          </div>
          <div className="flex-1">
            {isExpanded && (
              <input
                type="text"
                placeholder="Título del post (máx 50)..."
                maxLength={50}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-lg font-bold border-none focus:ring-0 mb-2 placeholder-gray-400 bg-transparent dark:text-white"
                required
              />
            )}
            <textarea
              placeholder="¿Qué está pasando con tus mascotitas?"
              maxLength={200}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={handleFocus}
              className={`w-full border-none focus:ring-0 resize-none placeholder-gray-400 text-lg bg-transparent dark:text-white ${isExpanded ? 'h-24' : 'h-12'}`}
              required
            />
            
            {isExpanded && (
              <div className="space-y-4 mt-4">
                <div className="flex flex-wrap gap-2">
                  {(['Veterinaria', 'Adopción', 'Desaparecido'] as PostType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`px-4 py-1 rounded-full text-sm font-medium transition-colors ${
                        type === t ? 'bg-orange-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                    <MapPin size={18} className="text-gray-400" />
                    <input
                      type="text"
                      placeholder="Ubicación..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="bg-transparent border-none focus:ring-0 text-sm w-full"
                    />
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                    <Image size={18} className="text-gray-400" />
                    <input
                      type="url"
                      placeholder="URL de la imagen..."
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="bg-transparent border-none focus:ring-0 text-sm w-full"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-xs text-gray-400">
                    {content.length}/200 caracteres
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsExpanded(false)}
                      className="px-4 py-2 rounded-full text-sm font-bold text-gray-500 hover:bg-gray-100"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-full font-bold transition-colors"
                    >
                      Postear
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
