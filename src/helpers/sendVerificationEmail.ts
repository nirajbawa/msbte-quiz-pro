import VerificationEmail from "@/emails/verificationEmail";
import { ApiResponse } from "@/types/ApiResponse";
import resetPasswordVerificationEmail from "@/emails/resetPasswordVerificationEmail";
import { sendTemplateEmail } from "@/lib/emailService";

export async function sendVerificationEmail(
  email: string,
  username: string,
  verifyCode: string
): Promise<ApiResponse> {
  return sendTemplateEmail({
    recipient: email,
    subject: "MSBTE Quiz Pro Verification Code",
    react: VerificationEmail({ username, otp: verifyCode }),
    successMessage: "verification email send successfully",
    failureMessage: "Failed to send verification email",
  });
}

export async function sendResetPasswordVerificationEmail(
  email: string,
  username: string,
  verifyCode: string
): Promise<ApiResponse> {
  return sendTemplateEmail({
    recipient: email,
    subject: "MSBTE Quiz Pro Verification Code",
    react: resetPasswordVerificationEmail({ username, otp: verifyCode }),
    successMessage: "verification email send successfully",
    failureMessage: "Failed to send verification email",
  });
}
