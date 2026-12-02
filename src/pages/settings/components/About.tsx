import { Header } from "@/components";
import { GithubIcon } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";

export const About = () => {
  return (
    <div id="about" className="relative space-y-3">
      <Header
        title="About"
        description="Poise is built on open-source software"
        isMainTitle
      />
      <div className="space-y-2">
        <button
          onClick={() =>
            openUrl("https://github.com/samuellasisi24-netizen/poise-desktop")
          }
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <GithubIcon className="h-4 w-4" />
          Open-source licenses (GPL-3.0)
        </button>
      </div>
    </div>
  );
};
