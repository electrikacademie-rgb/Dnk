import React, { useState, useEffect } from 'react';
import { ViewState, Course, User, Certificate } from './types';
import { storageService } from './services/storageService';
import { Header } from './components/Header';
import { CourseGrid, courses } from './components/CourseGrid';
import { Classroom } from './components/Classroom';
import { CertificateGenerator } from './components/CertificateGenerator';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Blog } from './components/Blog';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.LANDING);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [user, setUser] = useState<User | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = storageService.getUser();
    if (storedUser) {
      setUser(storedUser);
      if (storedUser.email === "jenniferlope133@gmail.com") {
        setView(ViewState.ADMIN);
      } else {
        setView(ViewState.DASHBOARD);
      }
    }
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    if (newUser.email === "jenniferlope133@gmail.com") {
        setView(ViewState.ADMIN);
    } else {
        setView(ViewState.DASHBOARD);
    }
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
    setSelectedCourse(null);
    setView(ViewState.LANDING);
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setView(ViewState.COURSE);
  };

  const handleBackToDashboard = () => {
    if (user?.email === "jenniferlope133@gmail.com") {
        setView(ViewState.ADMIN);
    } else {
        setView(ViewState.DASHBOARD);
    }
    setSelectedCourse(null);
    setSelectedCertificate(null);
  };

  const handleBrowseCatalog = () => {
    setView(ViewState.CATALOG);
  };

  const handleCourseComplete = () => {
    setView(ViewState.CERTIFICATE_VIEW);
  };

  const handleViewCertificate = (cert: Certificate) => {
    // Find course info based on certificate
    const course = courses.find(c => c.id === cert.courseId);
    if (course) {
        setSelectedCourse(course);
        setSelectedCertificate(cert); // Optional: could use this to display specific cert details in future
        setView(ViewState.CERTIFICATE_VIEW);
    }
  };

  const handleAdminView = () => {
    setView(ViewState.ADMIN);
  };

  const handleBlogView = () => {
    setView(ViewState.BLOG);
  };

  // Render content based on state
  const renderContent = () => {
    // Unauthenticated Flow
    if (!user) {
      return <Auth onLogin={handleLogin} />;
    }

    // Authenticated Flow
    switch (view) {
      case ViewState.DASHBOARD:
        return (
          <Dashboard 
            user={user}
            courses={courses}
            onContinueCourse={handleSelectCourse}
            onBrowseCatalog={handleBrowseCatalog}
            onViewCertificate={handleViewCertificate}
          />
        );

      case ViewState.CATALOG:
        return <CourseGrid onSelectCourse={handleSelectCourse} />;
      
      case ViewState.COURSE:
        if (!selectedCourse) return null;
        return (
          <Classroom 
            course={selectedCourse} 
            onComplete={handleCourseComplete} 
          />
        );

      case ViewState.CERTIFICATE_VIEW:
        if (!selectedCourse) return null;
        return (
          <CertificateGenerator 
            course={selectedCourse} 
            user={user}
            onReset={handleBackToDashboard}
          />
        );
      
      case ViewState.ADMIN:
        return <AdminDashboard adminUser={user} />;
      
      case ViewState.BLOG:
        return <Blog />;
        
      default:
        return <Dashboard 
            user={user}
            courses={courses}
            onContinueCourse={handleSelectCourse}
            onBrowseCatalog={handleBrowseCatalog}
            onViewCertificate={handleViewCertificate}
          />;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans selection:bg-yellow-200 selection:text-blue-900">
      {/* Header is visible only if logged in, or customized for specific views */}
      {user && view !== ViewState.CERTIFICATE_VIEW && (
         <div className="no-print">
          <Header 
            showBack={view === ViewState.COURSE || view === ViewState.CATALOG || view === ViewState.ADMIN || view === ViewState.BLOG} 
            showDashboardLink={view !== ViewState.DASHBOARD && user.email !== "jenniferlope133@gmail.com"}
            onBack={handleBackToDashboard}
            onDashboard={handleBackToDashboard}
            onAdmin={handleAdminView}
            onBlog={handleBlogView}
            onLogout={handleLogout}
            title={view === ViewState.COURSE ? selectedCourse?.title : undefined}
            user={user}
          />
        </div>
      )}

      <main className="flex-1 overflow-hidden relative">
        {/* Decorative background elements only on Dashboard */}
        {view === ViewState.DASHBOARD && (
          <>
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-x-1/2 -translate-y-1/2 animate-blob pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-x-1/2 translate-y-1/2 animate-blob animation-delay-2000 pointer-events-none"></div>
          </>
        )}
        
        {renderContent()}
      </main>
    </div>
  );
};

export default App;