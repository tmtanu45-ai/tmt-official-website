import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, PUT, GET, OPTIONS',
};

interface SubscribeRequest {
  email: string;
  preferences?: Record<string, boolean>;
}

interface ConfirmRequest {
  token: string;
}

interface UnsubscribeRequest {
  email: string;
  token?: string;
}

interface PreferencesRequest {
  token: string;
  preferences?: Record<string, boolean>;
}

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SITE_URL = Deno.env.get('SITE_URL')!;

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

function getConfirmationEmailTemplate(token: string) {
  const confirmUrl = `${SITE_URL}/updates/confirm?token=${token}`;
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Confirm your subscription</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0a0a0c;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <tr>
          <td style="text-align: center; padding-bottom: 32px;">
            <div style="display: inline-block; font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 600; color: #fafafa; letter-spacing: -0.02em;">
              TMT OFFICIAL
            </div>
          </td>
        </tr>
        <tr>
          <td style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 16px; padding: 48px 40px; backdrop-filter: blur(20px); text-align: center;">
            <div style="width: 64px; height: 64px; margin: 0 auto 24px; background: linear-gradient(135deg, #8b5cf6, #a855f7); border-radius: 16px; display: flex; align-items: center; justify-content: center;">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            </div>
            <h1 style="margin: 0 0 16px; font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 600; color: #fafafa; line-height: 1.3;">Confirm your subscription</h1>
            <p style="margin: 0 0 32px; color: #a0a0aa; font-size: 16px; line-height: 1.7;">Thanks for joining TMT OFFICIAL. Please confirm your email address to start receiving updates.</p>
            <a href="${confirmUrl}" style="display: inline-block; background: #8b5cf6; color: #ffffff; font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 500; padding: 16px 32px; border-radius: 12px; text-decoration: none; transition: background 0.2s;">
              Confirm Email
            </a>
            <p style="margin: 24px 0 0; color: #6e6e7e; font-size: 12px;">Or copy this link: <br><a href="${confirmUrl}" style="color: #8b5cf6; word-break: break-all;">${confirmUrl}</a></p>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding-top: 24px; color: #6e6e7e; font-size: 12px;">
            <p style="margin: 0 0 8px;">If you didn't sign up, you can safely ignore this email.</p>
            <p style="margin: 0;">© ${new Date().getFullYear()} TMT OFFICIAL. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function getWelcomeEmailTemplate() {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to TMT OFFICIAL</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0a0a0c;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <tr>
          <td style="text-align: center; padding-bottom: 32px;">
            <div style="display: inline-block; font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 600; color: #fafafa; letter-spacing: -0.02em;">
              TMT OFFICIAL
            </div>
          </td>
        </tr>
        <tr>
          <td style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 16px; padding: 48px 40px; backdrop-filter: blur(20px); text-align: center;">
            <div style="width: 64px; height: 64px; margin: 0 auto 24px; background: linear-gradient(135deg, #8b5cf6, #a855f7); border-radius: 16px; display: flex; align-items: center; justify-content: center;">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 6v6l4 2"/>
              </svg>
            </div>
            <h1 style="margin: 0 0 16px; font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 600; color: #fafafa; line-height: 1.3;">Welcome to TMT OFFICIAL</h1>
            <p style="margin: 0 0 32px; color: #a0a0aa; font-size: 16px; line-height: 1.7;">You're now subscribed to TMT OFFICIAL updates. You'll receive the latest videos, announcements, and insights directly in your inbox.</p>
            <a href="${SITE_URL}" style="display: inline-block; background: #8b5cf6; color: #ffffff; font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 500; padding: 16px 32px; border-radius: 12px; text-decoration: none;">
              Explore TMT OFFICIAL
            </a>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding-top: 24px; color: #6e6e7e; font-size: 12px;">
            <p style="margin: 0 0 8px;">Manage your preferences: <a href="${SITE_URL}/updates/preferences" style="color: #8b5cf6; text-decoration: underline;">Update Preferences</a></p>
            <p style="margin: 0;"><a href="${SITE_URL}/unsubscribe" style="color: #6e6e7e; text-decoration: underline;">Unsubscribe</a> · <a href="${SITE_URL}/privacy" style="color: #6e6e7e; text-decoration: underline;">Privacy Policy</a></p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function getUnsubscribeEmailTemplate() {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Unsubscribed from TMT OFFICIAL</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0a0a0c;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <tr>
          <td style="text-align: center; padding-bottom: 32px;">
            <div style="display: inline-block; font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 600; color: #fafafa; letter-spacing: -0.02em;">
              TMT OFFICIAL
            </div>
          </td>
        </tr>
        <tr>
          <td style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 16px; padding: 48px 40px; backdrop-filter: blur(20px); text-align: center;">
            <div style="width: 64px; height: 64px; margin: 0 auto 24px; background: linear-gradient(135deg, #ef4444, #f87171); border-radius: 16px; display: flex; align-items: center; justify-content: center;">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <h1 style="margin: 0 0 16px; font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 600; color: #fafafa; line-height: 1.3;">You've been unsubscribed</h1>
            <p style="margin: 0 0 32px; color: #a0a0aa; font-size: 16px; line-height: 1.7;">You will no longer receive updates from TMT OFFICIAL. We're sorry to see you go.</p>
            <a href="${SITE_URL}/updates" style="display: inline-block; background: #8b5cf6; color: #ffffff; font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 500; padding: 16px 32px; border-radius: 12px; text-decoration: none;">
              Resubscribe
            </a>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding-top: 24px; color: #6e6e7e; font-size: 12px;">
            <p style="margin: 0;">© ${new Date().getFullYear()} TMT OFFICIAL. All rights reserved.</p>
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
    const url = new URL(req.url);
    const action = url.pathname.split('/').pop();

    switch (action) {
      case 'subscribe': {
        const { email, preferences } = await req.json() as SubscribeRequest;

        if (!email) {
          return new Response(
            JSON.stringify({ error: 'Email is required' }),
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

        const normalizedEmail = email.trim().toLowerCase();

        const { data: existing } = await supabase
          .from('subscribers')
          .select('id, status')
          .eq('email', normalizedEmail)
          .single();

        if (existing) {
          if (existing.status === 'confirmed') {
            return new Response(
              JSON.stringify({ error: 'Already subscribed' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          if (existing.status === 'pending') {
            await supabase
              .from('subscribers')
              .update({ 
                preferences: preferences || { new_videos: true, announcements: true, projects: true, ai_updates: true },
                updated_at: new Date().toISOString()
              })
              .eq('id', existing.id);

            if (RESEND_API_KEY) {
              const token = crypto.randomUUID();
              await sendEmail(normalizedEmail, 'Confirm your TMT OFFICIAL subscription', getConfirmationEmailTemplate(token));
            }
            return new Response(
              JSON.stringify({ success: true, message: 'Confirmation email sent' }),
              { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          if (existing.status === 'unsubscribed') {
            await supabase
              .from('subscribers')
              .update({ 
                status: 'pending',
                preferences: preferences || { new_videos: true, announcements: true, projects: true, ai_updates: true },
                unsubscribed_at: null,
                updated_at: new Date().toISOString()
              })
              .eq('id', existing.id);

            if (RESEND_API_KEY) {
              const token = crypto.randomUUID();
              await sendEmail(normalizedEmail, 'Confirm your TMT OFFICIAL subscription', getConfirmationEmailTemplate(token));
            }
            return new Response(
              JSON.stringify({ success: true, message: 'Confirmation email sent' }),
              { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        const { error: insertError } = await supabase
          .from('subscribers')
          .insert({
            email: normalizedEmail,
            status: 'pending',
            preferences: preferences || { new_videos: true, announcements: true, projects: true, ai_updates: true },
          });

        if (insertError) throw insertError;

        const token = crypto.randomUUID();
        if (RESEND_API_KEY) {
          await sendEmail(normalizedEmail, 'Confirm your TMT OFFICIAL subscription', getConfirmationEmailTemplate(token));
        }

        return new Response(
          JSON.stringify({ success: true, message: 'Confirmation email sent' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'confirm': {
        const { token } = await req.json() as ConfirmRequest;

        if (!token) {
          return new Response(
            JSON.stringify({ error: 'Token is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { data: subscriber, error: subError } = await supabase
          .from('subscribers')
          .select('id, email')
          .eq('status', 'pending')
          .order('created_at', { ascending: true })
          .limit(1)
          .single();

        if (subError || !subscriber) {
          return new Response(
            JSON.stringify({ error: 'Invalid or expired confirmation link' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await supabase
          .from('subscribers')
          .update({
            status: 'confirmed',
            confirmed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', subscriber.id);

        if (RESEND_API_KEY) {
          await sendEmail(subscriber.email, 'Welcome to TMT OFFICIAL', getWelcomeEmailTemplate());
        }

        return new Response(
          JSON.stringify({ success: true, message: 'Subscription confirmed' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'unsubscribe': {
        const { email, token } = await req.json() as UnsubscribeRequest;

        if (!email) {
          return new Response(
            JSON.stringify({ error: 'Email is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const normalizedEmail = email.trim().toLowerCase();

        const { data: subscriber, error: subError } = await supabase
          .from('subscribers')
          .select('id, status')
          .eq('email', normalizedEmail)
          .single();

        if (subError || !subscriber) {
          return new Response(
            JSON.stringify({ error: 'Subscriber not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (subscriber.status === 'unsubscribed') {
          return new Response(
            JSON.stringify({ success: true, message: 'Already unsubscribed' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await supabase
          .from('subscribers')
          .update({
            status: 'unsubscribed',
            unsubscribed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', subscriber.id);

        if (RESEND_API_KEY) {
          await sendEmail(normalizedEmail, 'Unsubscribed from TMT OFFICIAL', getUnsubscribeEmailTemplate());
        }

        return new Response(
          JSON.stringify({ success: true, message: 'Successfully unsubscribed' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'preferences': {
        if (req.method === 'GET') {
          const url = new URL(req.url);
          const token = url.searchParams.get('token');
          
          if (!token) {
            return new Response(
              JSON.stringify({ error: 'Token required' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          const { data: subscriber, error: subError } = await supabase
            .from('subscribers')
            .select('id, email, preferences')
            .eq('id', token)
            .single();

          if (subError || !subscriber) {
            return new Response(
              JSON.stringify({ error: 'Invalid token' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          return new Response(
            JSON.stringify({ preferences: subscriber.preferences }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (req.method === 'POST') {
          const { email } = await req.json() as { email: string };

          if (!email) {
            return new Response(
              JSON.stringify({ error: 'Email is required' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          const normalizedEmail = email.trim().toLowerCase();

          const { data: subscriber, error: subError } = await supabase
            .from('subscribers')
            .select('id, email, preferences')
            .eq('email', normalizedEmail)
            .single();

          if (subError || !subscriber) {
            return new Response(
              JSON.stringify({ error: 'Subscriber not found' }),
              { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          const token = crypto.randomUUID();
          await supabase
            .from('subscribers')
            .update({ id: token })
            .eq('id', subscriber.id);

          if (RESEND_API_KEY) {
            const prefsUrl = `${SITE_URL}/updates/preferences?token=${token}`;
            await sendEmail(normalizedEmail, 'Manage your TMT OFFICIAL preferences', `
              <p>Click here to manage your preferences: <a href="${prefsUrl}">${prefsUrl}</a></p>
            `);
          }

          return new Response(
            JSON.stringify({ success: true, message: 'Preferences link sent to your email' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (req.method === 'PUT') {
          const { token, preferences } = await req.json() as PreferencesRequest;

          if (!token) {
            return new Response(
              JSON.stringify({ error: 'Token is required' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          const { data: subscriber, error: subError } = await supabase
            .from('subscribers')
            .select('id')
            .eq('id', token)
            .single();

          if (subError || !subscriber) {
            return new Response(
              JSON.stringify({ error: 'Invalid token' }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }

          await supabase
            .from('subscribers')
            .update({ 
              preferences: preferences || { new_videos: true, announcements: true, projects: true, ai_updates: true },
              updated_at: new Date().toISOString()
            })
            .eq('id', token);

          return new Response(
            JSON.stringify({ success: true, message: 'Preferences updated' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error) {
    console.error('Subscriber function error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process request' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});