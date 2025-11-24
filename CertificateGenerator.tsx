import React, { useState, useEffect, useRef } from 'react';
import { Course, User } from '../types';
import { storageService } from '../services/storageService';
import { Download, Printer, CheckCircle, ArrowLeft } from 'lucide-react';

interface CertificateGeneratorProps {
  course: Course;
  user: User;
  onReset: () => void;
}

export const CertificateGenerator: React.FC<CertificateGeneratorProps> = ({ course, user, onReset }) => {
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(user.photoUrl || null);
  const [generated, setGenerated] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Format date
  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    // Save the certificate to history when component mounts if not already done manually
    if (!generated) {
        storageService.addCertificate({
            id: Date.now().toString(),
            courseId: course.id,
            courseTitle: course.title,
            issueDate: today,
            studentName: `${user.firstName} ${user.lastName}`
        });
        setGenerated(true);
    }
  }, [course, user, generated, today]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-screen p-4 bg-slate-100">
      {/* Control Bar */}
      <div className="no-print w-full max-w-4xl flex flex-col md:flex-row justify-between items-center gap-4 mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center animate-pulse">
                <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
                <h3 className="font-bold text-gray-800">Félicitations !</h3>
                <p className="text-sm text-gray-500">Formation validée avec succès.</p>
            </div>
        </div>

        <div className="flex gap-3">
            <button onClick={handlePrint} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-blue-700 text-sm transition-all">
                <Printer className="w-4 h-4" /> Imprimer / PDF
            </button>
            <button onClick={onReset} className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 text-sm transition-all">
                <ArrowLeft className="w-4 h-4" /> Tableau de bord
            </button>
        </div>
      </div>

      {/* Photo Uploader (Only visible on screen) */}
      <div className="no-print mb-6 w-full max-w-md">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center gap-2 cursor-pointer hover:bg-white hover:border-blue-400 transition-colors bg-gray-50"
        >
          <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
             {photoDataUrl ? <img src={photoDataUrl} className="w-full h-full object-cover" alt="User" /> : <div className="w-full h-full bg-gray-300" />}
          </div>
          <span className="text-sm font-medium text-gray-600">Ajouter ma photo sur le diplôme</span>
          <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
        </div>
      </div>

      {/* Certificate Paper */}
      <div id="certificate-area" className="print-only bg-white w-[297mm] h-[210mm] p-12 shadow-2xl relative text-center border-[20px] border-double border-blue-900 flex flex-col justify-between mx-auto shrink-0 transform scale-[0.5] md:scale-[0.7] lg:scale-90 origin-top transition-transform">
        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
             <div className="text-[200px] font-bold rotate-45">DNK</div>
        </div>

        {/* Decorative Corners */}
        <div className="absolute top-6 left-6 w-24 h-24 border-t-4 border-l-4 border-yellow-500"></div>
        <div className="absolute top-6 right-6 w-24 h-24 border-t-4 border-r-4 border-yellow-500"></div>
        <div className="absolute bottom-6 left-6 w-24 h-24 border-b-4 border-l-4 border-yellow-500"></div>
        <div className="absolute bottom-6 right-6 w-24 h-24 border-b-4 border-r-4 border-yellow-500"></div>

        {/* Header */}
        <div className="mt-8 z-10">
           <div className="flex justify-center mb-4">
              <div className="bg-blue-900 text-white px-4 py-1 text-xs tracking-[0.5em] uppercase font-bold">DNK Académie</div>
           </div>
           <h1 className="text-6xl font-bold text-blue-900 tracking-widest font-serif uppercase mb-2">Attestation</h1>
           <h2 className="text-3xl text-orange-500 font-light uppercase tracking-[0.3em]">De Fin de Formation</h2>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col justify-center items-center space-y-6 z-10">
           <p className="text-xl text-gray-500 italic font-serif">Cette attestation est fièrement décernée à</p>
           
           <div className="flex flex-col items-center gap-4">
              {photoDataUrl && (
                <img src={photoDataUrl} alt="Student" className="w-32 h-32 rounded-full border-4 border-yellow-400 object-cover shadow-lg" />
              )}
              <h3 className="text-5xl font-bold text-gray-900 font-serif italic border-b-2 border-gray-300 pb-4 px-12 min-w-[400px]">
                {user.firstName} {user.lastName}
              </h3>
           </div>

           <p className="text-xl text-gray-600 max-w-3xl leading-relaxed">
             Pour avoir complété avec succès le parcours d'excellence et validé l'ensemble des compétences requises en
           </p>
           
           <div className="text-4xl font-bold text-blue-800 uppercase bg-blue-50 px-8 py-2 rounded-lg border border-blue-100 shadow-sm">
             {course.title}
           </div>

           <p className="text-lg text-gray-500">
             Délivré le {today}
           </p>
        </div>

        {/* Footer / Signatures */}
        <div className="flex justify-between items-end px-16 pb-8 mt-8 z-10">
           <div className="text-center">
              <div className="w-40 border-b border-gray-800 mb-2"></div>
              <p className="text-sm text-gray-500 uppercase tracking-wider">L'Apprenant</p>
           </div>
           
           <div className="flex flex-col items-center">
              <div className="w-24 h-24 mb-2 relative flex items-center justify-center">
                {/* Gold Seal CSS */}
                <div className="absolute w-full h-full bg-yellow-400 rounded-full opacity-20"></div>
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-inner border-4 border-yellow-200 text-white font-bold text-center text-[10px] leading-tight p-1 transform rotate-12 shadow-lg">
                   CERTIFIÉ<br/>CONFORME<br/>DNK
                </div>
              </div>
           </div>

           <div className="text-center relative">
              {/* Signature Image Placeholder or Font */}
              <div className="mb-2 font-handwriting text-2xl text-blue-800 font-bold rotate-[-5deg]" style={{ fontFamily: 'cursive' }}>
                Rivaldo D.
              </div>
              <div className="w-56 border-b border-gray-800 mb-2"></div>
              <p className="text-sm font-bold text-gray-900 uppercase tracking-wider">Rivaldo DENAKPO</p>
              <p className="text-xs text-gray-500 uppercase">Fondateur & Directeur</p>
           </div>
        </div>
        
        {/* Bottom Branding */}
        <div className="absolute bottom-2 w-full text-center left-0">
           <span className="text-[10px] text-gray-300 tracking-[0.5em] uppercase">DNK ACADÉMIE • IDENTIFIANT UNIQUE: {Date.now().toString().slice(-8)}</span>
        </div>
      </div>
    </div>
  );
};