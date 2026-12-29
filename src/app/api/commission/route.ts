import { NextResponse } from "next/server";
import { z } from "zod";

// Rate Limit Configuration: 3 submissions per IP address per 10 minutes
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 3;
const ipRequestMap = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    return xff.split(",")[0].trim();
  }
  const xRealIp = request.headers.get("x-real-ip");
  if (xRealIp) {
    return xRealIp.trim();
  }
  return "127.0.0.1";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (ipRequestMap.get(ip) || []).filter((t) => t > windowStart);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipRequestMap.set(ip, timestamps);
    return false; // Limit exceeded
  }

  timestamps.push(now);
  ipRequestMap.set(ip, timestamps);

  // Periodic LRU cleanup to prevent memory bloat in warm lambdas
  if (ipRequestMap.size > 1000) {
    for (const [key, times] of ipRequestMap.entries()) {
      if (times.every((t) => t <= windowStart)) {
        ipRequestMap.delete(key);
      }
    }
  }

  return true; // Allowed
}

const UNCONFIRMED_ERROR =
  "We couldn't confirm that your inquiry was received. Please email chompifycomms@gmail.com instead.";

// Google Sheets runs text starting with these characters as a formula.
// A leading apostrophe makes Sheets store the value as plain text.
function toPlainCellText(value: string): string {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

const commissionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name is required (at least 2 characters)")
      .max(100, "Name must be 100 characters or less"),
    email: z
      .string()
      .trim()
      .email("Valid email address is required")
      .max(150, "Email must be 150 characters or less"),
    preferredContactMethod: z
      .string()
      .trim()
      .min(1, "Preferred contact method is required")
      .max(30, "Preferred contact method is invalid"),
    customPlatform: z.string().trim().max(50, "Platform name is too long").optional().default(""),
    contactHandle: z.string().trim().max(100, "Handle is too long").optional().default(""),
    idea: z
      .string()
      .trim()
      .min(10, "Please tell me a little bit about your idea (at least 10 characters)")
      .max(3000, "Idea description is too long (max 3000 characters)"),
    deadline: z.string().trim().max(100, "Timeline description is too long").optional().default(""),
    referenceArtwork: z.string().trim().max(200, "Reference links are too long").optional().default(""),
    website: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    const method = data.preferredContactMethod;

    if (method === "Other") {
      if (!data.customPlatform || data.customPlatform.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Platform name is required when 'Other' is selected",
          path: ["customPlatform"],
        });
      }
      if (!data.contactHandle || data.contactHandle.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Handle / username is required when 'Other' is selected",
          path: ["contactHandle"],
        });
      }
    } else if (method === "Threads" || method === "Instagram") {
      if (!data.contactHandle || data.contactHandle.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Handle is required for ${method}`,
          path: ["contactHandle"],
        });
      }
    }
  });

export async function POST(request: Request) {
  try {
    // 1. Request Body Size Protection (Limit to max 15KB)
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 15360) {
      console.warn("[Commission API Security] Oversized request payload blocked.");
      return NextResponse.json(
        { success: false, error: "Request body exceeds maximum size limit." },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request payload." },
        { status: 400 }
      );
    }

    // 2. Server-Side Zod Validation
    const validationResult = commissionSchema.safeParse(body);
    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0]?.message || "Validation failed.";
      return NextResponse.json(
        { success: false, error: firstError },
        { status: 400 }
      );
    }

    const validatedData = validationResult.data;

    // 3. Honeypot Anti-Bot Inspection
    if (validatedData.website && validatedData.website.trim().length > 0) {
      console.warn("[Commission API Security] Bot submission rejected via honeypot.");
      return NextResponse.json(
        { success: false, error: "Invalid submission request." },
        { status: 400 }
      );
    }

    // 4. Rate Limiting Check (3 submissions per IP / 10 min)
    // Runs after validation so that typos don't use up a client's attempts
    const clientIp = getClientIp(request);
    if (!checkRateLimit(clientIp)) {
      console.warn("[Commission API Security] Rate limit exceeded for request.");
      return NextResponse.json(
        { success: false, error: "Too many submission attempts. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    // 5. Server Secret Handling
    const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
    const appsScriptToken = process.env.GOOGLE_APPS_SCRIPT_TOKEN;

    if (!appsScriptUrl || !appsScriptToken) {
      console.error("[Commission API Error] Missing server environment variables.");
      return NextResponse.json(
        { success: false, error: "Server configuration issue. Please contact support or try again later." },
        { status: 500 }
      );
    }

    // Forward ONLY validated data (excluding honeypot) and server token
    const payload = {
      token: appsScriptToken,
      name: toPlainCellText(validatedData.name),
      email: toPlainCellText(validatedData.email),
      preferredContactMethod: toPlainCellText(validatedData.preferredContactMethod),
      customPlatform: toPlainCellText(validatedData.customPlatform),
      contactHandle: toPlainCellText(validatedData.contactHandle),
      idea: toPlainCellText(validatedData.idea),
      deadline: toPlainCellText(validatedData.deadline),
      referenceArtwork: toPlainCellText(validatedData.referenceArtwork),
    };

    let appsScriptResponse: Response;
    try {
      appsScriptResponse = await fetch(appsScriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        redirect: "follow",
        cache: "no-store",
      });
    } catch (fetchError) {
      console.error("[Commission API Error] Network request to Google Apps Script failed:", fetchError);
      return NextResponse.json(
        { success: false, error: UNCONFIRMED_ERROR },
        { status: 500 }
      );
    }

    // Safe diagnostic parameters for logging (no user PII or tokens logged)
    let finalHost = "unknown";
    try {
      if (appsScriptResponse.url) {
        finalHost = new URL(appsScriptResponse.url).host;
      }
    } catch {
      finalHost = "unknown";
    }

    console.log("[Commission API Diagnostic]", {
      status: appsScriptResponse.status,
      statusText: appsScriptResponse.statusText,
      ok: appsScriptResponse.ok,
      redirected: appsScriptResponse.redirected,
      finalHost,
      contentType: appsScriptResponse.headers.get("content-type"),
    });

    let responseText = "";
    try {
      responseText = await appsScriptResponse.text();
    } catch (textErr) {
      console.warn("[Commission API Warning] Could not read response text:", textErr);
    }

    let responseData: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = JSON.parse(responseText);
      if (parsed && typeof parsed === "object") {
        responseData = parsed as Record<string, unknown>;
      }
    } catch {
      // Not JSON (e.g. a Google sign-in or error page) — treated as unconfirmed below
    }

    // Only an explicit confirmation from the script counts as success. Anything else
    // (error pages, sign-in pages, unknown replies) may mean the inquiry was not saved.
    const isExplicitSuccess =
      appsScriptResponse.ok &&
      responseData !== null &&
      responseData.success !== false &&
      (responseData.success === true ||
        responseData.status === "success" ||
        responseData.result === "success" ||
        responseData.ok === true);

    if (isExplicitSuccess) {
      return NextResponse.json({ success: true });
    }

    console.error("[Commission API Error] Submission was not confirmed by Google Apps Script.", {
      status: appsScriptResponse.status,
      scriptError: responseData?.error ?? responseData?.message ?? null,
    });
    return NextResponse.json({ success: false, error: UNCONFIRMED_ERROR }, { status: 502 });
  } catch (error) {
    console.error("[Commission API Internal Error]:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
