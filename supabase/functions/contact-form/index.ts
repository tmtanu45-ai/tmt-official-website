import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface ContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const ADMIN_EMAIL = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function sendEmail(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY not configured');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'TMT OFFICIAL <noreply@tmtofficial.com>',
      to: [to],
      subject,
      html,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Resend API error: ${JSON.stringify(error)}`);
  }

  return response.json();
}

function getContactEmailTemplate(data: ContactRequest) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Contact Message</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0a0a0c;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <tr>
          <td style="text-align: center; padding-bottom: 32px;">
            <div style="display: inline-block; font-family: 'Space Grotesk', sans-serif; font-size: 24px; font-weight: 600; color: #fafafa; letter-spacing: -0.02em;">
              TMT OFFICIAL
            </div>
          </td>
        </tr>
        <tr>
          <td style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 16px; padding: 40px; backdrop-filter: blur(20px);">
            <h1 style="margin: 0 0 24px; font-family: 'Space Grotesk', sans-serif; font-size: 24px; font-weight: 600; color: #fafafa; line-height: 1.3;">New Contact Message</h1>
            <div style="color: #a0a0aa; font-size: 14px; line-height: 1.7;">
              <p style="margin: 0 0 16px;"><strong style="color: #fafafa;">From:</strong> ${data.name} <${data.email}></p>
              <p style="margin: 0 0 16px;"><strong style="color: #fafafa;">Subject:</strong> ${data.subject}</p>
              <hr style="border: none; border-top: 1px solid rgba(255, 255, 255, 0.1); margin: 16px 0;">
              <p style="margin: 0; white-space: pre-wrap;">${data.message}</p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding-top: 24px; color: #6e6e7e; font-size: 12px;">
            <p style="margin: 0;">Admin notification from TMT OFFICIAL contact form</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { name, email, subject, message } = await req.json() as ContactRequest;

    if (!name || !email || !subject || !message) {
      return new Response(
        JSON.stringify({ error: 'All fields are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email address' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    
    const { data: recentMessages } = await supabase
      .from('contact_messages')
      .select('id')
      .eq('ip_address', clientIP)
      .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString());

    if (recentMessages && recentMessages.length >= 5) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Please try again later.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: contactMessage, error: insertError } = await supabase
      .from('contact_messages')
      .insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        message: message.trim(),
        ip_address: clientIP,
        user_agent: req.headers.get('user-agent'),
      })
      .select()
      .single();

    if (insertError) throw insertError;

    if (ADMIN_EMAIL && RESEND_API_KEY) {
      try {
        await sendEmail(
          ADMIN_EMAIL,
          `New Contact: ${subject}`,
          getContactEmailTemplate({ name, email, subject, message })
        );
      } catch (emailError) {
        console.error('Failed to send admin notification:', emailError);
      }
    }

    return new Response(
      JSON.stringify({ success: true, id: contactMessage.id }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Contact function error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to submit message' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});