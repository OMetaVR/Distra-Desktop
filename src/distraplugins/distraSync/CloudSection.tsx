/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Distra Sync's settings, shown in the Cloud tab (src/components/settings/tabs/sync/CloudTab.tsx).

import { Button } from "@components/Button";
import { Divider } from "@components/Divider";
import { Flex } from "@components/Flex";
import { FormSwitch } from "@components/FormSwitch";
import { Heading } from "@components/Heading";
import { Paragraph } from "@components/Paragraph";
import { Margins } from "@utils/margins";
import { Select, showToast, TextInput, useState } from "@webpack/common";

import { settings, syncNow } from "./index";

const BACKENDS = [
    { label: "Off", value: "none" },
    { label: "GitHub Gist (token with the gist scope)", value: "gist" },
    { label: "Your own server (GET and PUT of one JSON file)", value: "endpoint" },
];

function Field({ title, value, placeholder, secret, onChange }: { title: string; value: string; placeholder?: string; secret?: boolean; onChange(value: string): void; }) {
    return (
        <div className={Margins.top8}>
            <Paragraph className={Margins.bottom8}>{title}</Paragraph>
            <TextInput type={secret ? "password" : "text"} value={value} placeholder={placeholder} onChange={onChange} />
        </div>
    );
}

export function DistraSyncSection() {
    const s = settings.use();
    const [busy, setBusy] = useState(false);

    async function run() {
        setBusy(true);
        try {
            showToast({ text: `Distra Sync: ${await syncNow()}`, variant: "success" });
        } catch (e: any) {
            showToast({ text: `Distra Sync failed: ${e?.message ?? e}`, variant: "critical" });
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <Divider className={Margins.top20} />
            <Heading className={Margins.top20}>Distra Sync</Heading>
            <Paragraph className={Margins.bottom16}>
                Keeps PinDMs, BlockKeywords and Timezones the same here and in Distra for iOS, through a file in a private GitHub
                Gist or on your own server. Use the same gist or URL on your phone (Settings, Distra, Sync). Each list keeps the side
                that changed it last; a device that joins takes the lists that are already synced.
            </Paragraph>

            <Select
                options={BACKENDS}
                isSelected={v => v === (s.backend ?? "none")}
                select={v => { settings.store.backend = v; }}
                serialize={v => v}
            />

            {s.backend === "gist" && (
                <>
                    <Field title="GitHub token" value={s.gistToken} placeholder="ghp_... (gist scope)" secret onChange={v => { settings.store.gistToken = v; }} />
                    <Field title="Gist ID" value={s.gistId} placeholder="Empty: created on the first sync" onChange={v => { settings.store.gistId = v.trim(); }} />
                </>
            )}
            {s.backend === "endpoint" && (
                <>
                    <Field title="URL" value={s.endpointUrl} placeholder="https://example.com/distra-sync.json" onChange={v => { settings.store.endpointUrl = v; }} />
                    <Field title="Bearer token (optional)" value={s.endpointToken} secret onChange={v => { settings.store.endpointToken = v; }} />
                </>
            )}

            <div className={Margins.top16}>
                <FormSwitch title="PinDMs" description="Categories and the DMs pinned in them" value={s.syncPinDms} onChange={v => { settings.store.syncPinDms = v; }} hideBorder />
                <FormSwitch title="BlockKeywords" description="Blocked words and how they match (BlockKeywords applies them after a restart)" value={s.syncBlockKeywords} onChange={v => { settings.store.syncBlockKeywords = v; }} hideBorder />
                <FormSwitch title="Timezones" description="Timezones you set for people" value={s.syncTimezones} onChange={v => { settings.store.syncTimezones = v; }} hideBorder />
            </div>

            <Flex gap="8px" className={Margins.top16}>
                <Button style={{ flex: 1 }} disabled={busy || s.backend === "none"} onClick={run}>
                    {busy ? "Syncing..." : "Sync now"}
                </Button>
            </Flex>
        </>
    );
}
