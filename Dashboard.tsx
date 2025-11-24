import React, { useEffect, useState } from 'react';
import { User, Certificate, Course, CourseProgress } from '../types';
import { storageService } from '../services/storageService';
import { PlayCircle, Award, Clock, BookOpen, Layout, CheckCircle2, Star, TrendingUp } from 'lucide-react';

interface DashboardProps {
  user: User;
  courses: Course[];
  onContinueCourse: (course: Course) => void;
  onBrowseCatalog: () => void;
  onViewCertificate: (cert: Certificate) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  user, 
  courses, 
  onContinueCourse, 
  onBrowseCatalog,
  onViewCertificate
}) => {
  const [allProgress, setAllProgress] = useState<Record<string, CourseProgress>>({});
  const [myCertificates, setMyCertificates] = useState<Certificate[]>([]);

  useEffect(() => {
    // Force reload of progress/certs when Dashboard mounts to ensure latest data
    setAllProgress(storageService.getAllProgress());
    setMyCertificates(storageService.getCertificates());
  }, [user.id]); // Re-run if user ID changes

  // Calculate Stats
  const progressValues = Object.values(allProgress) as CourseProgress[];
  const startedCourses = progressValues.filter(p => p.status !== 'NOT_STARTED');
  const completedCoursesCount = progressValues.filter(p => p.status === 'COMPLETED').length;
  
  // Calculate global average score (out of 20)
  const avgScore = startedCourses.length > 0 
    ? (startedCourses.reduce((acc, curr) => acc + curr.score, 0) / startedCourses.length).toFixed(1) 
    : "0.0";

  return (
    <div className="container mx-auto px-4 py-8 pb-20 overflow-y-auto h-full">
      {/* Welcome Section */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-blue-50 to-transparent pointer-events-none"></div>
        <div className="z-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Tableau de Bord
          </h1>
          <p className="text-gray-500 text-lg">
            Bienvenue, <span className="text-blue-600 font-semibold">{user.firstName}</span>. Voici votre progression à la DNK Académie.
          </p>
        </div>
        
        <div className="flex gap-4 z-10 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
           <div className="bg-white border border-blue-100 px-6 py-4 rounded-xl text-center shadow-sm min-w-[140px]">
              <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">En cours</p>
              <p className="text-3xl font-bold text-gray-900">{startedCourses.length - completedCoursesCount}</p>
           </div>
           <div className="bg-white border border-green-100 px-6 py-4 rounded-xl text-center shadow-sm min-w-[140px]">
              <p className="text-xs text-green-600 font-bold uppercase tracking-wider mb-1">Moyenne Générale</p>
              <p className="text-3xl font-bold text-gray-900">{avgScore}<span className="text-sm text-gray-400 font-normal">/20</span></p>
           </div>
           <div className="bg-white border border-yellow-100 px-6 py-4 rounded-xl text-center shadow-sm min-w-[140px]">
              <p className="text-xs text-yellow-600 font-bold uppercase tracking-wider mb-1">Certifiés</p>
              <p className="text-3xl font-bold text-gray-900">{completedCoursesCount}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Active Courses */}
        <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                Mes formations récentes
              </h2>
              <button onClick={onBrowseCatalog} className="text-blue-600 font-semibold hover:bg-blue-50 px-3 py-1 rounded-lg text-sm transition-colors">
                + Nouveau cours
              </button>
            </div>

            {startedCourses.length > 0 ? (
              <div className="space-y-4">
                {startedCourses.sort((a,b) => new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime()).map((progress) => {
                  const course = courses.find(c => c.id === progress.courseId);
                  if (!course) return null;
                  
                  const isCompleted = progress.status === 'COMPLETED';

                  return (
                    <div key={course.id} className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-4 items-center shadow-sm hover:shadow-md transition-shadow">
                      <div className={`w-16 h-16 rounded-lg bg-${course.color}-100 flex items-center justify-center flex-shrink-0 text-${course.color}-600 font-bold text-xl`}>
                         {course.title.charAt(0)}
                      </div>
                      
                      <div className="flex-1 w-full">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-2">
                           <h3 className="font-bold text-gray-800 text-lg">{course.title}</h3>
                           
                           {/* Status Badges & Scores */}
                           <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
                             <span className={`text-xs px-2 py-1 rounded-full font-medium ${isCompleted ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                               {isCompleted ? 'Certifié' : 'En cours'}
                             </span>

                             {/* Score Badge - Visible for both In Progress (Exercises) and Completed (Final) */}
                             {progress.progress > 0 && (
                                <div className={`flex items-center gap-1 px-2 py-1 border rounded-full text-xs font-bold ${
                                    isCompleted 
                                    ? 'bg-yellow-50 border-yellow-200 text-yellow-700' 
                                    : 'bg-purple-50 border-purple-200 text-purple-700'
                                }`} title={isCompleted ? "Note finale" : "Moyenne provisoire des exercices pratiques"}>
                                  {isCompleted ? (
                                      <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                                  ) : (
                                      <TrendingUp className="w-3 h-3 text-purple-500" />
                                  )}
                                  <span>
                                    {isCompleted ? 'Note Finale' : 'Moyenne Exercices'} : {progress.score}/20
                                  </span>
                                </div>
                             )}
                           </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="flex items-center gap-3 mb-2">
                           <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden shadow-inner">
                              <div 
                                className={`h-2.5 rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : 'bg-gradient-to-r from-blue-400 to-blue-600'}`}
                                style={{ width: `${progress.progress}%` }}
                              ></div>
                           </div>
                           <span className="text-xs font-bold text-gray-600 w-8 text-right">{progress.progress}%</span>
                        </div>
                        
                        <div className="text-xs text-gray-400 flex justify-between">
                           <span>Dernier accès : {new Date(progress.lastAccessed).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => onContinueCourse(course)}
                        className="w-full sm:w-auto whitespace-nowrap px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all flex items-center justify-center gap-2"
                      >
                        {isCompleted ? <Award className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                        {isCompleted ? 'Voir diplôme' : 'Reprendre'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-12 text-center">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Aucune formation débutée</h3>
                <p className="text-gray-500 mb-6">Explorez le catalogue pour commencer votre apprentissage.</p>
                <button 
                  onClick={onBrowseCatalog}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Voir le catalogue
                </button>
              </div>
            )}
        </div>

        {/* Right Column: Certificates & Info */}
        <div className="space-y-8">
           <div>
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                Mes Certificats
              </h2>
              
              {myCertificates.length > 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm divide-y divide-gray-100">
                  {myCertificates.map((cert) => (
                    <div key={cert.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center gap-3">
                       <div className="p-2 bg-yellow-100 rounded-full">
                          <Award className="w-5 h-5 text-yellow-600" />
                       </div>
                       <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">{cert.courseTitle}</p>
                          <p className="text-xs text-gray-500">Obtenu le {cert.issueDate}</p>
                       </div>
                       <button 
                         onClick={() => onViewCertificate(cert)}
                         className="text-blue-600 hover:text-blue-800 text-xs font-bold uppercase"
                       >
                         Voir
                       </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
                   <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Award className="w-8 h-8 text-gray-300" />
                   </div>
                   <p className="text-gray-500 text-sm">Terminez une formation à 100% pour débloquer votre première attestation signée.</p>
                </div>
              )}
           </div>

           <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 text-white shadow-lg">
              <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                <Layout className="w-5 h-5" />
                DNK Premium
              </h3>
              <p className="text-blue-100 text-sm mb-4">
                Accédez à des fonctionnalités exclusives et des mentorats personnalisés.
              </p>
              <div className="space-y-2 text-sm">
                 <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-yellow-400" />
                    <span>Correction prioritaire</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-yellow-400" />
                    <span>Projets réels</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};