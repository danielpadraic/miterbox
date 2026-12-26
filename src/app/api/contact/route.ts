import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  inquiryConfirmationEmail,
  inquiryNotificationEmail,
} from "@/lib/emails";
import {
  contactPayloadSchema,
  normalizeContactPayload,
} from "@/lib/validations";

const DEFAULT_TO = "miterbox@gmail.com";
const DEFAULT_CC = "danielpadraic@gmail.com";
const DEFAULT_FROM = "MITERBOX <phil@miterboxidaho.com>";

/**
 * POST /api/contact
 *
 * Sends the inquiry to the shop via Resend and a confirmation to the submitter.
 *
 * Required env:
 *   RESEND_API_KEY
 * Optional env:
 *   RESEND_FROM_EMAIL   default MITERBOX <phil@miterboxidaho.com>
 *   CONTACT_TO_EMAIL    default miterbox@gmail.com
 *   CONTACT_CC_EMAIL    default danielpadraic@gmail.com
 */
export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = contactPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid form submission", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = normalizeContactPayload(parsed.data);
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
    const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO;
    const cc = process.env.CONTACT_CC_EMAIL?.trim() || DEFAULT_CC;

    if (!apiKey) {
      console.error("[MITERBOX contact] Missing environment variable: RESEND_API_KEY");
      if (process.env.NODE_ENV === "development") {
        console.log("[MITERBOX contact — would send via Resend]", data);
      }
      return NextResponse.json(
        {
          error:
            "Contact form is not configured. Please try again later or email miterbox@gmail.com.",
        },
        { status: 503 },
      );
    }

    const resend = new Resend(apiKey);
    const notification = inquiryNotificationEmail(data);
    const confirmation = inquiryConfirmationEmail(data);

    const shopResult = await resend.emails.send({
      from,
      to: [to],
      cc: cc && cc !== to ? [cc] : undefined,
      replyTo: data.email,
      subject: notification.subject,
      html: notification.html,
      text: notification.text,
    });

    if (shopResult.error) {
      console.error("[MITERBOX contact] Resend shop email error", shopResult.error);
      return NextResponse.json(
        { error: "Unable to send your message right now. Please try again." },
        { status: 502 },
      );
    }

    const confirmResult = await resend.emails.send({
      from,
      to: [data.email],
      replyTo: to,
      subject: confirmation.subject,
      html: confirmation.html,
      text: confirmation.text,
    });

    if (confirmResult.error) {
      // Inquiry already reached the shop — don't fail the form for the visitor.
      console.error(
        "[MITERBOX contact] Resend confirmation email error",
        confirmResult.error,
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[MITERBOX contact] Unexpected error", error);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 },
    );
  }
}
