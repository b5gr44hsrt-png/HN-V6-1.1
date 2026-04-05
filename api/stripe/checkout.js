// POST /api/stripe/checkout
// Body: { plan: 'pro' | 'premium' | 'boost', userId: string, email: string }
// Returns: { url: string }

import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PLANS = {
  pro: {
    name: 'HilfeNebenan Pro',
    amount: 499,
    mode: 'subscription',
  },
  premium: {
    name: 'HilfeNebenan Premium',
    amount: 999,
    mode: 'subscription',
  },
  boost: {
    name: 'Aufgabe boosten',
    amount: 199,
    mode: 'payment',
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { plan, userId, email } = req.body ?? {};

  if (!plan || !userId || !email) {
    return res.status(400).json({ error: 'plan, userId und email sind erforderlich' });
  }

  const config = PLANS[plan];
  if (!config) {
    return res.status(400).json({ error: `Unbekannter Plan: ${plan}` });
  }

  const origin = req.headers.origin || process.env.VITE_APP_URL || 'https://hilfe-nebenan.de';

  const sessionParams = {
    customer_email: email,
    mode: config.mode,
    metadata: { user_id: userId, plan },
    success_url: `${origin}/pricing?checkout=success&plan=${plan}`,
    cancel_url: `${origin}/pricing?checkout=canceled`,
  };

  if (config.mode === 'subscription') {
    sessionParams.line_items = [
      {
        price_data: {
          currency: 'eur',
          unit_amount: config.amount,
          product_data: { name: config.name },
          recurring: { interval: 'month' },
        },
        quantity: 1,
      },
    ];
    sessionParams.subscription_data = { metadata: { user_id: userId, plan } };
  } else {
    sessionParams.line_items = [
      {
        price_data: {
          currency: 'eur',
          unit_amount: config.amount,
          product_data: { name: config.name },
        },
        quantity: 1,
      },
    ];
    sessionParams.payment_intent_data = { metadata: { user_id: userId, plan } };
  }

  try {
    const session = await stripe.checkout.sessions.create(sessionParams);
    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Stripe checkout error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}
