import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { PageTitle } from "../../ui";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  // Checked here as well as in the layout: Next.js can render a page without re-running its layout.
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <PageTitle>Settings</PageTitle>
      <SettingsForm initial={settings} />
    </>
  );
}
