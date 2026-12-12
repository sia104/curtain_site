export default {
  fetch(request) {
    const url = new URL(request.url);
    url.hostname = 'thecurtainstudio.co.uk';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  },
};
