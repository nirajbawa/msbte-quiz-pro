import { NextRequest } from "next/server";
import dbConnect from "@/lib/dbConnect";
import { verifyResetToken } from "@/lib/resetToken";
import UserModel from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  await dbConnect();
  try {
    const { token, password } = await req.json();
    if (!token || typeof token !== "string") {
      return Response.json(
        {
          success: false,
          message: "Reset token is missing. Please verify your OTP again.",
        },
        { status: 401 }
      );
    }
    if (!password || typeof password !== "string") {
      return Response.json(
        {
          success: false,
          message: "Password is required.",
        },
        { status: 400 }
      );
    }

    const s = process.env.RESET_TOKEN_SECRET || "";
    if (!s) {
      console.error("RESET_TOKEN_SECRET is not configured");
      return Response.json(
        {
          success: false,
          message: "Server configuration error.",
        },
        { status: 500 }
      );
    }

    let decodedToken;
    try {
      decodedToken = verifyResetToken(token, s);
    } catch (tokenError) {
      console.error("Reset token verification failed:", tokenError);
      return Response.json(
        {
          success: false,
          message: "Invalid reset token. Please verify your OTP again.",
        },
        { status: 401 }
      );
    }

    if (new Date(decodedToken.expiry) > new Date()) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await UserModel.updateOne(
        { email: decodedToken.email },
        { password: hashedPassword }
      );

      return Response.json(
        {
          success: true,
          message: "Password reset successfully.",
        },
        { status: 200 }
      );
    } else {
      return Response.json(
        {
          success: false,
          message: "Try Again to forgot password your token will be expired.",
        },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error("Error in reset password:", error);
    return Response.json(
      {
        success: false,
        message: "Error in reset password.",
      },
      { status: 500 }
    );
  }
}
