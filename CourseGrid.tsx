import React from 'react';
import { Course } from '../types';
import { storageService } from '../services/storageService';
import { PlayCircle, CheckCircle2 } from 'lucide-react';

interface CourseGridProps {
  onSelectCourse: (course: Course) => void;
}

const courses: Course[] = [
  // --- TECHNIQUE / INDUSTRIE ---
  { id: '1', title: 'Électrotechnique', imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80', description: 'Maîtrisez les réseaux et machines électriques.', color: 'blue' },
  { id: '2', title: 'Électronique', imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80', description: 'Composants, circuits et systèmes embarqués.', color: 'orange' },
  { id: '3', title: 'Génie Industriel', imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80', description: 'Optimisation de la production et logistique.', color: 'yellow' },
  { id: '4', title: 'Maintenance Industrielle', imageUrl: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80', description: 'Diagnostic et réparation des équipements.', color: 'slate' },
  { id: '11', title: 'Maintenance Informatique', imageUrl: 'https://images.unsplash.com/photo-1597852074816-d933c7d2b988?auto=format&fit=crop&w=800&q=80', description: 'Hardware, software et réseaux.', color: 'green' },

  // --- CREATIVE / DESIGN (Requires Image Upload) ---
  { id: '5', title: 'Graphisme avec l\'IA', imageUrl: 'https://images.unsplash.com/photo-1626785774573-4b799314346d?auto=format&fit=crop&w=800&q=80', description: 'Création visuelle assistée par Midjourney & DALL-E.', color: 'pink' },
  { id: '14', title: 'Web Designer', imageUrl: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=800&q=80', description: 'UX/UI Design moderne.', color: 'violet' },
  { id: '34', title: 'Images IA pour Marques', imageUrl: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80', description: 'Direction artistique assistée par intelligence artificielle.', color: 'rose' },
  { id: '36', title: 'Branding par l\'IA', imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80', description: 'Identité visuelle complète générée par IA.', color: 'amber' },
  { id: '37', title: 'Photo/Vidéo Produits IA', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', description: 'Packshots et mises en situation virtuelles.', color: 'gray' },
  
  // --- MARKETING / ADS ---
  { id: '7', title: 'Community Manager', imageUrl: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=800&q=80', description: 'Gestion de communautés et engagement.', color: 'indigo' },
  { id: '8', title: 'Facebook ADS', imageUrl: 'https://images.unsplash.com/photo-1611162618071-b39a2ec055fb?auto=format&fit=crop&w=800&q=80', description: 'Campagnes publicitaires Meta performantes.', color: 'blue' },
  { id: '9', title: 'TikTok ADS', imageUrl: 'https://images.unsplash.com/photo-1611605698335-8b15f3187910?auto=format&fit=crop&w=800&q=80', description: 'Marketing viral sur TikTok.', color: 'black' },
  { id: '10', title: 'Instagram ADS', imageUrl: 'https://images.unsplash.com/photo-1611262588024-d12430b9816c?auto=format&fit=crop&w=800&q=80', description: 'Visibilité et conversion sur Instagram.', color: 'purple' },
  { id: '22', title: 'Ads TikTok / Meta / Google', imageUrl: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=800&q=80', description: 'Stratégie publicitaire multi-canal 360°.', color: 'red' },
  
  // --- E-COMMERCE ---
  { id: '15', title: 'Print On Demand', imageUrl: 'https://images.unsplash.com/photo-1583336663277-620dc1996580?auto=format&fit=crop&w=800&q=80', description: 'E-commerce sans stock.', color: 'emerald' },
  { id: '26', title: 'Boutiques Automatisées', imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?auto=format&fit=crop&w=800&q=80', description: 'E-commerce autogéré et dropshipping IA.', color: 'orange' },
  { id: '27', title: 'E-commerce Branding', imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80', description: 'Identité de marque forte pour la vente en ligne.', color: 'pink' },
  { id: '29', title: 'Systèmes IA E-commerce', imageUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80', description: 'Optimisation logistique et support par l\'IA.', color: 'violet' },

  // --- TECH / IA / DEV ---
  { id: '6', title: 'Montage Vidéo IA', imageUrl: 'https://images.unsplash.com/photo-1574717432707-c257192f5941?auto=format&fit=crop&w=800&q=80', description: 'Automatisation et effets spéciaux nouvelle génération.', color: 'red' },
  { id: '12', title: 'Création Site Web IA', imageUrl: 'https://images.unsplash.com/photo-1481487484168-9b930d5b7960?auto=format&fit=crop&w=800&q=80', description: 'Sites ultra-rapides avec codage assisté.', color: 'cyan' },
  { id: '16', title: 'Création Business IA', imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80', description: 'Automatiser son entreprise de A à Z.', color: 'orange' },
  { id: '17', title: 'Création d’agents IA', imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80', description: 'Concevez des agents autonomes intelligents.', color: 'indigo' },
  { id: '18', title: 'Automatisation (Zapier, Make)', imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', description: 'Workflows automatisés pour gagner du temps.', color: 'orange' },
  { id: '19', title: 'Prompt Engineering', imageUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80', description: 'L\'art de parler aux modèles de langage (LLM).', color: 'slate' },
  { id: '21', title: 'Systèmes IA sur mesure', imageUrl: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&w=800&q=80', description: 'Chatbots, assistants et automatisation CRM.', color: 'cyan' },
  { id: '30', title: 'Développement d’outils IA', imageUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=800&q=80', description: 'Programmation de solutions logicielles IA.', color: 'zinc' },
  { id: '31', title: 'Développement Web SaaS', imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80', description: 'Créez votre propre logiciel en tant que service.', color: 'blue' },
  { id: '32', title: 'No-Code (Bubble, Webflow)', imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80', description: 'Développement d\'apps sans écrire de code.', color: 'indigo' },
  
  // --- VIDEO / CONTENU ---
  { id: '47', title: 'Vidéo Publicitaire IA', imageUrl: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=800&q=80', description: 'Spots pubs produits avec Kling AI et Veo 3.', color: 'red' },
  { id: '13', title: 'Monétisation YouTube', imageUrl: 'https://images.unsplash.com/photo-1611162618479-ee3d24aaef0b?auto=format&fit=crop&w=800&q=80', description: 'Stratégies de revenus passifs vidéo.', color: 'red' },
  { id: '20', title: 'Visuels IA Entreprise', imageUrl: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=800&q=80', description: 'Génération d’images/vidéos pro pour le corporate.', color: 'blue' },
  { id: '28', title: 'UGC + Ads', imageUrl: 'https://images.unsplash.com/photo-1533227268428-ab97c05604f3?auto=format&fit=crop&w=800&q=80', description: 'Création de contenu utilisateur authentique.', color: 'purple' },
  { id: '35', title: 'Vidéos Animées IA', imageUrl: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&w=800&q=80', description: 'Animation et motion design génératif.', color: 'red' },
  { id: '42', title: 'Vidéos UGC avec l\'IA', imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', description: 'Avatars et voix off IA pour TikTok/Reels.', color: 'pink' },
  { id: '44', title: 'Création de Contenu', imageUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80', description: 'Copywriting et storytelling automatisés.', color: 'indigo' },

  // --- STRATEGIE / BUSINESS ---
  { id: '23', title: 'Acquisition Client', imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', description: 'Stratégies de croissance et lead generation.', color: 'green' },
  { id: '24', title: 'Funnels de Vente', imageUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80', description: 'Tunnels de conversion haute performance.', color: 'yellow' },
  { id: '25', title: 'CRO (Optimisation Taux)', imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', description: 'Maximisez vos conversions visiteurs/acheteurs.', color: 'emerald' },
  { id: '33', title: 'Intégration API IA', imageUrl: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=800&q=80', description: 'Connectez GPT, Claude et autres à vos apps.', color: 'slate' },
  { id: '38', title: 'Analyse Data', imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', description: 'Exploitez les données pour décider mieux.', color: 'blue' },
  { id: '39', title: 'Cybersécurité', imageUrl: 'https://images.unsplash.com/photo-1550751817-4e30fd2d6051?auto=format&fit=crop&w=800&q=80', description: 'Protégez les infrastructures et les données.', color: 'green' },
  { id: '40', title: 'Architecte Cloud', imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80', description: 'AWS, Azure, Google Cloud : Infrastructure.', color: 'sky' },
  { id: '41', title: 'Gestion Infrastructures IA', imageUrl: 'https://images.unsplash.com/photo-1558494949-efc02570fbc9?auto=format&fit=crop&w=800&q=80', description: 'Déploiement et scaling de modèles ML.', color: 'slate' },
  { id: '43', title: 'Personal Branding IA', imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80', description: 'Marque personnelle accélérée par l\'IA.', color: 'yellow' },
  { id: '45', title: 'Lancement Produits Digitaux', imageUrl: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=800&q=80', description: 'De l\'idée à la première vente.', color: 'orange' },
  { id: '46', title: 'Monétisation Audience', imageUrl: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=800&q=80', description: 'Transformez vos followers en revenus.', color: 'emerald' },
];

export const CourseGrid: React.FC<CourseGridProps> = ({ onSelectCourse }) => {
  return (
    <div className="container mx-auto px-4 py-8 pb-20 overflow-y-auto h-full">
      <div className="mb-10 text-center">
         <h2 className="text-3xl font-bold text-blue-900 mb-3">Catalogue des Formations</h2>
         <p className="text-gray-600 max-w-2xl mx-auto">
           Découvrez nos parcours d'excellence : Tech, Business, Marketing et Intelligence Artificielle.
         </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {courses.map((course) => {
          const progress = storageService.getProgress(course.id);
          const isStarted = progress && progress.status !== 'NOT_STARTED';
          const isCompleted = progress && progress.status === 'COMPLETED';

          return (
            <div 
              key={course.id}
              onClick={() => onSelectCourse(course)}
              className="bg-white rounded-xl shadow-sm hover:shadow-2xl transition-all duration-300 cursor-pointer border border-gray-100 group overflow-hidden flex flex-col h-full relative transform hover:-translate-y-1"
            >
              {isCompleted && (
                 <div className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg z-20 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Validé
                 </div>
              )}

              {/* Image Container */}
              <div className="h-48 relative overflow-hidden">
                <div className={`absolute inset-0 bg-${course.color}-600 opacity-0 group-hover:opacity-20 transition-opacity z-10 mix-blend-multiply`}></div>
                <img 
                  src={course.imageUrl} 
                  alt={course.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-80"></div>

                {/* Progress Badge on Image */}
                {isStarted && !isCompleted && (
                  <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg text-xs text-blue-900 font-bold shadow-lg z-20 border border-white/50">
                    {progress?.progress}% complété
                  </div>
                )}
              </div>
              
              <div className="p-6 flex-1 flex flex-col relative">
                 {/* Decorative color strip */}
                <div className={`absolute top-0 left-0 w-full h-1 bg-${course.color}-500`}></div>

                <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors line-clamp-1">
                  {course.title}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1 leading-relaxed">
                  {course.description}
                </p>
                
                {isStarted ? (
                  <div className="mt-auto">
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                       <div className={`h-1.5 rounded-full ${isCompleted ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${progress?.progress}%` }}></div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-auto flex items-center justify-between border-t border-gray-50 pt-4">
                     <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Commencer</span>
                     <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <PlayCircle className="w-4 h-4" />
                     </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export { courses };