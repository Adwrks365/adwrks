import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

export async function POST(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false, message: "לא מחוברים" }, { status: 401 });
  if (!assertAdminMutationRequest(request)) {
    return NextResponse.json({ ok: false, message: "בקשה לא מורשית" }, { status: 403 });
  }

  const body = (await request.json()) as {
    currentPassword?: string;
    newPassword?: string;
  };
  const currentPassword = body.currentPassword;
  const newPassword = body.newPassword?.trim();

  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return NextResponse.json(
      { ok: false, message: "הסיסמה החדשה חייבת להכיל לפחות 8 תווים." },
      { status: 400 },
    );
  }

  const email = session.email;
  if (!email) {
    return NextResponse.json({ ok: false, message: "לא ניתן לאמת את החשבון" }, { status: 400 });
  }

  const supabase = await createAdminServerClient();
  const verify = await supabase.auth.signInWithPassword({ email, password: currentPassword });
  if (verify.error) {
    return NextResponse.json({ ok: false, message: "הסיסמה הנוכחית שגויה" }, { status: 401 });
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    return NextResponse.json({ ok: false, message: "לא ניתן לעדכן את הסיסמה. נסו שוב מאוחר יותר." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: "הסיסמה עודכנה בהצלחה" });
}