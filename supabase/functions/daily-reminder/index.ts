import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const resendKey = Deno.env.get('RESEND_API_KEY')!;
const fromEmail = Deno.env.get('FROM_EMAIL') || 'Come Front <onboarding@resend.dev>';
const appUrl = Deno.env.get('APP_URL') || 'http://localhost:5173';

Deno.serve(async () => {
  const admin = createClient(supabaseUrl, serviceKey);
  const today = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { data: members, error } = await admin
    .from('workspace_members')
    .select('person_id, display_name, reminder_hour, reminders_enabled, email:auth.users!inner(email), workspace:workspaces!inner(data, name)')
    .eq('reminders_enabled', true);

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  const utcHour = new Date().getUTCHours();
  const istHour = (utcHour + 5.5) % 24;
  let sent = 0;

  for (const m of members ?? []) {
    if (Math.floor(istHour) !== m.reminder_hour) continue;
    const day = m.workspace?.data?.days?.[today]?.[m.person_id];
    const filled = day && (['workouts', 'steps', 'learning', 'applications'].some((k) => Number(day[k]) > 0) || !!day.notes);
    if (filled) continue;

    const to = m.email?.email;
    if (!to) continue;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject: 'Come Front — log today’s progress',
        html: `<p>Hi ${m.display_name || 'there'},</p><p>Today is ${today}. Take a minute to log your gym, steps, learning and notes in Come Front.</p><p><a href="${appUrl}">Open Come Front</a></p>`,
      }),
    });
    if (res.ok) sent++;
  }

  return new Response(JSON.stringify({ date: today, sent }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
