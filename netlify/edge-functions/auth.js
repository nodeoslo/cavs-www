// Password protection (HTTP Basic Auth) for the whole site. Any username is
// accepted. The password comes from the SITE_PASSWORD environment variable;
// without it every request is rejected.
export default async (request, context) => {
  const password = Netlify.env.get('SITE_PASSWORD')
  const header = request.headers.get('authorization') || ''

  if (password && header.startsWith('Basic ')) {
    let decoded = ''
    try {
      decoded = atob(header.slice(6))
    } catch (error) {
      // Malformed header, treated as a wrong password
    }
    const separator = decoded.indexOf(':')
    if (separator !== -1 && decoded.slice(separator + 1) === password) {
      return context.next()
    }
  }

  return new Response('Password required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="CAVS", charset="UTF-8"',
      'Cache-Control': 'no-store',
    },
  })
}

export const config = {path: '/*'}
