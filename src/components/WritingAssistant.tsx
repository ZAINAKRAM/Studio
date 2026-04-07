import { useState } from "react";
import { Button } from "@/src/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/Card";
import { Input } from "@/src/components/ui/Input";
import { geminiService } from "@/src/services/gemini";
import { Loader2, Send, Search, Sparkles, User, Volume2, BrainCircuit, Save } from "lucide-react";
import { auth, db, collection, addDoc, serverTimestamp, OperationType, handleFirestoreError } from "@/src/lib/firebase";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function WritingAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [useSearch, setUseSearch] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSend = async (mode: "normal" | "thinking" = "normal") => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    if (mode === "thinking") setIsThinking(true);

    try {
      let response;
      if (mode === "thinking") {
        response = await geminiService.thinkingTask(input);
      } else {
        const systemInstruction = "You are an expert SEO content writer and marketing strategist. Help the user create high-quality, engaging, and optimized content for their business.";
        response = await geminiService.generateContent(input, systemInstruction, useSearch);
      }
      
      const assistantMessage: Message = { role: "assistant", content: response || "I'm sorry, I couldn't generate a response." };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setIsThinking(false);
    }
  };

  const playAudio = async (text: string) => {
    try {
      const base64 = await geminiService.generateSpeech(text);
      const audio = new Audio(`data:audio/wav;base64,${base64}`);
      audio.play();
    } catch (error) {
      console.error("TTS failed", error);
    }
  };

  const handleSave = async (content: string) => {
    if (!content || !auth.currentUser) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'projects'), {
        uid: auth.currentUser.uid,
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        type: 'writing',
        content: content,
        createdAt: serverTimestamp(),
      });
      alert("Content saved to your dashboard!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'projects');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Writing Assistant</h1>
          <p className="text-muted-foreground">Craft high-converting copy with AI intelligence.</p>
        </div>
        <Button
          variant={useSearch ? "default" : "outline"}
          size="sm"
          onClick={() => setUseSearch(!useSearch)}
          className="gap-2"
        >
          <Search className="w-4 h-4" />
          {useSearch ? "Search Enabled" : "Search Disabled"}
        </Button>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">Start a conversation</p>
                <p className="text-sm">Ask me to write a blog post, social media caption, or email campaign.</p>
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.role === "assistant" ? "flex-row" : "flex-row-reverse"}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === "assistant" ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}>
                  {msg.role === "assistant" ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>
                <div className={`flex flex-col gap-1 max-w-[80%] ${msg.role === "user" ? "items-end" : ""}`}>
                  <div className={`rounded-2xl px-4 py-2 text-sm ${
                    msg.role === "assistant" ? "bg-muted/50" : "bg-primary text-primary-foreground"
                  }`}>
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    {msg.role === "assistant" && (
                      <div className="flex gap-2 mt-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-50 hover:opacity-100"
                          onClick={() => playAudio(msg.content)}
                        >
                          <Volume2 className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-50 hover:opacity-100"
                          onClick={() => handleSave(msg.content)}
                          disabled={isSaving}
                        >
                          {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="bg-muted/50 rounded-2xl px-4 py-2 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          )}
        </CardContent>
        <div className="p-4 border-t bg-card">
          <div className="flex gap-2">
            <Input
              placeholder="Type your request here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={isLoading}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleSend("thinking")}
              disabled={isLoading || !input.trim()}
              title="Deep Thinking Mode"
            >
              <BrainCircuit className={`w-4 h-4 ${isThinking ? "text-primary animate-pulse" : ""}`} />
            </Button>
            <Button size="icon" onClick={() => handleSend()} disabled={isLoading || !input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
