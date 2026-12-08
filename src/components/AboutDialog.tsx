import { AboutDialog as SharedAboutDialog } from "@grimdeck/kit/AboutDialog";

export function AboutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <SharedAboutDialog
      open={open}
      onClose={onClose}
      appName="Grimview"
      fallbackVersion="0.1.1"
      blurb="A minimal image viewer."
      meta="Built with Tauri, React, the image crate, jxl-oxide, and Windows Imaging."
    />
  );
}
