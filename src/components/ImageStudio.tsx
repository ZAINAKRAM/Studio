import { useState } from "react";
import { Button } from "@/src/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/Card";
import { Input } from "@/src/components/ui/Input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/Tabs";
import { geminiService } from "@/src/services/gemini";
import { auth, db, collection, addDoc, serverTimestamp, OperationType, handleFirestoreError } from "@/src/lib/firebase";
import { Loader2, Download, Share2, Wand2, Image, Save } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function ImageStudio() {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [imageSize, setImageSize] = useState("1K");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setGeneratedImage(null);
    try {
      const url = await geminiService.generateImage(prompt, aspectRatio, imageSize);
      setGeneratedImage(url);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedImage || !auth.currentUser) return;
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'projects'), {
        uid: auth.currentUser.uid,
        title: prompt.slice(0, 30) + (prompt.length > 30 ? "..." : ""),
        type: 'image',
        content: generatedImage,
        prompt: prompt,
        config: { aspectRatio, imageSize },
        createdAt: serverTimestamp(),
      });
      alert("Project saved to your dashboard!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'projects');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Image Studio</h1>
        <p className="text-muted-foreground">Create studio-quality visuals for your brand.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Fine-tune your generation settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {["1:1", "4:3", "16:9", "9:16", "3:2", "2:3"].map((ratio) => (
                  <Button
                    key={ratio}
                    variant={aspectRatio === ratio ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAspectRatio(ratio)}
                    className="text-xs"
                  >
                    {ratio}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Quality</label>
              <Tabs value={imageSize} onValueChange={setImageSize}>
                <TabsList className="grid grid-cols-3 w-full">
                  <TabsTrigger value="1K">1K</TabsTrigger>
                  <TabsTrigger value="2K">2K</TabsTrigger>
                  <TabsTrigger value="4K">4K</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Prompt</label>
              <textarea
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Describe the image you want to create..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <Button className="w-full gap-2" onClick={handleGenerate} disabled={isGenerating || !prompt}>
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              Generate Image
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 min-h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center bg-muted/30 rounded-b-lg p-0 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {generatedImage ? (
                <motion.div
                  key="image"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full h-full flex flex-col"
                >
                  <img
                    src={generatedImage}
                    alt="Generated"
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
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
                    <Image className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">No image generated yet</p>
                    <p className="text-sm text-muted-foreground">Enter a prompt and click generate to see the magic.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isGenerating && (
              <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-primary" />
                  <p className="text-sm font-medium animate-pulse">Generating your masterpiece...</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
