import type { Actions } from "./$types";
import { json, fail } from "@sveltejs/kit";

const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1496016482499432488/dc6SoysXe0ZdTg_5usENGOup-PpKZ65zhz148-Md02XscFDpakx3u-Cns09LBKyo1CUD";

export const actions: Actions = {
    requestVersion: async ({ request, fetch }) => {
        const formData = await request.formData();
        const version = String(formData.get("version") ?? "").trim();

        if (!version) {
            return fail(400, { success: false, message: "Enter a version before sending." });
        }

        try {
            const webhookResponse = await fetch(DISCORD_WEBHOOK_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    content: `someone requested version: ${version}`
                })
            });

            if (!webhookResponse.ok) {
                return fail(502, { success: false, message: "Discord webhook rejected the request." });
            }

            return json({ success: true, message: "Version request sent to Discord." });
        } catch (error) {
            console.error("Version request webhook failed", error);
            return fail(500, { success: false, message: "Could not send request right now." });
        }
    }
};
