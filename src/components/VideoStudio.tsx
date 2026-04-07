import { useState } from "react";
import { Button } from "@/src/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/Card";
import { Input } from "@/src/components/ui/Input";
import { geminiService } from "@/src/services/gemini";
import { auth, db, collection, addDoc, serverTimestamp, OperationType, handleFirestoreError } from "@/src/lib/firebase";
import { Loader2, Video, Wand2, Play, Download, Share2, Upload, X, Image as ImageIcon, Save } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function VideoStudio() {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt && !selectedImage) return;
    setIsGenerating(true);
    setGeneratedVideo(null);
    try {
      const imageBase64 = selectedImage ? selectedImage.split(',')[1] : undefined;
      const url = await geminiService.generateVideo(prompt, aspectRatio, imageBase64);
      setGeneratedVideo(url);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedVideo || !auth.currentUser) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'projects'), {
        uid: auth.currentUser.uid,
        title: prompt ? (prompt.slice(0, 30) + (prompt.length > 30 ? "..." : "")) : "Generated Video",
        type: 'video',
        content: generatedVideo,
        prompt: prompt,
        config: { aspectRatio },
        createdAt: serverTimestamp(),
      });
      alert("Video saved to your dashboard!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'projects');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Video Studio</h1>
        <p className="text-muted-foreground">Generate cinematic short-form videos from text.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Set your video parameters.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-2">
                {["16:9", "9:16"].map((ratio) => (
                  <Button
                    key={ratio}
                    variant={aspectRatio === ratio ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAspectRatio(ratio)}
                    className="text-xs"
                  >
                    {ratio === "16:9" ? "Landscape (16:9)" : "Portrait (9:16)"}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Source Image (Optional)</label>
              {selectedImage ? (
                <div className="relative aspect-video rounded-md overflow-hidden border bg-muted">
                  <img src={selectedImage} className="w-full h-full object-cover" alt="Selected" />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-6 w-6 rounded-full"
                    onClick={() => setSelectedImage(null)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Click to upload starting image</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Prompt</label>
              <textarea
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Describe the motion or scene..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <Button className="w-full gap-2" onClick={handleGenerate} disabled={isGenerating || (!prompt && !selectedImage)}>
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              Generate Video
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 min-h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center bg-muted/30 rounded-b-lg p-0 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {generatedVideo ? (
                <motion.div
                  key="video"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full h-full flex flex-col"
                >
                  <video
                    src={generatedVideo}
                    controls
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <Button 
                      size="sm" 
                      variant="secondary" 
                      className="rounded-full shadow-lg gap-2"
                      onClick={handleSave}
                      disabled={isSaving}
                    >
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Save to Projects
                    </Button>
                    <Button size="icon" variant="secondary" className="rounded-full shadow-lg">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center space-y-4 p-8"
                >
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                    <Video className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">No video generated yet</p>
                    <p className="text-sm text-muted-foreground">Enter a prompt and click generate to see the magic.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isGenerating && (
              <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-primary" />
                  <p className="text-sm font-medium animate-pulse">Generating your video (can take a few minutes)...</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
