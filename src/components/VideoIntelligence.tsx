import { useState } from "react";
import { Button } from "@/src/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/Card";
import { geminiService } from "@/src/services/gemini";
import { Loader2, Video, FileAudio, Search, Upload, FileText, Sparkles, Save } from "lucide-react";
import { auth, db, collection, addDoc, serverTimestamp, OperationType, handleFirestoreError } from "@/src/lib/firebase";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";

export function VideoIntelligence() {
  const [file, setFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("Summarize this video and list the key events with timestamps.");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [mode, setMode] = useState<"video" | "audio">("video");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setFileBase64(base64);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleProcess = async () => {
    if (!fileBase64) return;
    setIsProcessing(true);
    setResult(null);
    try {
      if (mode === "video") {
        const analysis = await geminiService.analyzeVideo(fileBase64, prompt);
        setResult(analysis);
      } else {
        const transcription = await geminiService.transcribeAudio(fileBase64);
        setResult(transcription);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!result || !auth.currentUser) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'projects'), {
        uid: auth.currentUser.uid,
        title: (mode === "video" ? "Video Analysis: " : "Transcription: ") + result.slice(0, 20) + "...",
        type: 'writing', // Storing analysis as writing type
        content: result,
        createdAt: serverTimestamp(),
      });
      alert("Analysis saved to your dashboard!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'projects');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Video & Audio Intelligence</h1>
        <p className="text-muted-foreground">Extract insights, summaries, and transcriptions from your media.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>Upload your media for analysis.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex p-1 bg-muted rounded-lg">
              <Button
                variant={mode === "video" ? "secondary" : "ghost"}
                className="flex-1 gap-2"
                onClick={() => { setMode("video"); setFile(null); setFileBase64(null); }}
              >
                <Video className="w-4 h-4" /> Video
              </Button>
              <Button
                variant={mode === "audio" ? "secondary" : "ghost"}
                className="flex-1 gap-2"
                onClick={() => { setMode("audio"); setFile(null); setFileBase64(null); }}
              >
                <FileAudio className="w-4 h-4" /> Audio
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Upload File</label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
                    <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      {file ? file.name : `Click to upload ${mode} file`}
                    </p>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept={mode === "video" ? "video/*" : "audio/*"} 
                    onChange={handleFileUpload} 
                  />
                </label>
              </div>
            </div>

            {mode === "video" && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Analysis Prompt</label>
                <textarea
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
            )}

            <Button className="w-full gap-2" onClick={handleProcess} disabled={isProcessing || !fileBase64}>
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {mode === "video" ? "Analyze Video" : "Transcribe Audio"}
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 min-h-[500px] flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Results</CardTitle>
            {result && (
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save to Projects
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="prose prose-sm dark:prose-invert max-w-none"
                >
                  <ReactMarkdown>{result}</ReactMarkdown>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">No results yet</p>
                    <p className="text-sm">Upload a file and click process to see the intelligence in action.</p>
                  </div>
                </div>
              )}
            </AnimatePresence>

            {isProcessing && (
              <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-primary" />
                  <p className="text-sm font-medium animate-pulse">
                    {mode === "video" ? "Analyzing video content..." : "Transcribing audio..."}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
