// Resend integration for sending contact form emails
import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X-Replit-Token not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X-Replit-Token': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return { apiKey: connectionSettings.settings.api_key, fromEmail: connectionSettings.settings.from_email };
}

// WARNING: Never cache this client.
export async function getUncachableResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail
  };
}

export async function sendContactEmail(message: string, userEmail?: string) {
  const { client, fromEmail } = await getUncachableResendClient();
  
  const senderEmail = fromEmail || 'onboarding@resend.dev';
  console.log(`Resend: sending from="${senderEmail}" to="andries.feder@med.uvm.edu"`);
  
  const result = await client.emails.send({
    from: senderEmail,
    to: 'andries.feder@med.uvm.edu',
    subject: 'ABG Analyzer - Bug Report / Contact',
    replyTo: userEmail || undefined,
    html: `
      <h2>Contact Form Submission</h2>
      <p><strong>From:</strong> ${userEmail || 'Anonymous'}</p>
      <p><strong>Message:</strong></p>
      <p>${message.replace(/\n/g, '<br>')}</p>
    `
  });
  
  console.log('Resend response:', JSON.stringify(result));
  
  if (result.error) {
    throw new Error(result.error.message || 'Failed to send email');
  }
  
  return result;
}
