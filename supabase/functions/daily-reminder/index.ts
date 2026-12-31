import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import nodemailer from 'https://esm.sh/nodemailer@6.9.16';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const smtpUser = Deno.env.get('SMTP_USER') || '';
const smtpPass = Deno.env.get('SMTP_PASS') || '';
const appUrl = Deno.env.get('APP_URL') || 'https://come-front.vercel.app';

const admin = createClient(supabaseUrl, serviceKey);
const mailer = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: { user: smtpUser, pass: smtpPass },
});

async function sendEmail(to: string, displayName: string, date: string, isTest: boolean) {
  const subject = isTest ? 'Come Front — test reminder' : 'Come Front — log today’s progress';
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;padding:24px;color:#e8f0ea;background:#0f1513;border-radius:12px">
    <h2 style="color:#d8a78e;margin:0 0 12px">Come Front</h2>
    <p>Hi ${displayName || 'there'},</p>
    ${isTest
      ? `<p>This is a test reminder — your daily emails are set up correctly.</p>`
      : `<p>Today is <b>${date}</b>. Take a minute to log your gym, steps, learning and notes for 2027.</p>`}
    <p><a href="${appUrl}" style="display:inline-block;background:#d8a78e;color:#0f1513;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Open Come Front</a></p>
  </div>`;
  try {
    await mailer.sendMail({ from: `Come Front <${smtpUser}>`, to, subject, html });
    return true;
  } catch (error) {
    console.error('Gmail SMTP failed', error);
    return false;
  }
}

Deno.serve(async (req) => {
  if (!smtpUser || !smtpPass) {
    return new Response(JSON.stringify({ error: 'SMTP_USER and SMTP_PASS must be set' }), { status: 500 });
  }

  let body: { test?: boolean } = {};
  try { body = await req.json(); } catch { body = {}; }
  const date = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

  if (body.test) {
    const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) return new Response(JSON.stringify({ error: 'Not signed in' }), { status: 401 });
    const { data: { user }, error: authErr } = await admin.auth.getUser(token);
    if (authErr || !user) return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401 });
    const { data: mem } = await admin.from('workspace_members').select('display_name, email:auth.users!inner(email)').eq('user_id', user.id).maybeSingle();
    const to = mem?.email?.email || user.email;
    if (!to) return new Response(JSON.stringify({ error: 'No email on account' }), { status: 400 });
    const ok = await sendEmail(to, mem?.display_name || '', date, true);
    return new Response(JSON.stringify({ ok, date, to }), { status: ok ? 200 : 502, headers: { 'Content-Type': 'application/json' } });
  }

  const { data: members, error } = await admin
    .from('workspace_members')
    .select('person_id, display_name, reminder_hour, reminders_enabled, email:auth.users!inner(email), workspace:workspaces!inner(data, name)')
    .eq('reminders_enabled', true);

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  const istHour = Math.floor((new Date().getUTCHours() + 5.5) % 24);
  let sent = 0;
  for (const m of members ?? []) {
    if (istHour !== m.reminder_hour) continue;
    const day = m.workspace?.data?.days?.[date]?.[m.person_id];
    const filled = day && (['workouts', 'steps', 'learning', 'applications'].some((k) => Number(day[k]) > 0) || !!day.notes);
    if (filled) continue;
    const to = m.email?.email;
    if (!to) continue;
    if (await sendEmail(to, m.display_name, date, false)) sent++;
  }

  return new Response(JSON.stringify({ date, istHour, sent }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
