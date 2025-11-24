import { User, CourseProgress, Certificate, Message, BlogPost, StudentSummary } from '../types';

const USER_SESSION_KEY = 'dnk_current_session_user';
const ALL_USERS_KEY = 'dnk_all_users';
const BLOG_KEY = 'dnk_blog_posts';

// Helpers to generate keys based on User ID
const getProgressKey = (userId: string) => `dnk_progress_${userId}`;
const getCertificatesKey = (userId: string) => `dnk_certificates_${userId}`;
const getChatKey = (userId: string, courseId: string) => `dnk_chat_${userId}_${courseId}`;

export const storageService = {
  // --- User Session & Auth ---

  login: (firstName: string, lastName: string, email: string): User => {
    const normalizedEmail = email.toLowerCase().trim();
    const user: User = {
      id: normalizedEmail,
      firstName,
      lastName,
      email: normalizedEmail,
      registeredAt: new Date(),
    };

    // 1. Save to Session (Current User)
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));

    // 2. Save to "Database" (All Users List) if new
    const allUsers = storageService.getUsersList();
    const existingUserIndex = allUsers.findIndex(u => u.id === user.id);
    
    if (existingUserIndex === -1) {
      allUsers.push(user);
    } else {
      // Update existing user info (keep original registration date)
      user.registeredAt = new Date(allUsers[existingUserIndex].registeredAt);
      allUsers[existingUserIndex] = user;
    }
    
    localStorage.setItem(ALL_USERS_KEY, JSON.stringify(allUsers));
    
    return user;
  },

  getUser: (): User | null => {
    try {
      const data = localStorage.getItem(USER_SESSION_KEY);
      if (!data) return null;
      const user = JSON.parse(data);
      return {
        ...user,
        registeredAt: new Date(user.registeredAt)
      };
    } catch (e) {
      console.warn("Failed to parse user session", e);
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem(USER_SESSION_KEY);
  },

  getUsersList: (): User[] => {
    try {
      const data = localStorage.getItem(ALL_USERS_KEY);
      if (!data) return [];
      const users = JSON.parse(data);
      return users.map((u: any) => ({ ...u, registeredAt: new Date(u.registeredAt) }));
    } catch (e) {
      return [];
    }
  },

  // --- Progress Management (User Scoped) ---

  saveProgress: (progress: CourseProgress) => {
    const currentUser = storageService.getUser();
    if (!currentUser) return;

    try {
      const key = getProgressKey(currentUser.id);
      const allProgress = storageService.getAllProgress(); // Uses internal getUser() context
      allProgress[progress.courseId] = progress;
      localStorage.setItem(key, JSON.stringify(allProgress));
    } catch (e) {
      console.error("Failed to save progress", e);
    }
  },

  getProgress: (courseId: string): CourseProgress | null => {
    try {
      const allProgress = storageService.getAllProgress();
      const data = allProgress[courseId];
      if (data) {
        return {
          ...data,
          lastAccessed: new Date(data.lastAccessed)
        };
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  getAllProgress: (userIdOverride?: string): Record<string, CourseProgress> => {
    try {
      const userId = userIdOverride || storageService.getUser()?.id;
      if (!userId) return {};

      const data = localStorage.getItem(getProgressKey(userId));
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  },

  // --- Certificate Management (User Scoped) ---

  addCertificate: (cert: Certificate) => {
    const currentUser = storageService.getUser();
    if (!currentUser) return;

    try {
      const key = getCertificatesKey(currentUser.id);
      const certs = storageService.getCertificates();
      const exists = certs.some(c => c.courseId === cert.courseId);
      
      if (!exists) {
        certs.push(cert);
        localStorage.setItem(key, JSON.stringify(certs));
      }
    } catch (e) {
      console.error("Failed to add certificate", e);
    }
  },

  getCertificates: (userIdOverride?: string): Certificate[] => {
    try {
      const userId = userIdOverride || storageService.getUser()?.id;
      if (!userId) return [];

      const data = localStorage.getItem(getCertificatesKey(userId));
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  // --- Chat History (User & Course Scoped) ---

  saveChatHistory: (courseId: string, messages: Message[]) => {
    const currentUser = storageService.getUser();
    if (!currentUser) return;

    try {
      const key = getChatKey(currentUser.id, courseId);
      localStorage.setItem(key, JSON.stringify(messages));
    } catch (e) {
      console.error("Failed to save chat history", e);
    }
  },

  getChatHistory: (courseId: string): Message[] => {
    const currentUser = storageService.getUser();
    if (!currentUser) return [];

    try {
      const key = getChatKey(currentUser.id, courseId);
      const data = localStorage.getItem(key);
      if (!data) return [];
      const messages = JSON.parse(data);
      return messages.map((m: any) => ({
        ...m,
        timestamp: new Date(m.timestamp)
      }));
    } catch (e) {
      return [];
    }
  },

  // --- Blog (Global) ---

  saveBlogPost: (post: BlogPost) => {
    try {
      const posts = storageService.getBlogPosts();
      posts.unshift(post);
      localStorage.setItem(BLOG_KEY, JSON.stringify(posts));
    } catch (e) {
      console.error("Failed to save blog post", e);
    }
  },

  getBlogPosts: (): BlogPost[] => {
    try {
      const data = localStorage.getItem(BLOG_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  // --- Data Import/Export (Manual Sync) ---
  
  exportUserData: (user: User): string => {
    const userId = user.id;
    const exportData = {
        user: user,
        progress: storageService.getAllProgress(userId),
        certificates: storageService.getCertificates(userId),
        // Export chats for active courses
        chats: {} as Record<string, Message[]>
    };
    
    // Try to export chat history for courses in progress
    const progress = exportData.progress;
    Object.keys(progress).forEach(courseId => {
        exportData.chats[courseId] = storageService.getChatHistory(courseId);
    });

    // Encode to base64 to make it "copy-pasteable" as a single string (simple obfuscation)
    return btoa(JSON.stringify(exportData));
  },

  importUserData: (base64Data: string): boolean => {
      try {
          const jsonStr = atob(base64Data);
          const data = JSON.parse(jsonStr);
          
          if (!data.user || !data.user.id) return false;
          
          const userId = data.user.id;
          
          // 1. Update User in All Users List
          const allUsers = storageService.getUsersList();
          const idx = allUsers.findIndex(u => u.id === userId);
          if (idx !== -1) {
              allUsers[idx] = { ...data.user, registeredAt: new Date(data.user.registeredAt) };
          } else {
              allUsers.push({ ...data.user, registeredAt: new Date(data.user.registeredAt) });
          }
          localStorage.setItem(ALL_USERS_KEY, JSON.stringify(allUsers));

          // 2. Update Progress
          if (data.progress) {
              localStorage.setItem(getProgressKey(userId), JSON.stringify(data.progress));
          }

          // 3. Update Certificates
          if (data.certificates) {
              localStorage.setItem(getCertificatesKey(userId), JSON.stringify(data.certificates));
          }
          
          // 4. Update Chats (restore history if present)
          if (data.chats) {
              Object.keys(data.chats).forEach(courseId => {
                  const chatKey = getChatKey(userId, courseId);
                  localStorage.setItem(chatKey, JSON.stringify(data.chats[courseId]));
              });
          }

          return true;
      } catch (e) {
          console.error("Import failed", e);
          return false;
      }
  },

  // --- Admin Functions (Real Data Aggregation) ---

  getAllStudents: (): StudentSummary[] => {
    const allUsers = storageService.getUsersList();
    
    return allUsers.map(user => {
      const userProgressMap = storageService.getAllProgress(user.id);
      const userCerts = storageService.getCertificates(user.id);
      
      const progressValues = Object.values(userProgressMap);
      const activeCourses = progressValues.filter(p => p.status === 'IN_PROGRESS').length;
      const completedCourses = userCerts.length; 

      // Calculate Average Score
      const startedCourses = progressValues.filter(p => p.status !== 'NOT_STARTED');
      const averageScore = startedCourses.length > 0
        ? Number((startedCourses.reduce((acc, curr) => acc + curr.score, 0) / startedCourses.length).toFixed(1))
        : 0;

      // Estimate Last Login
      let lastLogin = user.registeredAt;
      if (startedCourses.length > 0) {
         const lastActivity = startedCourses.reduce((latest, curr) => {
            const d = new Date(curr.lastAccessed);
            return d > latest ? d : latest;
         }, new Date(0));
         if (lastActivity > lastLogin) lastLogin = lastActivity;
      }

      return {
        user,
        activeCourses,
        completedCourses,
        averageScore,
        lastLogin
      };
    });
  },

  // TEST DATA GENERATION
  seedTestStudents: () => {
    const testUsers: User[] = [
      { id: 'sophie.martin@email.com', firstName: 'Sophie', lastName: 'Martin', email: 'sophie.martin@email.com', registeredAt: new Date(Date.now() - 86400000 * 5) },
      { id: 'lucas.dubois@email.com', firstName: 'Lucas', lastName: 'Dubois', email: 'lucas.dubois@email.com', registeredAt: new Date(Date.now() - 86400000 * 12) },
      { id: 'emma.bernard@email.com', firstName: 'Emma', lastName: 'Bernard', email: 'emma.bernard@email.com', registeredAt: new Date(Date.now() - 86400000 * 2) },
    ];

    const currentUsers = storageService.getUsersList();
    const newUsers = testUsers.filter(tu => !currentUsers.some(u => u.id === tu.id));
    localStorage.setItem(ALL_USERS_KEY, JSON.stringify([...currentUsers, ...newUsers]));

    const sophieProgress: Record<string, any> = {
       '1': { courseId: '1', progress: 100, score: 18, lastAccessed: new Date(), status: 'COMPLETED' },
       '5': { courseId: '5', progress: 45, score: 14, lastAccessed: new Date(), status: 'IN_PROGRESS' }
    };
    localStorage.setItem(getProgressKey('sophie.martin@email.com'), JSON.stringify(sophieProgress));
    
    const sophieCerts = [
        { id: 'cert_1', courseId: '1', courseTitle: 'Électrotechnique', issueDate: new Date().toLocaleDateString(), studentName: 'Sophie Martin' }
    ];
    localStorage.setItem(getCertificatesKey('sophie.martin@email.com'), JSON.stringify(sophieCerts));

    const lucasProgress: Record<string, any> = {
       '19': { courseId: '19', progress: 10, score: 12, lastAccessed: new Date(), status: 'IN_PROGRESS' }
    };
    localStorage.setItem(getProgressKey('lucas.dubois@email.com'), JSON.stringify(lucasProgress));

    window.location.reload();
  },

  clearDatabase: () => {
    localStorage.clear();
    window.location.reload();
  }
};