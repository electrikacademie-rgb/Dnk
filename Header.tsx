import React from 'react';
import { GraduationCap, ArrowLeft, LayoutDashboard, LogOut, ShieldCheck, BookOpen } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  onBack?: () => void;
  onDashboard?: () => void;
  onAdmin?: () => void;
  onBlog?: () => void;
  onLogout?: () => void;
  showBack: boolean;
  showDashboardLink?: boolean;
  title?: string;
  user?: User | null;
}

// Admin Email Configuration
const ADMIN_EMAIL = "jenniferlope133@gmail.com";

export const Header: React.FC<HeaderProps> = ({ 
  onBack, 
  onDashboard,
  onAdmin,
  onBlog,
  onLogout,
  showBack, 
  showDashboardLink,
  title,
  user
}) => {
  // Ensure case-insensitive check for admin privileges
  const isAdmin = user?.email?.toLowerCase().trim() === ADMIN_EMAIL.toLowerCase();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 no-print shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBack && (
            <button 
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
          )}
          <div className="flex items-center gap-2 cursor-pointer" onClick={onDashboard}>
             <div className="bg-blue-900 p-2 rounded-lg shadow-sm">
                <GraduationCap className="w-5 h-5 text-white" />
             </div>
             <div>
                <h1 className="text-lg font-bold tracking-wider font-['Outfit'] leading-tight text-blue-900">
                  DNK <span className="text-yellow-500">ACADÉMIE</span>
                </h1>
             </div>
          </div>
          {title && (
            <>
              <div className="h-6 w-px bg-gray-300 mx-2 hidden md:block"></div>
              <p className="text-sm font-medium text-gray-500 hidden md:block">{title}</p>
            </>
          )}
        </div>
        
        {user && (
          <div className="flex items-center gap-4">
             {/* Navigation Links */}
             <div className="hidden md:flex items-center gap-2 mr-4">
                {showDashboardLink && (
                    <button 
                    onClick={onDashboard}
                    className="flex items-center gap-2 text-gray-600 hover:text-blue-600 font-medium text-sm px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                    <LayoutDashboard className="w-4 h-4" />
                    Tableau de bord
                    </button>
                )}
                
                <button 
                    onClick={onBlog}
                    className="flex items-center gap-2 text-gray-600 hover:text-blue-600 font-medium text-sm px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                    <BookOpen className="w-4 h-4" />
                    Blog
                </button>

                {/* Admin Tab - Only visible for admin email */}
                {isAdmin && (
                    <button 
                    onClick={onAdmin}
                    className="flex items-center gap-2 text-red-600 hover:text-red-800 font-bold text-sm px-3 py-2 rounded-lg hover:bg-red-50 transition-colors border border-red-100"
                    >
                    <ShieldCheck className="w-4 h-4" />
                    Admin
                    </button>
                )}
            </div>

            
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-800">{user.firstName} {user.lastName}</p>
                <p className="text-[10px] text-gray-400 uppercase tracking-wide">{isAdmin ? 'ADMINISTRATEUR' : 'ÉTUDIANT'}</p>
              </div>
              <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md border-2 border-white">
                {user.firstName.charAt(0)}{user.lastName.charAt(0)}
              </div>
              <button 
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors ml-1"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};