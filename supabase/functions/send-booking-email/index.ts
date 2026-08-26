import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface BookingEmailPayload {
  bookingId?: string;
  passengerName?: string;
  customerEmail?: string;
  journeyDate?: string;
  fromLocation?: string;
  toLocation?: string;
  departureTime?: string;
  arrivalTime?: string;
  seatNumbers?: string[] | string;
  passengerCount?: number | string;
  totalAmount?: number | string;
  bookingStatus?: string;
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      console.error('[send-booking-email] RESEND_API_KEY is not configured in Supabase secrets.');
      return new Response(
        JSON.stringify({ error: 'RESEND_API_KEY secret is not set.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const payload: BookingEmailPayload = await req.json().catch(() => ({}));
    const {
      bookingId = 'ONM-2026',
      passengerName = 'Valued Traveler',
      customerEmail,
      journeyDate = '2026-08-26',
      fromLocation = 'Bengaluru',
      toLocation = 'Kochi',
      departureTime = '21:00',
      arrivalTime = '06:30',
      seatNumbers = [],
      passengerCount = 1,
      totalAmount = 0,
      bookingStatus = 'Confirmed'
    } = payload;

    if (!customerEmail) {
      return new Response(
        JSON.stringify({ error: 'customerEmail is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const formattedSeats = Array.isArray(seatNumbers)
      ? seatNumbers.join(', ')
      : String(seatNumbers || 'N/A');

    const formattedAmount = typeof totalAmount === 'number'
      ? `₹${totalAmount.toLocaleString('en-IN')}`
      : `₹${totalAmount}`;

    // Branded HTML email matching THIRUVONAM festive Kerala theme
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmation - THIRUVONAM</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F8F6F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1E293B;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #F8F6F0; padding: 32px 12px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 18px; overflow: hidden; border: 1.5px solid #E5E0D0; box-shadow: 0 10px 30px rgba(0,0,0,0.06);">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #164A32 0%, #246B45 50%, #064E3B 100%); padding: 36px 28px; text-align: center; color: #FFFDF5; border-bottom: 3px solid #D4AF37;">
              <div style="display: inline-block; background: rgba(212, 175, 55, 0.2); border: 1px solid rgba(212, 175, 55, 0.6); color: #FDE047; padding: 4px 14px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 12px;">
                ONAM HOMECOMING 2026
              </div>
              <h1 style="margin: 0 0 6px; font-size: 26px; font-weight: 900; letter-spacing: 0.5px; color: #FFFDF5;">THIRUVONAM</h1>
              <p style="margin: 0; font-size: 12px; color: #FDE047; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px;">Every Journey Leads Back Home</p>
            </td>
          </tr>

          <!-- Main Content Body -->
          <tr>
            <td style="padding: 32px 28px;">
              <!-- Status Badge -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <div style="display: inline-block; background: #ECFDF5; border: 1.5px solid #059669; color: #065F46; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; letter-spacing: 0.5px;">
                      &#10003; BOOKING ${bookingStatus.toUpperCase()}
                    </div>
                  </td>
                </tr>
              </table>

              <h2 style="margin: 0 0 10px; font-size: 20px; color: #164A32; font-weight: 800;">
                Namaskaram, ${passengerName}!
              </h2>
              <p style="margin: 0 0 24px; font-size: 14.5px; line-height: 1.6; color: #475569;">
                Your festival voyage ticket has been confirmed. Below are your travel details and digital reservation record.
              </p>

              <!-- Journey Summary Box -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background: #F8FAF7; border: 1.5px solid #E2E8F0; border-radius: 14px; margin-bottom: 24px; overflow: hidden;">
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #E2E8F0; background: #FAF5E8;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size: 12px; color: #64748B; font-weight: 700; text-transform: uppercase;">Booking Reference</td>
                        <td align="right" style="font-size: 16px; color: #164A32; font-weight: 900; letter-spacing: 0.5px;">${bookingId}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 20px;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="45%" valign="top">
                          <div style="font-size: 11px; color: #94A3B8; font-weight: 700; text-transform: uppercase;">Origin</div>
                          <div style="font-size: 16px; color: #1E293B; font-weight: 800; margin-top: 2px;">${fromLocation}</div>
                          <div style="font-size: 13px; color: #164A32; font-weight: 700; margin-top: 4px;">${departureTime}</div>
                        </td>
                        <td width="10%" align="center" valign="middle" style="color: #D4AF37; font-size: 18px; font-weight: 900;">
                          &rarr;
                        </td>
                        <td width="45%" align="right" valign="top">
                          <div style="font-size: 11px; color: #94A3B8; font-weight: 700; text-transform: uppercase;">Destination</div>
                          <div style="font-size: 16px; color: #1E293B; font-weight: 800; margin-top: 2px;">${toLocation}</div>
                          <div style="font-size: 13px; color: #164A32; font-weight: 700; margin-top: 4px;">${arrivalTime}</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Booking Details Grid -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 24px; font-size: 13.5px; border-collapse: collapse;">
                <tr style="border-bottom: 1px solid #F1F5F9;">
                  <td style="padding: 10px 0; color: #64748B; font-weight: 600;">Travel Date</td>
                  <td align="right" style="padding: 10px 0; color: #1E293B; font-weight: 700;">${journeyDate}</td>
                </tr>
                <tr style="border-bottom: 1px solid #F1F5F9;">
                  <td style="padding: 10px 0; color: #64748B; font-weight: 600;">Confirmed Seats</td>
                  <td align="right" style="padding: 10px 0; color: #164A32; font-weight: 800;">${formattedSeats}</td>
                </tr>
                <tr style="border-bottom: 1px solid #F1F5F9;">
                  <td style="padding: 10px 0; color: #64748B; font-weight: 600;">Passengers</td>
                  <td align="right" style="padding: 10px 0; color: #1E293B; font-weight: 700;">${passengerCount} Traveler(s)</td>
                </tr>
                <tr style="border-bottom: 1px solid #F1F5F9;">
                  <td style="padding: 10px 0; color: #64748B; font-weight: 600;">Total Amount Paid</td>
                  <td align="right" style="padding: 10px 0; color: #164A32; font-weight: 900; font-size: 15px;">${formattedAmount}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #64748B; font-weight: 600;">Payment Status</td>
                  <td align="right" style="padding: 10px 0; color: #059669; font-weight: 800;">PAID & VERIFIED</td>
                </tr>
              </table>

              <!-- Notice Box -->
              <div style="background: #FFFDF5; border: 1px dashed #D4AF37; border-radius: 12px; padding: 14px 18px; margin-bottom: 24px; font-size: 12.5px; color: #78350F; line-height: 1.5;">
                &#128161; <b>Boarding Notice:</b> Please report at your chosen pickup point at least 15 minutes before the departure time. Keep this digital confirmation or your mobile ticket handy.
              </div>

              <p style="margin: 0; font-size: 13.5px; color: #64748B; line-height: 1.6; text-align: center;">
                Wishing you a joyous, safe, and blessed Onam with your loved ones!
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8FAF7; padding: 22px 28px; text-align: center; border-top: 1px solid #E2E8F0; font-size: 11.5px; color: #94A3B8; line-height: 1.6;">
              THIRUVONAM · Kerala State Transport Logistics & Fleet Network<br>
              &copy; 2026 Onam Homecoming Express Services. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    // Send email using Resend HTTP API
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`
      },
      body: JSON.stringify({
        from: 'THIRUVONAM <onboarding@resend.dev>',
        to: [customerEmail],
        subject: `Booking Confirmed [${bookingId}] - ${fromLocation} to ${toLocation} | THIRUVONAM`,
        html: htmlContent
      })
    });

    const resendData = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error('[send-booking-email] Resend API error:', resendData);
      return new Response(
        JSON.stringify({ success: false, error: resendData }),
        { status: resendResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, data: resendData }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[send-booking-email] Exception:', message);
    return new Response(
      JSON.stringify({ success: false, error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
