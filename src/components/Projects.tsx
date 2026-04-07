import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/Card";
import { Badge } from "@/src/components/ui/Badge";
import { Image, Video, PenTool, ExternalLink, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/src/components/ui/Button";
import { auth, db, collection, query, where, onSnapshot, deleteDoc, doc, OperationType, handleFirestoreError } from "@/src/lib/firebase";

interface Project {
  id: string;
  title: string;
  type: "image" | "video" | "writing";
  content: string;
  createdAt: any;
}

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'projects'),
      where('uid', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Project[];
      
      // Sort client-side since we might not have an index yet
      projectsData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      
      setProjects(projectsData);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'projects');
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "image": return <Image className="w-4 h-4" />;
      case "video": return <Video className="w-4 h-4" />;
      case "writing": return <PenTool className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">My Projects</h1>
        <p className="text-muted-foreground">Manage and export your AI-generated assets.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-xl border-2 border-dashed">
          <p className="text-muted-foreground">No projects found. Start creating in the studios!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Card key={project.id} className="group hover:shadow-md transition-shadow overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2 truncate pr-2">
                  {getIcon(project.type)}
                  <span className="truncate">{project.title}</span>
                </CardTitle>
                <Badge variant="secondary" className="capitalize shrink-0">{project.type}</Badge>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4">
                  <div className="aspect-video bg-muted rounded-md flex items-center justify-center overflow-hidden border">
                    {project.type === "image" && (
                      <img src={project.content} alt={project.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    )}
                    {project.type === "video" && (
                      <video src={project.content} className="w-full h-full object-cover" />
                    )}
                    {project.type === "writing" && (
                      <div className="p-4 text-[8px] text-muted-foreground line-clamp-6 overflow-hidden">
                        {project.content}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{project.createdAt?.toDate().toLocaleDateString() || 'Just now'}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-7 w-7 text-destructive"
                        onClick={() => handleDelete(project.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
