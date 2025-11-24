import React, { useEffect, useState } from 'react';
import { BlogPost } from '../types';
import { storageService } from '../services/storageService';
import { generateBlogPost } from '../services/geminiService';
import { BookOpen, Calendar, Tag } from 'lucide-react';

export const Blog: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // 1. Load existing posts
    const loadedPosts = storageService.getBlogPosts();
    setPosts(loadedPosts);

    // 2. Check if we need to generate a new post for today
    const checkAndGenerate = async () => {
      const today = new Date();
      const todayStr = today.toLocaleDateString();
      const currentHour = today.getHours();

      // Check Morning Post (Generated after 9 AM)
      const hasMorningPost = loadedPosts.some(p => new Date(p.date).toLocaleDateString() === todayStr && p.type === 'MORNING');
      
      if (!hasMorningPost && currentHour >= 9) {
        setIsLoading(true);
        const newPostData = await generateBlogPost('MORNING');
        const newPost: BlogPost = {
            id: Date.now().toString(),
            title: newPostData.title,
            content: newPostData.content,
            tags: newPostData.tags,
            author: 'IA Expert DNK',
            date: new Date().toISOString(),
            type: 'MORNING'
        };
        storageService.saveBlogPost(newPost);
        setPosts(prev => [newPost, ...prev]);
        setIsLoading(false);
      }

      // Check Evening Post (Generated after 8 PM / 20h)
      const hasEveningPost = loadedPosts.some(p => new Date(p.date).toLocaleDateString() === todayStr && p.type === 'EVENING');
      
      if (!hasEveningPost && currentHour >= 20) {
        setIsLoading(true);
        const newPostData = await generateBlogPost('EVENING');
        const newPost: BlogPost = {
            id: (Date.now() + 1).toString(),
            title: newPostData.title,
            content: newPostData.content,
            tags: newPostData.tags,
            author: 'IA Expert DNK',
            date: new Date().toISOString(),
            type: 'EVENING'
        };
        storageService.saveBlogPost(newPost);
        setPosts(prev => [newPost, ...prev]);
        setIsLoading(false);
      }
    };

    checkAndGenerate();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
       <div className="text-center mb-12">
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold tracking-wide uppercase mb-2 inline-block">Actualités & Conseils</span>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Le Blog DNK Académie</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Deux articles exclusifs par jour rédigés par notre IA Experte (9h00 et 20h00). 
            Restez à jour sur les dernières tendances Tech, Business et Créatives.
          </p>
       </div>

       {isLoading && (
          <div className="max-w-4xl mx-auto mb-8 bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center gap-3 animate-pulse">
             <div className="w-6 h-6 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
             <p className="text-blue-700 font-medium">Notre expert IA est en train de rédiger l'article du moment...</p>
          </div>
       )}

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map(post => (
             <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col overflow-hidden group">
                <div className={`h-2 w-full ${post.type === 'MORNING' ? 'bg-orange-400' : 'bg-blue-900'}`}></div>
                <div className="p-6 flex-1 flex flex-col">
                   <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                         <Calendar className="w-3 h-3" />
                         {new Date(post.date).toLocaleDateString()}
                      </div>
                      <div className={`text-xs font-bold px-2 py-1 rounded border ${post.type === 'MORNING' ? 'border-orange-200 text-orange-600 bg-orange-50' : 'border-blue-200 text-blue-600 bg-blue-50'}`}>
                        {post.type === 'MORNING' ? 'MATIN (9H)' : 'SOIR (20H)'}
                      </div>
                   </div>
                   
                   <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {post.title}
                   </h3>
                   
                   <p className="text-gray-600 text-sm leading-relaxed mb-4 flex-1 line-clamp-4">
                      {post.content}
                   </p>

                   <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex flex-wrap gap-2">
                         {post.tags.map((tag, idx) => (
                            <span key={idx} className="flex items-center gap-1 text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                               <Tag className="w-3 h-3" /> {tag}
                            </span>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          ))}
          
          {posts.length === 0 && !isLoading && (
             <div className="col-span-full text-center py-12 text-gray-400">
                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Aucun article pour le moment. Les articles sont publiés à 9h et 20h.</p>
             </div>
          )}
       </div>
    </div>
  );
};