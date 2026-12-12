// Redirects www.thecurtainstudio.co.uk/<path>?<query> to https://thecurtainstudio.co.uk/<path>?<query>.
const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=86400',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export default {
  fetch(request) {
    const url = new URL(request.url);
    url.hostname = 'thecurtainstudio.co.uk';
    url.protocol = 'https:';
    url.port = '';
    return new Response(null, { status: 301, headers: { Location: url.toString(), ...SECURITY_HEADERS } });
  },
};
