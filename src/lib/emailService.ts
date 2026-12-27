import type { ReactElement } from "react";
import { renderAsync } from "@react-email/components";
import { ApiResponse } from "@/types/ApiResponse";

export interface SendEmailPayload {
  recipient: string;
  subject: string;
  html_content: string;
}

/**
 * Posts an email payload to the configured external email service (`/send-email`).
 */
export async function postEmail({
  recipient,
  subject,
  html_content,
}: SendEmailPayload): Promise<unknown> {
  const baseUrl = process.env.EMAIL_SERVICE_URL?.replace(/\/+$/, "");
  const apiKey = process.env.EMAIL_SERVICE_API_KEY;

  if (!baseUrl) {
    throw new Error("EMAIL_SERVICE_URL is not configured");
  }
  if (!apiKey) {
    throw new Error("EMAIL_SERVICE_API_KEY is not configured");
  }
  if (!recipient) {
    throw new Error("Email recipient is required");
  }

  const response = await fetch(`${baseUrl}/send-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      recipient,
      subject,
      html_content,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `Email service responded with ${response.status} ${response.statusText}${
        errorBody ? `: ${errorBody}` : ""
      }`
    );
  }

  return response.json();
}

/**
 * Renders a React Email component to HTML and sends it via the email service.
 */
export async function sendTemplateEmail(options: {
  recipient: string;
  subject: string;
  react: ReactElement;
  successMessage: string;
  failureMessage: string;
}): Promise<ApiResponse> {
  const { recipient, subject, react, successMessage, failureMessage } = options;
  try {
    const html_content = await renderAsync(react);
    await postEmail({ recipient, subject, html_content });
    return { success: true, message: successMessage };
  } catch (emailError) {
    console.error(failureMessage, emailError);
    return { success: false, message: failureMessage };
  }
}
