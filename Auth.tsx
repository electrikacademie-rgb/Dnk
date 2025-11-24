import React, { useState } from 'react';
import { storageService } from '../services/storageService';
import { User } from '../types';
import { GraduationCap, ArrowRight, CheckCircle, ShieldCheck, User as UserIcon, Lock } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isStudentMode, setIsStudentMode] = useState(true);
  
  // Student Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');

  // Admin Form State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (firstName && lastName && email) {
      // Forbid using admin email in student form to force using the secure portal
      if (email.toLowerCase().trim() === "jenniferlope133@gmail.com") {
        setError("Veuillez utiliser l'Accès Direction pour ce compte.");
        return;
      }
      const user = storageService.login(firstName, lastName, email);
      onLogin(user);
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Hardcoded security check for simulation
    if (adminEmail.toLowerCase().trim() === "jenniferlope133@gmail.com" && adminPassword === "rivaldo15") {
        // Force specific profile for the Director
        const user = storageService.login("Rivaldo", "DENAKPO", "jenniferlope133@gmail.com");
        onLogin(user);
    } else {
        setError("Identifiants incorrects ou accès non autorisé.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-['Outfit']">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        
        {/* Left Side - Visuals (Dynamic based on mode) */}
        <div className={`p-12 md:w-1/2 flex flex-col justify-between relative overflow-hidden transition-colors duration-500 ${isStudentMode ? 'bg-blue-900' : 'bg-slate-900'}`}>
          {/* Animated Background Blobs */}
          <div className={`absolute top-0 left-0 w-64 h-64 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2 transition-colors duration-500 ${isStudentMode ? 'bg-blue-800' : 'bg-red-900'}`}></div>
          <div className={`absolute bottom-0 right-0 w-64 h-64 rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-x-1/2 translate-y-1/2 transition-colors duration-500 ${isStudentMode ? 'bg-orange-500' : 'bg-slate-700'}`}></div>
          
          <div className="z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-2 rounded-lg ${isStudentMode ? 'bg-orange-500' : 'bg-red-600'}`}>
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold tracking-wider text-white">
                DNK <span className={isStudentMode ? "text-yellow-400" : "text-red-400"}>ACADÉMIE</span>
              </h1>
            </div>
            
            <h2 className="text-4xl font-bold mb-6 leading-tight text-white">
              {isStudentMode 
                ? "Votre avenir commence ici." 
                : "Espace Administration & Gestion."}
            </h2>
            
            <div className="space-y-4">
              {isStudentMode ? (
                <>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <p className="text-blue-100">IA Tuteur Personnel 24/7</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <p className="text-blue-100">Certifications Professionnelles</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <p className="text-blue-100">Suivi & Progression</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-red-400" />
                    <p className="text-slate-300">Supervision des étudiants</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-red-400" />
                    <p className="text-slate-300">Gestion du Blog IA</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-red-400" />
                    <p className="text-slate-300">Accès Fondateur Sécurisé</p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-12 z-10">
            <p className="text-xs opacity-50 text-white">
              © 2025 DNK Académie - Rivaldo DENAKPO
            </p>
          </div>
        </div>

        {/* Right Side - Forms */}
        <div className="p-12 md:w-1/2 flex flex-col justify-center bg-white relative">
          
          {/* Mode Toggle */}
          <div className="absolute top-6 right-6">
             <button 
               onClick={() => { setIsStudentMode(!isStudentMode); setError(''); }}
               className={`text-xs font-bold px-3 py-1 rounded-full border transition-all ${
                 isStudentMode 
                   ? 'text-gray-400 border-gray-200 hover:text-blue-600 hover:border-blue-200' 
                   : 'text-red-600 border-red-200 bg-red-50'
               }`}
             >
               {isStudentMode ? 'Accès Direction' : 'Retour Espace Étudiant'}
             </button>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2 border border-red-100 animate-shake">
                <Lock className="w-4 h-4" />
                {error}
            </div>
          )}

          {isStudentMode ? (
            // STUDENT FORM
            <>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Espace Étudiant</h3>
                <p className="text-gray-500 mb-8">Identification simple (Pas de mot de passe requis).</p>

                <form onSubmit={handleStudentSubmit} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Prénom</label>
                        <input 
                        required
                        type="text" 
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-gray-50"
                        placeholder="Ex: Thomas"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Nom</label>
                        <input 
                        required
                        type="text" 
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-gray-50"
                        placeholder="Ex: Martin"
                        />
                    </div>
                    </div>

                    <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                    <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input 
                            required
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-10 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-gray-50"
                            placeholder="etudiant@email.com"
                        />
                    </div>
                    </div>

                    <button 
                    type="submit" 
                    className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-200 flex items-center justify-center gap-2 group"
                    >
                    Commencer la formation
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                </form>
            </>
          ) : (
            // ADMIN FORM
            <>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Connexion Directeur</h3>
                <p className="text-gray-500 mb-8">Accès réservé à la direction.</p>

                <form onSubmit={handleAdminSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Email Administrateur</label>
                        <div className="relative">
                            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input 
                                required
                                type="email" 
                                value={adminEmail}
                                onChange={(e) => setAdminEmail(e.target.value)}
                                className="w-full pl-10 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-gray-50"
                                placeholder="admin@dnk.com"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Mot de passe</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input 
                                required
                                type="password" 
                                value={adminPassword}
                                onChange={(e) => setAdminPassword(e.target.value)}
                                className="w-full pl-10 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all bg-gray-50"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button 
                    type="submit" 
                    className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition-all shadow-lg hover:shadow-gray-400 flex items-center justify-center gap-2"
                    >
                        <ShieldCheck className="w-5 h-5" />
                        Accéder au Dashboard
                    </button>
                </form>
            </>
          )}

        </div>
      </div>
    </div>
  );
};