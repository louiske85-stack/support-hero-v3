/* Payment-Provider-Deep-Links
   Support Hero monitort, die Bearbeitung läuft beim Provider.
   Wo ein Deep-Link zum Dispute möglich ist, nutzen wir ihn — sonst Dashboard. */

const PROVIDERS = {
  stripe: {
    label: 'Stripe',
    dashboard: 'https://dashboard.stripe.com/disputes',
    deepLink: (id) => id ? `https://dashboard.stripe.com/disputes/${id}` : 'https://dashboard.stripe.com/disputes',
  },
  paypal: {
    label: 'PayPal',
    dashboard: 'https://www.paypal.com/resolutioncenter',
    deepLink: (id) => id ? `https://www.paypal.com/resolutioncenter/view/${id}` : 'https://www.paypal.com/resolutioncenter',
  },
  klarna: {
    label: 'Klarna',
    dashboard: 'https://portal.klarna.com/orders',
    deepLink: () => 'https://portal.klarna.com/orders',
  },
  adyen: {
    label: 'Adyen',
    dashboard: 'https://ca-live.adyen.com/ca/ca/risk/disputes.shtml',
    deepLink: () => 'https://ca-live.adyen.com/ca/ca/risk/disputes.shtml',
  },
  airwallex: {
    label: 'Airwallex',
    dashboard: 'https://www.airwallex.com/app/acquiring/disputes',
    deepLink: () => 'https://www.airwallex.com/app/acquiring/disputes',
  },
  mollie: {
    label: 'Mollie',
    dashboard: 'https://my.mollie.com/dashboard/chargebacks',
    deepLink: () => 'https://my.mollie.com/dashboard/chargebacks',
  },
  shopifyPayments: {
    label: 'Shopify Payments',
    dashboard: 'https://admin.shopify.com/store/_/payments/disputes',
    deepLink: () => 'https://admin.shopify.com/store/_/payments/disputes',
  },
  braintree: {
    label: 'Braintree',
    dashboard: 'https://www.braintreegateway.com/login',
    deepLink: () => 'https://www.braintreegateway.com/login',
  },
  wooPayments: {
    label: 'WooPayments',
    dashboard: 'https://woocommerce.com/my-account/',
    deepLink: () => 'https://woocommerce.com/my-account/',
  },
  checkout: {
    label: 'Checkout.com',
    dashboard: 'https://dashboard.checkout.com/disputes',
    deepLink: () => 'https://dashboard.checkout.com/disputes',
  },
  affirm: {
    label: 'Affirm',
    dashboard: 'https://merchant.affirm.com/',
    deepLink: () => 'https://merchant.affirm.com/',
  },
  nuvei: {
    label: 'Nuvei',
    dashboard: 'https://portal.nuvei.com/',
    deepLink: () => 'https://portal.nuvei.com/',
  },
  afterpay: {
    label: 'Afterpay',
    dashboard: 'https://merchants.afterpay.com/',
    deepLink: () => 'https://merchants.afterpay.com/',
  },
};

const NORMALIZE = {
  stripe: 'stripe',
  paypal: 'paypal',
  klarna: 'klarna',
  adyen: 'adyen',
  airwallex: 'airwallex',
  mollie: 'mollie',
  'shopify payments': 'shopifyPayments',
  shopifypayments: 'shopifyPayments',
  braintree: 'braintree',
  woopayments: 'wooPayments',
  'woo payments': 'wooPayments',
  checkout: 'checkout',
  'checkout.com': 'checkout',
  affirm: 'affirm',
  nuvei: 'nuvei',
  afterpay: 'afterpay',
};

function resolveKey(provider) {
  if (!provider) return null;
  if (PROVIDERS[provider]) return provider;
  const norm = NORMALIZE[provider.toString().trim().toLowerCase()];
  return norm && PROVIDERS[norm] ? norm : null;
}

export function getProviderLabel(provider) {
  const key = resolveKey(provider);
  return key ? PROVIDERS[key].label : provider || 'Provider';
}

export function getProviderDisputeUrl(provider, disputeId) {
  const key = resolveKey(provider);
  if (!key) return null;
  return PROVIDERS[key].deepLink(disputeId);
}

export function openProviderDispute(provider, disputeId) {
  const url = getProviderDisputeUrl(provider, disputeId);
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}
