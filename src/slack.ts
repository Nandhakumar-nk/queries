const SLACK_API_URL = "https://slack.com/api/chat.postMessage";

export async function sendSlackAlert(
  channel: string,
  text: string,
): Promise<void> {
  const token = process.env.SLACK_BOT_TOKEN;

  if (!token) {
    throw new Error("SLACK_BOT_TOKEN environment variable is not set");
  }

  const response = await fetch(SLACK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ channel, text }),
  });

  const result = (await response.json()) as { ok: boolean; error?: string };

  if (!response.ok || !result.ok) {
    throw new Error(`Slack API error: ${result.error ?? response.statusText}`);
  }
}
