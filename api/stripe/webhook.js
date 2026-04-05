// POST /api/stripe/webhook
// Stripe sendet Events hierher (checkout.session.completed, subscription.*, invoice.*)
// Schreibt Status via service_role in Supabase (umgeht RLS)

import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Vercel liefert den Body als Stream – wir brauchen den Raw Buffer für die Signaturprüfung
export const config = { api: { bodyParser: false } };

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sig = req.headers['stripe-signature'];
  const rawBody = await getRawBody(req);

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  try {
    await handleEvent(event);
  } catch (err) {
    console.error(`Error handling event ${event.type}:`, err.message);
    return res.status(500).json({ error: err.message });
  }

  return res.status(200).json({ received: true });
}

async function handleEvent(event) {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const { user_id, plan } = session.metadata ?? {};
      if (!user_id || !plan) return;

      if (session.mode === 'payment') {
        // Einmalzahlung (Boost)
        await supabase.from('payments').upsert({
          user_id,
          stripe_payment_intent_id: session.payment_intent,
          stripe_customer_id: session.customer,
          amount_cents: session.amount_total,
          currency: session.currency,
          status: 'succeeded',
          product_type: plan,
          stripe_metadata: session.metadata,
        }, { onConflict: 'stripe_payment_intent_id' });

        if (plan === 'boost') {
          // boost_credits +1
          await supabase.rpc('increment_boost_credits', { uid: user_id });
        }
      }

      if (session.mode === 'subscription') {
        // Subscription-Datensatz wird über customer.subscription.updated befüllt
        // Hier nur payment loggen
        await supabase.from('payments').insert({
          user_id,
          stripe_customer_id: session.customer,
          amount_cents: session.amount_total,
          currency: session.currency,
          status: 'succeeded',
          product_type: plan,
          stripe_metadata: session.metadata,
        });
      }
      break;
    }

    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object;
      const { user_id, plan } = sub.metadata ?? {};
      if (!user_id || !plan) return;

      const status = stripeStatusToLocal(sub.status);

      await supabase.from('subscriptions').upsert({
        user_id,
        stripe_customer_id: sub.customer,
        stripe_subscription_id: sub.id,
        plan,
        status,
        current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
        current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
      }, { onConflict: 'stripe_subscription_id' });

      // Profil-Flags synchronisieren
      await supabase.from('profiles').update({
        is_pro: plan === 'pro' && status === 'active',
        is_premium: plan === 'premium' && status === 'active',
      }).eq('id', user_id);
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object;
      const { user_id, plan } = sub.metadata ?? {};

      await supabase.from('subscriptions')
        .update({ status: 'canceled' })
        .eq('stripe_subscription_id', sub.id);

      if (user_id) {
        await supabase.from('profiles').update({
          is_pro: false,
          is_premium: false,
        }).eq('id', user_id);
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object;
      if (!invoice.subscription) return;

      await supabase.from('subscriptions')
        .update({ status: 'past_due' })
        .eq('stripe_subscription_id', invoice.subscription);
      break;
    }
  }
}

function stripeStatusToLocal(stripeStatus) {
  if (stripeStatus === 'active' || stripeStatus === 'trialing') return 'active';
  if (stripeStatus === 'canceled') return 'canceled';
  if (stripeStatus === 'past_due' || stripeStatus === 'unpaid') return 'past_due';
  return 'unpaid';
}
