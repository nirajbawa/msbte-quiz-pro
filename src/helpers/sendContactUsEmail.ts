import { ApiResponse } from "@/types/ApiResponse";
import contactEmail from "@/emails/contactEmail";
import { sendTemplateEmail } from "@/lib/emailService";

export async function sendContactUsEmail(
  email: string,
  fullName: string,
  subject: string,
  message: string
): Promise<ApiResponse> {
  return sendTemplateEmail({
    recipient: process.env.CONTACT_US_EMAIL || "",
    subject: "MSBTE Quiz - Contact Us Email",
    react: contactEmail({ email, fullName, subject, message }),
    successMessage: "contact us email send successfully",
    failureMessage: "Failed to send contact us email",
  });
}
