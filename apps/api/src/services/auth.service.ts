import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import type { Response } from "express";
import { prisma } from "../prisma/client.js";
import { env } from "../config/env.js";
import { generateOpaqueToken, sha256 } from "../utils/crypto.js";
import { ApiError } from "../utils/api-error.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from "../utils/jwt.js";

const REFRESH_COOKIE_NAME = "devflow_refresh_token";

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    path: "/api/v1/auth"
  };
}

export function serializeUser(user: {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
}) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    avatarUrl: user.avatarUrl
  };
}

async function createSessionTokens(user: { id: string; email: string }, res: Response, userAgent?: string, ipAddress?: string) {
  const sessionId = randomUUID();
  const refreshToken = signRefreshToken({ sub: user.id, sid: sessionId });
  const accessToken = signAccessToken({ sub: user.id, email: user.email });
  const refreshTokenHash = sha256(refreshToken);

  await prisma.authSession.create({
    data: {
      id: sessionId,
      userId: user.id,
      refreshTokenHash,
      userAgent,
      ipAddress,
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000)
    }
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
  return accessToken;
}

export async function signupUser(input: { fullName: string; email: string; password: string }, res: Response, userAgent?: string, ipAddress?: string) {
  const existingUser = await prisma.user.findUnique({ where: { email: input.email } });

  if (existingUser) {
    throw new ApiError(409, "EMAIL_EXISTS", "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      passwordHash
    }
  });

  const accessToken = await createSessionTokens(user, res, userAgent, ipAddress);
  return { user: serializeUser(user), accessToken };
}

export async function loginUser(input: { email: string; password: string }, res: Response, userAgent?: string, ipAddress?: string) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new ApiError(401, "INVALID_LOGIN", "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "ACCOUNT_DISABLED", "This account is disabled");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() }
  });

  const accessToken = await createSessionTokens(user, res, userAgent, ipAddress);
  return { user: serializeUser(user), accessToken };
}

export async function refreshUserSession(refreshToken: string | undefined, res: Response) {
  if (!refreshToken) {
    throw new ApiError(401, "INVALID_REFRESH_TOKEN", "Refresh token is missing");
  }

  let payload: { sub: string; sid: string };

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid or expired");
  }

  const tokenHash = sha256(refreshToken);
  const session = await prisma.authSession.findFirst({
    where: {
      id: payload.sid,
      userId: payload.sub,
      refreshTokenHash: tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() }
    },
    include: { user: true }
  });

  if (!session || !session.user.isActive) {
    throw new ApiError(401, "INVALID_REFRESH_TOKEN", "Refresh token session is no longer valid");
  }

  const nextRefreshToken = signRefreshToken({ sub: session.userId, sid: session.id });
  const nextHash = sha256(nextRefreshToken);

  await prisma.authSession.update({
    where: { id: session.id },
    data: {
      refreshTokenHash: nextHash,
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000)
    }
  });

  res.cookie(REFRESH_COOKIE_NAME, nextRefreshToken, refreshCookieOptions());
  const accessToken = signAccessToken({ sub: session.user.id, email: session.user.email });

  return {
    accessToken,
    user: serializeUser(session.user)
  };
}

export async function logoutUser(refreshToken: string | undefined, res: Response) {
  if (refreshToken) {
    const tokenHash = sha256(refreshToken);
    await prisma.authSession.updateMany({
      where: { refreshTokenHash: tokenHash, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }

  res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      memberships: {
        include: { workspace: true }
      }
    }
  });

  if (!user) {
    throw new ApiError(404, "USER_NOT_FOUND", "User not found");
  }

  return {
    user: serializeUser(user),
    workspaces: user.memberships.map((membership) => ({
      id: membership.workspace.id,
      name: membership.workspace.name,
      slug: membership.workspace.slug,
      description: membership.workspace.description,
      role: membership.role
    }))
  };
}

export function getRefreshCookieName() {
  return REFRESH_COOKIE_NAME;
}

export function buildDemoInviteToken() {
  return generateOpaqueToken(24);
}
