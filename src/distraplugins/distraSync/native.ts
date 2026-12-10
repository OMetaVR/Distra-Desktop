/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { IpcMainInvokeEvent, net } from "electron";

export interface SyncResponse { status: number; text: string; error?: string; }

// Requests run here, in the main process: Discord's CSP only allows a few hosts from the page, and a
// self-hosted sync server is never one of them.
export async function request(_: IpcMainInvokeEvent, url: string, method: string, headers: Record<string, string>, body?: string): Promise<SyncResponse> {
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return { status: 0, text: "", error: "Invalid URL" };
    if (!["GET", "PUT", "PATCH", "POST"].includes(method)) return { status: 0, text: "", error: "Invalid method" };
    try {
        const response = await net.fetch(url, { method, headers, body });
        return { status: response.status, text: await response.text() };
    } catch (e) {
        return { status: 0, text: "", error: e instanceof Error ? e.message : String(e) };
    }
}
