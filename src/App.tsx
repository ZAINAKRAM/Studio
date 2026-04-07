/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Sidebar } from "@/src/components/Sidebar";
import { ImageStudio } from "@/src/components/ImageStudio";
import { VideoStudio } from "@/src/components/VideoStudio";
import { WritingAssistant } from "@/src/components/WritingAssistant";
import { VideoIntelligence } from "@/src/components/VideoIntelligence";
import { Projects } from "@/src/components/Projects";
import { Button } from "@/src/components/ui/Button";
import { ErrorBoundary } from "@/src/components/ErrorBoundary";
import { Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, googleProvider, signInWithPopup, onAuthStateChanged, FirebaseUser, db, doc, setDoc, getDoc, serverTimestamp } from "@/src/lib/firebase";

export default function App() {
  const [activeTab, setActiveTab] = useState("images");
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Sync user profile to Firestore
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            role: 'user',
            createdAt: serverTimestamp(),
          });
        }
        setUser(currentUser);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center space-y-8"
        >
          <div className="space-y-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-primary/20">
              <Sparkles className="text-primary-foreground w-10 h-10" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">Lumina AI Studio</h1>
            <p className="text-muted-foreground text-lg">
              The all-in-one content creation engine for the modern entrepreneur.
            </p>
          </div>

          <div className="space-y-4">
            <Button className="w-full h-12 text-lg font-semibold" onClick={handleLogin}>
              Sign in with Google
            </Button>
            <p className="text-xs text-muted-foreground">
              By joining, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-8 border-t">
            <div className="space-y-1">
              <p className="text-2xl font-bold">4K</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Images</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold">HD</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Videos</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold">SEO</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Writing</p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="flex h-screen bg-background overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "images" && <ImageStudio />}
              {activeTab === "videos" && <VideoStudio />}
              {activeTab === "intelligence" && <VideoIntelligence />}
              {activeTab === "writing" && <WritingAssistant />}
              {activeTab === "projects" && <Projects />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </ErrorBoundary>
  );
}

