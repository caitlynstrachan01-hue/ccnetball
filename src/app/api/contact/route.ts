import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createLimiter, enforceLimit, getClientIp } from "@/lib/rate-limit";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || "CCNetball <noreply@ccnetball.com>";
const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "info.ccnetball@gmail.com";

const limiter = createLimiter("contact", 5, "1 m");

export async function POST(request: Request) {
  const gate = await enforceLimit(limiter, getClientIp(request));
  if (!gate.allowed) return gate.response;

  const body = await request.json();
  const { name, email, phone, program, location, message } = body ?? {};

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  if (RESEND_API_KEY) {
    try {
      const resend = new Resend(RESEND_API_KEY);
      await resend.emails.send({
        from: FROM_EMAIL,
        to: TO_EMAIL,
        replyTo: email,
        subject: `New CCNetball enquiry from ${name}${program ? ` (${program})` : ""}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          phone ? `Phone: ${phone}` : null,
          program ? `Program: ${program}` : null,
          location ? `Preferred location: ${location}` : null,
          ``,
          `Message:`,
          message,
        ]
          .filter(Boolean)
          .join("\n"),
      });
    } catch (error) {
      console.error("Resend send failed:", error);
    }
  } else {
    console.log("Contact submission (no RESEND_API_KEY set):", {
      name,
      email,
      phone,
      program,
      location,
      message,
    });
  }

  return NextResponse.json({ ok: true });
}
