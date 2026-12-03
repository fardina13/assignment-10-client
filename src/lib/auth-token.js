import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export const getUserToken = async () => {
  try {
    const { token } = await auth.api.getToken({
      headers: await headers(),
    });

    return token || null;
  } catch (error) {
    console.error("JWT Token Error:", error);
    return null;
  }
};