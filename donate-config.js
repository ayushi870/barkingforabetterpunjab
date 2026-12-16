/*
 * Payment gateway configuration for the online donation form on donate.html.
 *
 * No API keys or secrets belong here — this file is public. Only paste
 * PUBLIC links/IDs that the client creates in their own Stripe / PayPal
 * dashboards. Leave a value empty ('') to use the fallback below.
 *
 * Fallback: when a gateway has no direct link, the donor is handed off to
 * the client's existing live GiveWP donation form (which already has the
 * Stripe and PayPal gateways installed) to complete payment securely.
 */
window.BFABP_PAYMENTS = {
  currency: 'USD',
  minimum: 1,          // smallest custom amount accepted (USD)
  maximum: 999999,     // largest custom amount accepted (USD)

  // Existing live GiveWP form (form ID 36606) — used as the secure fallback.
  givewpFormUrl: 'https://barkingforabetterpunjab.org/donate-now/#give-form-36606-wrap',

  // Stripe Payment Link with "Let customers choose what to pay" enabled,
  // e.g. 'https://donate.stripe.com/xxxxxxxx'. The form passes the amount
  // (__prefilled_amount, in cents) and email (prefilled_email).
  // Enable Card / SEPA Direct Debit / BECS Direct Debit on the link in Stripe.
  stripe: {
    card: '',            // Stripe - Credit Card
    checkout: '',        // Stripe - Checkout
    sepa: '',            // Stripe - SEPA Direct Debit
    becs: ''             // Stripe - BECS Direct Debit
  },

  // PayPal: either a Donate button ID from paypal.com/donate/buttons
  // (hosted_button_id), or the PayPal business email that receives donations.
  paypal: {
    hostedButtonId: '',
    businessEmail: ''
  }
};
