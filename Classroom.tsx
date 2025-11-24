import React, { useState, useEffect, useRef } from 'react';
import { Course, Message } from '../types';
import { createCourseChat, sendMessageToTutor } from '../services/geminiService';
import { storageService } from '../services/storageService';
import { Send, Mic, Image as ImageIcon, User, Bot, Loader2, ChevronRight, X } from 'lucide-react';
import { Chat } from "@google/genai";

interface ClassroomProps {
  course: Course;
  onComplete: () => void;
}

export const Classroom: React.FC<ClassroomProps> = ({ course, onComplete }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Progress State
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Initialize Chat and Load Progress/History
  useEffect(() => {
    const initClassroom = async () => {
      setIsLoading(true);
      try {
        // 1. Load Progress
        const savedProgress = storageService.getProgress(course.id);
        if (savedProgress) {
          setCurrentProgress(savedProgress.progress);
          setIsCompleted(savedProgress.status === 'COMPLETED');
        } else {
          storageService.saveProgress({
            courseId: course.id,
            progress: 0,
            score: 0,
            lastAccessed: new Date(),
            status: 'IN_PROGRESS'
          });
        }

        // 2. Load Chat History
        const savedHistory = storageService.getChatHistory(course.id);
        
        // 3. Create Chat Session with History
        const chat = createCourseChat(course.title, savedHistory);
        setChatSession(chat);
        
        if (savedHistory.length > 0) {
          // Restore messages
          setMessages(savedHistory);
        } else {
          // Start fresh
          const initialPrompt: Message = {
              id: 'system-init',
              role: 'user',
              text: `[SYSTEM] L'étudiant démarre le cours "${course.title}". Commence la phase d'évaluation.`,
              timestamp: new Date()
          };
          
          // We don't show this system prompt in the UI usually, but we need to trigger the model's first response
          // Actually, with the SDK, we can just send the first user message or let the user start.
          // To follow the spec "AI guides step by step", we trigger the welcome message manually.
          
          const responseText = await sendMessageToTutor(chat, initialPrompt);
          
          const welcomeMsg: Message = {
            id: 'welcome',
            role: 'model',
            text: responseText,
            timestamp: new Date()
          };
          
          const newHistory = [welcomeMsg];
          setMessages(newHistory);
          storageService.saveChatHistory(course.id, newHistory);
        }

      } catch (e) {
        console.error("Failed to init chat", e);
        setMessages(prev => [
            ...prev,
            {
                id: 'error',
                role: 'model',
                text: "Une erreur est survenue lors de l'initialisation du tuteur. Veuillez vérifier votre connexion ou rafraîchir la page.",
                timestamp: new Date()
            }
        ]);
      } finally {
        setIsLoading(false);
      }
    };
    
    initClassroom();
  }, [course.id, course.title]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const updateProgress = () => {
    if (isCompleted) return;
    let newProgress = currentProgress + 4;
    if (newProgress > 96) newProgress = 96;
    
    setCurrentProgress(newProgress);
    const simulatedScore = Math.min(10 + Math.floor(newProgress / 10), 20);

    storageService.saveProgress({
      courseId: course.id,
      progress: newProgress,
      score: simulatedScore,
      lastAccessed: new Date(),
      status: 'IN_PROGRESS'
    });
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || !chatSession) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      image: selectedImage || undefined,
      timestamp: new Date()
    };

    // Optimistic update
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    // Save immediately to storage
    storageService.saveChatHistory(course.id, updatedMessages);
    
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const responseText = await sendMessageToTutor(chatSession, userMsg);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      
      const finalMessages = [...updatedMessages, botMsg];
      setMessages(finalMessages);
      storageService.saveChatHistory(course.id, finalMessages);
      
      updateProgress();
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCompleteCourse = () => {
    storageService.saveProgress({
      courseId: course.id,
      progress: 100,
      score: 18,
      lastAccessed: new Date(),
      status: 'COMPLETED'
    });
    onComplete();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-white max-w-6xl mx-auto shadow-2xl md:rounded-xl overflow-hidden border border-gray-100 md:my-4">
      {/* Classroom Header */}
      <div className="bg-white p-4 border-b border-gray-200 flex justify-between items-center shadow-sm z-10">
        <div className="flex items-center gap-4 flex-1">
           <div className={`p-2 rounded-lg bg-${course.color}-100 text-${course.color}-600`}>
             <Loader2 className="w-6 h-6 animate-spin" />
           </div>
           <div className="flex-1 max-w-md">
             <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
                <span>Progression</span>
                <span>{currentProgress}%</span>
             </div>
             <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${currentProgress}%` }}
                ></div>
             </div>
           </div>
        </div>
        
        <button 
          onClick={handleCompleteCourse}
          className="ml-4 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
        >
          <GraduationCapIcon className="w-4 h-4" />
          <span className="hidden md:inline">Terminer & Certifier</span>
          <span className="md:hidden">Fin</span>
          <ChevronRight className="w-4 h-4 opacity-50" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm border-2 border-white ${msg.role === 'user' ? 'bg-blue-600' : 'bg-yellow-400'}`}>
              {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-blue-900" />}
            </div>
            
            <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-5 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
            }`}>
              {msg.image && (
                <div className="mb-3 rounded-lg overflow-hidden border border-white/20">
                  <img src={msg.image} alt="Upload" className="max-w-full max-h-64 object-cover" />
                </div>
              )}
              <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                {msg.text}
              </div>
              <div className={`text-[10px] mt-2 opacity-60 text-right ${msg.role === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
             <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center border-2 border-white shadow-sm">
               <Bot className="w-5 h-5 text-blue-900" />
             </div>
             <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-sm text-gray-500 italic">L'IA analyse votre travail (Composition, Lumière, Technique)...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        {selectedImage && (
          <div className="mb-2 flex items-center gap-2 bg-gray-100 p-2 rounded-lg w-fit">
            <img src={selectedImage} alt="Preview" className="h-12 w-12 object-cover rounded" />
            <button onClick={() => setSelectedImage(null)} className="p-1 hover:bg-gray-200 rounded-full">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        )}
        <div className="max-w-4xl mx-auto flex gap-2 items-end bg-gray-50 border border-gray-200 rounded-xl p-2 focus-within:ring-2 focus-within:ring-blue-400 focus-within:bg-white transition-all shadow-inner">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageSelect} 
            className="hidden" 
            accept="image/*" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
            title="Envoyer une image / un exercice"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Posez votre question ou envoyez votre exercice..."
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 py-2 px-2 text-gray-700 placeholder-gray-400 outline-none"
            rows={1}
          />
          <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
             <Mic className="w-5 h-5" />
          </button>
          <button 
            onClick={handleSend}
            disabled={(!input.trim() && !selectedImage) || isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const GraduationCapIcon = ({ className }: {className?: string}) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
  </svg>
);