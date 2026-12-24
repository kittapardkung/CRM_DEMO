import { NextRequest, NextResponse } from 'next/server';
import { Lead } from '@/lib/data/types';

/**
 * Lead intake for every website form (test drive, quote, lease).
 *
 * 1. Saves the lead to Supabase table `public.web_leads` (project
 *    mkt-content-manager). The table is insert-only for the anon/publishable
 *    role (RLS, no SELECT), so the anon key below is safe to ship —
 *    it can add rows but never read customers' phone numbers back.
 * 2. If `N8N_LEAD_WEBHOOK_URL` is set (Vercel env var), also POSTs the lead
 *    to that n8n webhook for LINE/email alerts. Unset = skipped.
 *
 * The request only fails (and the form shows "call us instead") when the
 * Supabase save fails, so a lead is never shown a success screen while
 * being silently dropped.
 */
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://pppyxcankepbylptycpn.supabase.co';
// Public anon key (role "anon"): it can only INSERT into web_leads — no
// SELECT/UPDATE/DELETE grants — so shipping it is safe.
const SUPABASE_KEY =
  process.env.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwcHl4Y2Fua2VwYnlscHR5Y3BuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAxNTc4NjEsImV4cCI6MjEwNTczMzg2MX0._Uc4Wss1U19-YAKgUCj-GCh2PQRyAO1Tqw1c4VH3XDw';
const N8N_WEBHOOK = process.env.N8N_LEAD_WEBHOOK_URL;

const str = (v: unknown, max = 300): string | undefined =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined;

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<Lead> | null;

  const customerName = str(body?.customerName, 200);
  const phoneNumber = str(body?.phoneNumber, 30);
  if (!body || !customerName || !phoneNumber || phoneNumber.replace(/\D/g, '').length < 6) {
    return NextResponse.json({ ok: false, error: 'ต้องระบุชื่อและเบอร์โทรศัพท์' }, { status: 400 });
  }

  const lead: Lead = {
    leadId: 'LEAD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(),
    createdAt: new Date().toISOString(),
    leadSource: str(body.leadSource, 100) || 'website',
    pageUrl: str(body.pageUrl, 500) || '/',
    note: str(body.note, 2000),
    customerName,
    phoneNumber,
    interestedModel: str(body.interestedModel, 100) || '',
    variant: str(body.variant, 100),
    preferredColor: str(body.preferredColor, 100),
    purchaseType: str(body.purchaseType, 100),
    vehiclePrice: body.vehiclePrice,
    downPayment: body.downPayment,
    loanTerm: body.loanTerm,
    monthlyPayment: body.monthlyPayment,
    selectedAccessories: Array.isArray(body.selectedAccessories) ? body.selectedAccessories.slice(0, 30) : undefined,
    accessoriesTotal: body.accessoriesTotal,
    utmSource: str(body.utmSource, 200),
    utmMedium: str(body.utmMedium, 200),
    utmCampaign: str(body.utmCampaign, 200),
    utmContent: str(body.utmContent, 200),
    utmTerm: str(body.utmTerm, 200),
  };

  // Forms on a preview deployment are only for trying the design: answer like
  // the real one but save nothing, so test entries never reach the sales team.
  if (process.env.VERCEL_ENV === 'preview') {
    return NextResponse.json({ ok: true, leadId: lead.leadId, preview: true });
  }

  const row = {
    lead_id: lead.leadId,
    lead_source: lead.leadSource,
    page_url: lead.pageUrl,
    customer_name: lead.customerName,
    phone_number: lead.phoneNumber,
    interested_model: lead.interestedModel || null,
    variant: lead.variant ?? null,
    preferred_color: lead.preferredColor ?? null,
    purchase_type: lead.purchaseType ?? null,
    note: lead.note ?? null,
    details: {
      vehiclePrice: lead.vehiclePrice,
      downPayment: lead.downPayment,
      loanTerm: lead.loanTerm,
      monthlyPayment: lead.monthlyPayment,
      selectedAccessories: lead.selectedAccessories,
      accessoriesTotal: lead.accessoriesTotal,
    },
    utm_source: lead.utmSource ?? null,
    utm_medium: lead.utmMedium ?? null,
    utm_campaign: lead.utmCampaign ?? null,
    utm_content: lead.utmContent ?? null,
    utm_term: lead.utmTerm ?? null,
  };

  let saved = false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/web_leads`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      cache: 'no-store',
    });
    saved = res.ok;
    if (!res.ok) console.error('[lead] supabase insert failed', res.status, await res.text().catch(() => ''));
  } catch (err) {
    console.error('[lead] supabase insert error', err);
  }

  let forwarded = false;
  if (N8N_WEBHOOK) {
    try {
      const res = await fetch(N8N_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lead, savedToSupabase: saved }),
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      forwarded = res.ok;
      if (!res.ok) console.error('[lead] n8n webhook failed', res.status);
    } catch (err) {
      console.error('[lead] n8n webhook error', err);
    }
  }

  // Last-resort trace in Vercel runtime logs if both destinations failed.
  if (!saved && !forwarded) {
    console.error('[lead:unsaved]', JSON.stringify(lead));
    return NextResponse.json({ ok: false, error: 'ส่งข้อมูลไม่สำเร็จ' }, { status: 502 });
  }

  return NextResponse.json({ ok: true, leadId: lead.leadId });
}
