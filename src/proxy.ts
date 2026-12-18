import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Filtro rápido: sem cookie de sessão, manda para o login.
// A validação de verdade (sessão no banco + perfil) acontece nas telas e nas funções de dados.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const to = request.nextUrl.pathname.startsWith("/admin") ? "/equipe" : "/login";
    return NextResponse.redirect(new URL(to, request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/portal/:path*"] };
