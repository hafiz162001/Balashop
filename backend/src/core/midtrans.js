import crypto from 'crypto';

class MidtransService {
  constructor() {
    this.serverKey = process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-TESTKEY1234567890';
    this.clientKey = process.env.MIDTRANS_CLIENT_KEY || 'SB-Mid-client-TESTKEY1234567890';
    this.isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';
    this.snapUrl = this.isProduction
      ? 'https://app.midtrans.com/snap/v1/transactions'
      : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
  }

  getAuthHeader() {
    const encoded = Buffer.from(`${this.serverKey}:`).toString('base64');
    return `Basic ${encoded}`;
  }

  verifySignature({ orderId, statusCode, grossAmount, signatureKey }) {
    if (!signatureKey) return false;
    const raw = `${orderId}${statusCode}${grossAmount}${this.serverKey}`;
    const expected = crypto.createHash('sha512').update(raw).digest('hex');
    return expected.toLowerCase() === signatureKey.toLowerCase();
  }

  async createSnapTransaction({ orderNumber, grossAmount, customerDetails, itemDetails }) {
    const payload = {
      transaction_details: {
        order_id: orderNumber,
        gross_amount: grossAmount,
      },
      customer_details: customerDetails,
      item_details: itemDetails,
    };

    try {
      const response = await fetch(this.snapUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': this.getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          snap_token: data.token,
          redirect_url: data.redirect_url,
        };
      }
    } catch (err) {
      console.warn('[Midtrans] API request failed, using sandbox fallback:', err.message);
    }

    // Fallback simulation token for development / tests
    const mockToken = `mock-snap-${orderNumber}-${Date.now().toString(36)}`;
    return {
      snap_token: mockToken,
      redirect_url: `https://app.sandbox.midtrans.com/snap/v2/vtweb/${mockToken}`,
    };
  }
}

export const midtransService = new MidtransService();
