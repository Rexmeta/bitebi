const { createHash, randomBytes } = require('node:crypto')
const http = require('node:http')
const https = require('node:https')

const previewPort = Number(process.env.PREVIEW_PORT || 5000)
const replitPreviewUrl = process.env.REPLIT_DEV_DOMAIN
  ? `https://${process.env.REPLIT_DEV_DOMAIN}/`
  : undefined
const previewUrl = new URL(
  process.env.PREVIEW_URL ||
    replitPreviewUrl ||
    `http://127.0.0.1:${previewPort}/`,
)
const previewOrigin =
  process.env.PREVIEW_ORIGIN ||
  (process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}`
    : undefined)

const timeoutMs = 10_000

function checkHmrWebSocket(origin) {
  const targetUrl = new URL('/_next/webpack-hmr', previewUrl)
  const client = targetUrl.protocol === 'https:' ? https : http
  const websocketKey = randomBytes(16).toString('base64')
  const expectedAccept = createHash('sha1')
    .update(`${websocketKey}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest('base64')

  return new Promise((resolve) => {
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      resolve(result)
    }

    const request = client.request(targetUrl, {
      headers: {
        Connection: 'Upgrade',
        Origin: origin,
        'Sec-WebSocket-Key': websocketKey,
        'Sec-WebSocket-Version': '13',
        Upgrade: 'websocket',
      },
    })

    request.setTimeout(timeoutMs, () => {
      request.destroy(new Error(`timed out after ${timeoutMs / 1000} seconds`))
    })
    request.on('upgrade', (response, socket) => {
      const validHandshake =
        response.statusCode === 101 &&
        response.headers['sec-websocket-accept'] === expectedAccept

      socket.destroy()
      finish(
        validHandshake
          ? { ok: true }
          : {
              error: `received an invalid WebSocket handshake (HTTP ${response.statusCode})`,
            },
      )
    })
    request.on('response', (response) => {
      response.resume()
      finish({ error: `server rejected the WebSocket upgrade (HTTP ${response.statusCode})` })
    })
    request.on('error', (error) => {
      finish({ error: formatError(error) })
    })
    request.end()
  })
}

async function requestHomePage(origin) {
  try {
    const response = await fetch(previewUrl, {
      headers: origin ? { Origin: origin } : undefined,
      signal: AbortSignal.timeout(timeoutMs),
      redirect: 'follow',
    })

    return {
      status: response.status,
      url: response.url,
    }
  } catch (error) {
    return { error }
  }
}

function formatError(error) {
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
    return `request timed out after ${timeoutMs / 1000} seconds`
  }

  return error?.cause?.code || error?.message || String(error)
}

async function main() {
  if (!['http:', 'https:'].includes(previewUrl.protocol)) {
    console.error(`Preview check requires an HTTP(S) URL: ${previewUrl}`)
    process.exitCode = 1
    return
  }

  if (previewOrigin) {
    let expectedOrigin
    try {
      expectedOrigin = new URL(previewOrigin).origin
      if (!['http:', 'https:'].includes(new URL(previewOrigin).protocol)) {
        throw new Error('origin must use HTTP or HTTPS')
      }
    } catch (error) {
      console.error(`Preview HMR check requires a valid HTTP(S) origin: ${previewOrigin} (${error.message})`)
      process.exitCode = 1
      return
    }
  }

  const withOrigin = await requestHomePage(previewOrigin)
  if (!withOrigin.error && withOrigin.status === 200) {
    console.log(
      `Preview home page check passed: HTTP 200 at ${withOrigin.url}` +
        (replitPreviewUrl ? ' through the Replit preview proxy' : '') +
        (previewOrigin ? ` (origin ${previewOrigin})` : ''),
    )
  } else {
    const withoutOrigin = previewOrigin
      ? await requestHomePage(undefined)
      : withOrigin

    if (previewOrigin && !withoutOrigin.error && withoutOrigin.status === 200) {
      const result = withOrigin.error
        ? formatError(withOrigin.error)
        : `HTTP ${withOrigin.status}`
      console.error(
        `Preview origin check failed: the page works without an Origin header (HTTP 200), but failed for ${previewOrigin} (${result}). Check next.config.js allowedDevOrigins and the Replit preview domain.`,
      )
    } else if (replitPreviewUrl) {
      const result = withOrigin.error
        ? formatError(withOrigin.error)
        : `HTTP ${withOrigin.status}`
      console.error(
        `Replit preview proxy check failed for ${previewUrl.origin}: the home page did not return HTTP 200 (${result}${withOrigin.url ? ` at ${withOrigin.url}` : ''}). Confirm the Replit preview domain is correct, the application is running on port ${previewPort}, and the preview proxy routes to that port.`,
      )
    } else if (withOrigin.error && withoutOrigin.error) {
      console.error(
        `Preview check could not reach ${previewUrl.origin}: ${formatError(withOrigin.error)}. Start the configured application workflow and confirm it listens on port ${previewPort}.`,
      )
    } else {
      const result = withOrigin.error
        ? formatError(withOrigin.error)
        : `HTTP ${withOrigin.status}`
      console.error(
        `Preview home page did not return HTTP 200 at ${previewUrl.origin} (got ${result}${withOrigin.url ? ` at ${withOrigin.url}` : ''}). Check that the app is serving the home page on port ${previewPort}.`,
      )
    }
    process.exitCode = 1
    return
  }

  if (previewOrigin) {
    const expectedOrigin = new URL(previewOrigin).origin
    const hmrResult = await checkHmrWebSocket(expectedOrigin)
    if (!hmrResult.ok) {
      console.error(
        `Preview HMR WebSocket check failed for expected Origin ${expectedOrigin}: ${hmrResult.error}. Check next.config.js allowedDevOrigins for this Replit preview domain and confirm the development server accepts WebSocket upgrades.`,
      )
      process.exitCode = 1
      return
    }

    console.log(`Preview HMR WebSocket check passed for Origin ${expectedOrigin}`)
  } else {
    console.log(
      'Preview HMR WebSocket check skipped: set PREVIEW_ORIGIN or REPLIT_DEV_DOMAIN to verify the Replit preview origin.',
    )
  }
}

main()
