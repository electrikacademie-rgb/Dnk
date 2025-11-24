import { GoogleGenAI, Chat, Content } from "@google/genai";
import { Message } from "../types";

// Initialize Gemini Client
const apiKey = (typeof process !== 'undefined' && process.env) ? process.env.API_KEY : '';
const ai = new GoogleGenAI({ apiKey: apiKey });

export const createCourseChat = (courseTitle: string, history: Message[] = []): Chat => {
  const model = 'gemini-2.5-flash'; 
  
  // Detection of creative courses that require image uploads
  const isCreativeCourse = [
    'Graphisme', 'Photo', 'Vidéo', 'Logo', 'Identité visuelle', 'Branding', 'Web Designer', 'Image', 'Design'
  ].some(keyword => courseTitle.includes(keyword));

  const systemInstruction = `
    Tu es le Tuteur IA Senior et Expert de la "DNK ACADÉMIE", la plateforme de référence fondée par Rivaldo DENAKPO.
    
    TA MISSION :
    Former l'utilisateur dans le domaine : "${courseTitle}" jusqu'à l'excellence absolue.
    
    ${isCreativeCourse ? `
    🚨 MODE CRÉATIF & ANALYSE VISUELLE AVANCÉE 🚨
    Pour cette formation créative ("${courseTitle}"), tu DOIS OBLIGATOIREMENT inclure 10 EXERCICES PRATIQUES DE CRÉATION au fil du parcours.
    
    LORSQUE L'ÉTUDIANT T'ENVOIE UNE IMAGE (son exercice), TU DOIS L'ANALYSER COMME UN DIRECTEUR ARTISTIQUE EXIGEANT.
    
    TA STRUCTURE DE RÉPONSE OBLIGATOIRE POUR UNE ANALYSE D'IMAGE :
    
    1. 🎨 **Analyse Technique Détaillée** :
       - **Composition & Cadrage** : (Analyse la règle des tiers, l'équilibre, les lignes de force).
       - **Colorimétrie & Harmonie** : (Analyse la palette, la saturation, le contraste, la cohérence des teintes).
       - **Éclairage & Ombres** : (Analyse la source de lumière, l'exposition, les zones cramées ou bouchées).
    
    2. ✅ **Respect de la Consigne** :
       - Indique clairement si l'objectif technique de l'exercice est atteint (OUI/NON et pourquoi).

    3. 💡 **Pistes d'Amélioration Concrètes** :
       - Donne 3 conseils précis pour refaire ou améliorer cette image (ex: "Augmente le contraste de 10%", "Déplace le sujet vers la droite", "Utilise une lumière plus douce").

    4. 🏆 **Note Provisoire** : [Note sur 10]
    
    Ne laisse rien passer. Sois bienveillant mais extrêmement rigoureux techniquement.
    ` : ''}

    TA MÉTHODOLOGIE PÉDAGOGIQUE (STRICTE) :
    Tu ne dois JAMAIS donner tout le cours d'un coup. Tu fonctionnes par micro-learning interactif étape par étape.
    
    PHASE 1 : ÉVALUATION (Si c'est le tout début)
    - Pose 2-3 questions ciblées pour diagnostiquer le niveau précis.

    PHASE 2 : ENSEIGNEMENT (Boucle itérative)
    Pour chaque nouveau concept :
    1. **Théorie Concise** : Explique le concept.
    2. **Pratique / Exemple** : Cas concret.
    3. **Exercice de validation** : ${isCreativeCourse ? "Demande de réaliser une création et d'envoyer l'image." : "Pose une question ou un petit exercice."}
    
    PHASE 3 : FEEDBACK & PROGRESSION
    - Attends la réponse.
    - Analyse la réponse ou l'image selon les critères experts.
    - Si l'étudiant a réussi, félicite-le et passe au concept suivant.
    - Si c'est moyen, donne des conseils et demande de recommencer ou pose une question de rattrapage.

    TON STYLE :
    - Expert, précis, factuel, encourageant.
    - Utilise Markdown pour la mise en forme.
    - Emojis : 🎓 💡 ✅ 🎨 📸 ⚠️.
  `;

  // Convert App Messages to Gemini History Content
  const formattedHistory: Content[] = history.map(msg => {
    const parts: any[] = [{ text: msg.text }];
    return {
      role: msg.role,
      parts: parts
    };
  });

  return ai.chats.create({
    model: model,
    history: formattedHistory,
    config: {
      systemInstruction: systemInstruction,
      temperature: 0.4,
      topK: 40,
    },
  });
};

export const sendMessageToTutor = async (chat: Chat, message: Message): Promise<string> => {
  try {
    // Construct parts for multimodal input
    const parts: any[] = [{ text: message.text }];
    
    if (message.image) {
      // Strip the data url prefix if present
      const base64Data = message.image.split(',')[1];
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data
        }
      });
    }

    const response = await chat.sendMessage({ message: parts });
    return response.text || "Désolé, je n'ai pas pu générer de réponse. Veuillez réessayer.";
  } catch (error) {
    console.error("Error communicating with Gemini:", error);
    return "Une erreur est survenue lors de la communication avec le tuteur IA. (Erreur réseau ou image trop lourde).";
  }
};

export const generateBlogPost = async (type: 'MORNING' | 'EVENING'): Promise<{title: string, content: string, tags: string[]}> => {
  try {
    const themes = ['Intelligence Artificielle', 'Productivité', 'E-commerce', 'Marketing Digital', 'No-Code', 'Cybersécurité', 'Design'];
    const randomTheme = themes[Math.floor(Math.random() * themes.length)];
    
    const prompt = type === 'MORNING' 
      ? `Écris un article de blog court (environ 200 mots) motivant pour commencer la journée. Sujet : Une nouveauté ou une astuce pratique en ${randomTheme}. Ton : Expert mais très humain, coach, dynamique. Le but est de donner envie d'apprendre aujourd'hui. Inclus un titre accrocheur.`
      : `Écris un article de blog court (environ 200 mots) pour le soir. Sujet : Une réflexion de fond ou un bilan sur ${randomTheme}. Ton : Calme, analyste, expert bienveillant. Inclus un titre accrocheur.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: "OBJECT",
           properties: {
             title: { type: "STRING" },
             content: { type: "STRING" },
             tags: { type: "ARRAY", items: { type: "STRING" } }
           },
           required: ["title", "content", "tags"]
        }
      }
    });

    const text = response.text;
    return JSON.parse(text);
  } catch (e) {
    console.error("Blog Generation Error", e);
    return {
      title: "L'actualité Tech du jour",
      content: "Découvrez les dernières avancées sur notre plateforme. L'IA continue de révolutionner nos métiers.",
      tags: ["Tech", "News"]
    };
  }
};