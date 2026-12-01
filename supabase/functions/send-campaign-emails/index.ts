import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface CampaignEmailRequest {
  campaignId: string;
  batchSize?: number;
}

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function sendEmail(to: string, subject: string, html: string, text?: string) {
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
      text,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Resend API error: ${JSON.stringify(error)}`);
  }

  return response.json();
}

function getEmailTemplate(title: string, content: string, cta?: { text: string; url: string }) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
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
            <h1 style="margin: 0 0 24px; font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 600; color: #fafafa; line-height: 1.3;">${title}</h1>
            <div style="color: #a0a0aa; font-size: 16px; line-height: 1.7;">${content}</div>
            ${cta ? `
              <div style="text-align: center; margin-top: 32px;">
                <a href="${cta.url}" style="display: inline-block; background: #8b5cf6; color: #ffffff; font-family: 'Space Grotesk', sans-serif; font-size: 14px; font-weight: 500; padding: 14px 28px; border-radius: 12px; text-decoration: none; transition: background 0.2s;">
                  ${cta.text}
                </a>
              </div>
            ` : ''}
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding-top: 24px; color: #6e6e7e; font-size: 12px; line-height: 1.5;">
            <p style="margin: 0 0 8px;">© ${new Date().getFullYear()} TMT OFFICIAL. All rights reserved.</p>
            <p style="margin: 0;">
              <a href="${Deno.env.get('SITE_URL')}/unsubscribe" style="color: #6e6e7e; text-decoration: underline;">Unsubscribe</a> ·
              <a href="${Deno.env.get('SITE_URL')}/privacy" style="color: #6e6e7e; text-decoration: underline;">Privacy Policy</a>
            </p>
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
    const { campaignId, batchSize = 50 } = await req.json() as CampaignEmailRequest;

    const { data: campaign, error: campaignError } = await supabase
      .from('notification_campaigns')
      .select('*')
      .eq('id', campaignId)
      .single();

    if (campaignError || !campaign) {
      throw new Error('Campaign not found');
    }

    if (campaign.status !== 'scheduled' && campaign.status !== 'sending') {
      throw new Error('Campaign not in sendable state');
    }

    await supabase
      .from('notification_campaigns')
      .update({ status: 'sending' })
      .eq('id', campaignId);

    const { data: subscribers, error: subError } = await supabase
      .from('subscribers')
      .select('id, email, preferences')
      .eq('status', 'confirmed')
      .limit(batchSize)
      .gt('id', '00000000-0000-0000-0000-000000000000');

    if (subError) throw subError;

    let sentCount = 0;
    let failedCount = 0;

    for (const subscriber of subscribers || []) {
      const prefs = subscriber.preferences as Record<string, boolean>;
      const shouldSend = prefs.new_videos || prefs.announcements;

      if (!shouldSend) continue;

      try {
        await sendEmail(
          subscriber.email,
          campaign.subject,
          campaign.content
        );
        sentCount++;
      } catch (error) {
        console.error(`Failed to send to ${subscriber.email}:`, error);
        failedCount++;
      }
    }

    const { data: updatedCampaign } = await supabase
      .from('notification_campaigns')
      .select('sent_count, failed_count')
      .eq('id', campaignId)
      .single();

    const newSentCount = (updatedCampaign?.sent_count || 0) + sentCount;
    const newFailedCount = (updatedCampaign?.failed_count || 0) + failedCount;

    await supabase
      .from('notification_campaigns')
      .update({
        sent_count: newSentCount,
        failed_count: newFailedCount,
        status: newSentCount + newFailedCount >= campaign.recipient_count ? 'sent' : 'sending',
        sent_at: newSentCount + newFailedCount >= campaign.recipient_count ? new Date().toISOString() : null,
      })
      .eq('id', campaignId);

    return new Response(
      JSON.stringify({ sent: sentCount, failed: failedCount }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Email function error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});