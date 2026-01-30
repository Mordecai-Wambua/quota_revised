
import SecuritySettings from "./SecuritySettings";
import ConnectedAccounts from "./ConnectedAccounts";
import DeleteAccount from "./DeleteAccount";

import { Session, SocialAccount } from "@/components/constants";

interface SettingsTabProps {
    sessions: Session[];
    socialAccounts: SocialAccount[];
    loading: boolean;
    onTerminateSession: (sessionId: string) => void;
    onUnlinkSocial: (id: number) => void;
}

export default function SettingsTab({ sessions, socialAccounts, loading, onTerminateSession, onUnlinkSocial }: SettingsTabProps) {
    return (
        <div className="space-y-8 py-6">
            <section className="space-y-4">
                <h3 className="text-lg font-bold font-serif border-b border-border pb-2">Security</h3>
                <SecuritySettings sessions={sessions} loading={loading} onTerminateSession={onTerminateSession} />
            </section>

            <section className="space-y-4">
                <h3 className="text-lg font-bold font-serif border-b border-border pb-2">Connections</h3>
                <ConnectedAccounts accounts={socialAccounts} loading={loading} onUnlink={onUnlinkSocial} />
            </section>

            <section className="space-y-4">
                <h3 className="text-lg font-bold font-serif border-b border-border pb-2 text-red-600 dark:text-red-500">Danger Zone</h3>
                <DeleteAccount />
            </section>
        </div>
    );
}
