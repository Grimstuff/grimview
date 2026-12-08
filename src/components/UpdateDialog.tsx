import { UpdateDialog as SharedUpdateDialog } from "@grimdeck/kit/UpdateDialog";
import { grimviewUpdater } from "../lib/updates";

export function UpdateDialog() {
  return (
    <SharedUpdateDialog
      appName="Grimview"
      updater={grimviewUpdater}
      installedHint="Grimview will close, install and reopen. Other Grimview windows close too."
    />
  );
}
