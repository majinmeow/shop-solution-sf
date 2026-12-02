import "server-only";

import { NextResponse } from "next/server";
import { invoiceOrderBodySchema } from "../../schemas/invoice.schema";
import type { AccountingResult } from "../../types/invoice";
import {
  getInvoice,
  invoiceOrder,
  listInvoices,
  resetAccounting,
} from "../services/invoices";
import { checkAccountingStaff, type AccountingPermission } from "../session";

// /api/v1/accounting/... (contract: src/features/accounting/contract/openapi.yaml 2.0.0)
//   success: { "data": ... }
//   error:   { "error": { "code", "message", "fieldErrors"? } }  (the shared envelope)
// Storefront's server code calls invoiceOrder(orderId) directly instead of these routes.

const NO_STORE = { "Cache-Control": "no-store" };

const ACCESS = {
  401: ["UNAUTHENTICATED", "Sign in with the shared shop login."],
  403: [
    "FORBIDDEN",
    "This account lacks the invoice permission (accountant role).",
  ],
  503: ["IDENTITY_UNAVAILABLE", "The login cannot be checked right now."],
} as const;

function fail(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
) {
  return NextResponse.json(
    { error: { code, message, ...(fieldErrors && { fieldErrors }) } },
    { status, headers: NO_STORE },
  );
}

function respond<T>(result: AccountingResult<T>, successStatus = 200) {
  if (result.ok)
    return NextResponse.json(
      { data: result.data },
      { status: successStatus, headers: NO_STORE },
    );
  return fail(result.status, result.code, result.message, result.fieldErrors);
}

async function asStaff(
  request: Request,
  permission: AccountingPermission,
  run: () => Promise<Response>,
) {
  const access = await checkAccountingStaff(request.headers, permission);
  if (!access.ok) {
    const [code, message] = ACCESS[access.status];
    return fail(access.status, code, message);
  }
  return run();
}

// GET /api/v1/accounting/invoices?orderId=&customerId=&paymentStatus=
export function listInvoicesHandler(request: Request) {
  return asStaff(request, "invoices:read", async () => {
    const params = new URL(request.url).searchParams;
    const filter = Object.fromEntries(
      ["orderId", "customerId", "paymentStatus"]
        .map((key) => [key, params.get(key)] as const)
        .filter(([, value]) => value !== null && value !== ""),
    );
    return respond(await listInvoices(filter));
  });
}

// POST /api/v1/accounting/invoices   body: { "orderId": "O-123456" }
export function createInvoiceHandler(request: Request) {
  return asStaff(request, "invoices:write", async () => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return fail(422, "VALIDATION_ERROR", "The body is not valid JSON.");
    }
    const parsed = invoiceOrderBodySchema.safeParse(body);
    if (!parsed.success)
      return fail(
        422,
        "VALIDATION_ERROR",
        'Send { "orderId": "<the order ID>" }.',
      );
    const result = await invoiceOrder(parsed.data.orderId);
    if (!result.ok) return respond(result);
    return NextResponse.json(
      { data: result.data.invoice },
      { status: result.data.created ? 201 : 200, headers: NO_STORE },
    );
  });
}

type IdContext = { params: Promise<{ invoiceId: string }> };

// GET /api/v1/accounting/invoices/{invoiceId}   (the invoice number, e.g. INV-123456)
export function getInvoiceHandler(request: Request, context: IdContext) {
  return asStaff(request, "invoices:read", async () => {
    const { invoiceId } = await context.params;
    let id = invoiceId;
    try {
      id = decodeURIComponent(invoiceId);
    } catch {
      // malformed escape: the number check in getInvoice answers 422
    }
    return respond(await getInvoice(id));
  });
}

// POST /api/v1/accounting/reset   test environments only (ENABLE_TEST_RESET=true), like
// Admin & Identity's reset; answers 404 everywhere else.
export async function resetHandler() {
  return respond(await resetAccounting());
}
