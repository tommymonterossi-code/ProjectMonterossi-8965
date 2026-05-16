import Constants from "expo-constants";

const baseUrl =
  Constants.expoConfig?.extra?.apiUrl ??
  process.env.EXPO_PUBLIC_API_URL ??
  "";

async function authFetch(path: string, body: object) {
  const res = await fetch(`${baseUrl}/api/auth/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": baseUrl || "http://localhost",
    },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).error || (data as any).message || "Errore");
  return data;
}

export async function signIn(email: string, password: string) {
  return authFetch("sign-in/email", { email, password });
}

export async function signUp(name: string, email: string, password: string) {
  return authFetch("sign-up/email", { name, email, password });
}

export async function signOut() {
  await fetch(`${baseUrl}/api/auth/sign-out`, {
    method: "POST",
    credentials: "include",
    headers: { "Origin": baseUrl || "http://localhost" },
  }).catch(() => {});
}

export async function getMe() {
  try {
    const res = await fetch(`${baseUrl}/api/auth/get-session`, {
      credentials: "include",
      headers: { "Origin": baseUrl || "http://localhost" },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.session ? data : null;
  } catch {
    return null;
  }
}
