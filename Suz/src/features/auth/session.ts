import { login } from "../../api/login/login";
import { register } from "../../api/register/register";
import { getProfile } from "../../api/profile/getProfile";
export async function authenticate(
  email: string,
  password: string,
  displayName?: string,
) {
  if (displayName) await register({ email, password, displayName });
  try {
    const { accessToken, refreshToken, expiresIn } = await login({
      email,
      password,
    });
    if (!accessToken) throw new Error("Giriş cavabında token yoxdur.");
    const profile = await getProfile(accessToken);
    if (!profile?.id || !profile.displayName || !profile.email)
      throw new Error("Hesab məlumatı oxunmadı.");
    return { profile, accessToken, refreshToken, expiresIn };
  } catch (error) {
    if (displayName)
      throw new Error(
        "Hesab yaradıldı. Giriş alınmadı, e-poçt və şifrə ilə daxil ol.",
      );
    throw error;
  }
}
export type Session = Awaited<ReturnType<typeof authenticate>>;
