import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_123'); // Fallback for testing/builds if key missing

export async function sendPasswordResetEmail(email: string, token: string) {
    if (!process.env.RESEND_API_KEY) {
        console.log('----------------------------------------------------');
        console.log('MOCK EMAIL (No RESEND_API_KEY provided)');
        console.log(`To: ${email}`);
        console.log(`Subject: Your Password Reset Token`);
        console.log(`Token: ${token}`);
        console.log('----------------------------------------------------');
        // Return a mock success response when missing key to prevent local crashes
        return { data: { id: 'mock-id' }, error: null };
    }

    try {
        const { data, error } = await resend.emails.send({
            from: 'Amazon Merchant <noreply@amazon-merchant.online>', // Updated with your verified domain
            to: email,
            subject: 'Your Password Reset Token',
            html: `
        <div>
          <h2>Password Reset Request</h2>
          <p>You requested a password reset. Your 6-digit verification code is:</p>
          <div style="padding: 12px; background: #f4f4f5; border-radius: 4px; font-size: 24px; font-weight: bold; letter-spacing: 4px; width: fit-content;">
            ${token}
          </div>
          <p>This code will expire in 15 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      `
        });

        return { data, error };
    } catch (error) {
        return { data: null, error };
    }
}

export async function sendPinResetEmail(email: string, token: string) {
    if (!process.env.RESEND_API_KEY) {
        console.log('----------------------------------------------------');
        console.log('MOCK EMAIL (No RESEND_API_KEY provided)');
        console.log(`To: ${email}`);
        console.log(`Subject: Your Withdrawal PIN Reset Token`);
        console.log(`Token: ${token}`);
        console.log('----------------------------------------------------');
        // Return a mock success response when missing key to prevent local crashes
        return { data: { id: 'mock-id' }, error: null };
    }

    try {
        const { data, error } = await resend.emails.send({
            from: 'Amazon Merchant <noreply@amazon-merchant.online>', // Updated with your verified domain
            to: email,
            subject: 'Your Withdrawal PIN Reset Code',
            html: `
        <div>
          <h2>Withdrawal PIN Reset Request</h2>
          <p>You requested to reset your withdrawal PIN. Your 6-digit verification code is:</p>
          <div style="padding: 12px; background: #f4f4f5; border-radius: 4px; font-size: 24px; font-weight: bold; letter-spacing: 4px; width: fit-content;">
            ${token}
          </div>
          <p>This code will expire in 15 minutes.</p>
          <p>If you didn't request this, please ignore this email. Do not share this code with anyone.</p>
        </div>
      `
        });

        return { data, error };
    } catch (error) {
        return { data: null, error };
    }
}
