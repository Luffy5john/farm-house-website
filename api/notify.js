module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const { name, phone, checkIn, checkOut, guests, requests } = req.body;

  // 1. WhatsApp Notifications via CallMeBot (Optional/Free)
  const callmebotKey1 = process.env.CALLMEBOT_APIKEY_1;
  const callmebotKey2 = process.env.CALLMEBOT_APIKEY_2;
  const phone1 = "918106909167";
  const phone2 = "919000006781";

  const waMessage = `🌿 *New Booking Enquiry — DIVI'S ECO STAY*\n\n` +
                    `👤 *Name:* ${name}\n` +
                    `📞 *Phone:* ${phone}\n` +
                    `📅 *Check-In:* ${checkIn || 'Not specified'}\n` +
                    `📅 *Check-Out:* ${checkOut || 'Not specified'}\n` +
                    `👨‍👩‍👧 *Guests:* ${guests || 'Not specified'}\n` +
                    `📝 *Requests:* ${requests || 'None'}`;

  if (callmebotKey1) {
    const url1 = `https://api.callmebot.com/whatsapp.php?phone=${phone1}&apikey=${callmebotKey1}&text=${encodeURIComponent(waMessage)}`;
    fetch(url1).catch(err => console.error("CallMeBot Phone 1 failed:", err));
  }

  if (callmebotKey2) {
    const url2 = `https://api.callmebot.com/whatsapp.php?phone=${phone2}&apikey=${callmebotKey2}&text=${encodeURIComponent(waMessage)}`;
    fetch(url2).catch(err => console.error("CallMeBot Phone 2 failed:", err));
  }

  // 2. Email Notifications via Resend
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY is not configured in Vercel. Skipping email notification.");
    res.status(200).json({ success: true, message: 'Saved, but email skipped (no API key)' });
    return;
  }

  try {
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: "Divis Eco Stay <bookings@divisecostay.com>",
        to: ["divisecostay@gmail.com"],
        subject: `🌿 New Booking Enquiry - ${name}`,
        html: `
          <h3>New Booking Enquiry received for Divi's Eco Stay</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Check-In:</strong> ${checkIn}</p>
          <p><strong>Check-Out:</strong> ${checkOut}</p>
          <p><strong>Guests:</strong> ${guests}</p>
          <p><strong>Special Requests:</strong> ${requests || 'None'}</p>
        `
      })
    });

    if (emailResponse.ok) {
      res.status(200).json({ success: true, message: 'Notifications sent successfully!' });
    } else {
      const errText = await emailResponse.text();
      console.error('Failed to send email via Resend:', errText);
      res.status(500).json({ error: 'Failed to send email notification' });
    }
  } catch (err) {
    console.error('Error sending email:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
