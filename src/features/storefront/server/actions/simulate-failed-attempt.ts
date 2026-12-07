import "server-only";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { readShopActor } from "@/features/admin-identity/server";
import { supportWithAttempt } from "../../utils/routes";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export async function simulateFailedAttemptHandler(
  request: Request,
): Promise<NextResponse> {
  const actorResult = await readShopActor(request.headers);
  if (actorResult.kind === "anonymous") {
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Sign in to simulate a failed purchase attempt.",
        },
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }
  if (actorResult.kind === "unavailable") {
    return NextResponse.json(
      {
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "Identity service is temporarily unavailable.",
        },
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const attemptId = `attempt-${randomUUID().slice(0, 8)}`;
  return NextResponse.json(
    {
      data: {
        attemptId,
        supportUrl: supportWithAttempt(attemptId),
      },
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
