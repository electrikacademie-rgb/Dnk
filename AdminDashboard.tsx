import React, { useState, useEffect } from 'react';
import { User, StudentSummary } from '../types';
import { storageService } from '../services/storageService';
import { Search, ShieldCheck, TrendingUp, Users, AlertCircle, Trash2, Database } from 'lucide-react';

interface AdminDashboardProps {
  adminUser: User;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ adminUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<StudentSummary[]>([]);

  useEffect(() => {
    // Load real students data
    const data = storageService.getAllStudents();
    setStudents(data);
  }, []);

  const filteredStudents = students.filter(s => 
    s.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const globalAverage = students.length > 0 
    ? (students.reduce((acc, s) => acc + s.averageScore, 0) / students.length).toFixed(1)
    : "0.0";

  const handleResetDatabase = () => {
    if (window.confirm("⚠️ ATTENTION : Cette action va effacer TOUTES les données (comptes étudiants, progressions, chats, blogs) de ce navigateur. Êtes-vous sûr ?")) {
        storageService.clearDatabase();
    }
  };

  const handleGenerateTestStudents = () => {
      storageService.seedTestStudents();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Admin Header */}
      <div className="mb-8 bg-gray-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-red-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-x-1/2 -translate-y-1/2"></div>
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <div className="flex items-center gap-3 mb-4">
                    <ShieldCheck className="w-8 h-8 text-red-500" />
                    <h1 className="text-3xl font-bold">Espace Administrateur</h1>
                </div>
                <p className="text-gray-400 max-w-2xl">
                    Bienvenue {adminUser.firstName}. Surveillez la progression réelle des étudiants de la DNK Académie.
                </p>
            </div>
            
            <div className="flex gap-3">
                <button 
                    onClick={handleGenerateTestStudents}
                    className="flex items-center gap-2 bg-blue-900/50 hover:bg-blue-800 text-blue-200 px-4 py-2 rounded-lg border border-blue-800 transition-colors text-sm"
                >
                    <Database className="w-4 h-4" />
                    Générer Données Test
                </button>
                <button 
                    onClick={handleResetDatabase}
                    className="flex items-center gap-2 bg-red-900/50 hover:bg-red-800 text-red-200 px-4 py-2 rounded-lg border border-red-800 transition-colors text-sm"
                >
                    <Trash2 className="w-4 h-4" />
                    Réinitialiser BDD
                </button>
            </div>
         </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <Users className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">Total Inscrits</p>
                <p className="text-2xl font-bold text-gray-900">{students.length}</p>
            </div>
         </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                <TrendingUp className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">Formations Suivies</p>
                <p className="text-2xl font-bold text-gray-900">
                    {students.reduce((acc, s) => acc + s.activeCourses + s.completedCourses, 0)}
                </p>
            </div>
         </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
                <AlertCircle className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">Moyenne de l'Académie</p>
                <p className="text-2xl font-bold text-gray-900">{globalAverage}<span className="text-sm text-gray-400 font-normal">/20</span></p>
            </div>
         </div>
      </div>

      {/* Student Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
         <div className="p-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-gray-800">Base de Données Étudiants (Temps Réel)</h2>
            <div className="relative w-full sm:w-64">
               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
               <input 
                 type="text" 
                 placeholder="Rechercher par nom, email..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
               />
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-700 font-bold uppercase text-xs">
                    <tr>
                        <th className="px-6 py-4">Étudiant</th>
                        <th className="px-6 py-4">Date Inscription</th>
                        <th className="px-6 py-4">Actifs</th>
                        <th className="px-6 py-4">Diplômes</th>
                        <th className="px-6 py-4">Moyenne</th>
                        <th className="px-6 py-4">Dernière Activité</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredStudents.map((student) => (
                        <tr key={student.user.id} className="hover:bg-blue-50 transition-colors">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold text-xs">
                                        {student.user.firstName.charAt(0)}{student.user.lastName.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{student.user.firstName} {student.user.lastName}</p>
                                        <p className="text-xs text-gray-500">{student.user.email}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                {new Date(student.user.registeredAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md font-medium">{student.activeCourses}</span>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-md font-medium ${student.completedCourses > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                                    {student.completedCourses}
                                </span>
                            </td>
                            <td className="px-6 py-4 font-bold text-gray-900">
                                {student.averageScore > 0 ? `${student.averageScore}/20` : '-'}
                            </td>
                            <td className="px-6 py-4 text-gray-500">
                                {new Date(student.lastLogin).toLocaleString()}
                            </td>
                        </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                                {students.length === 0 ? "Aucun étudiant inscrit dans la base de données. Utilisez le bouton 'Générer Données Test' pour simuler." : `Aucun résultat pour "${searchTerm}"`}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};