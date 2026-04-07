import { cn } from "@/src/lib/utils";
import { Button } from "@/src/components/ui/Button";
import { Image, Video, PenTool, FolderOpen, Settings, LogOut, Sparkles, BrainCircuit } from "lucide-react";

import { auth, signOut } from "@/src/lib/firebase";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  className?: string;
}

export function Sidebar({ activeTab, setActiveTab, className }: SidebarProps) {
  const user = auth.currentUser;

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out failed", error);
    }
  };
  const menuItems = [
    { id: "images", label: "Image Studio", icon: Image },
    { id: "videos", label: "Video Studio", icon: Video },
    { id: "intelligence", label: "Video Intelligence", icon: BrainCircuit },
    { id: "writing", label: "Writing Assistant", icon: PenTool },
    { id: "projects", label: "My Projects", icon: FolderOpen },
  ];

  return (
    <div className={cn("flex flex-col h-full bg-card border-r w-64", className)}>
      <div className="p-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <Sparkles className="text-primary-foreground w-5 h-5" />
        </div>
        <span className="font-bold text-xl tracking-tight">Lumina</span>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <Button
            key={item.id}
            variant={activeTab === item.id ? "secondary" : "ghost"}
            className={cn(
              "w-full justify-start gap-3 px-3",
              activeTab === item.id && "bg-secondary font-semibold"
            )}
            onClick={() => setActiveTab(item.id)}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </Button>
        ))}
      </nav>

      <div className="p-4 mt-auto border-t space-y-2">
        {user && (
          <div className="px-3 py-2 flex items-center gap-3 mb-2">
            <img 
              src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
              alt="Avatar" 
              className="w-8 h-8 rounded-full border"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{user.displayName}</span>
              <span className="text-[10px] text-muted-foreground truncate">{user.email}</span>
            </div>
          </div>
        )}
        <Button variant="ghost" className="w-full justify-start gap-3 px-3">
          <Settings className="w-5 h-5" />
          Settings
        </Button>
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 px-3 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleSignOut}
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
