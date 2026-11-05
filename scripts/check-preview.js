const previewPort = Number(process.env.PREVIEW_PORT || 5000)
const previewUrl = new URL(
  process.env.PREVIEW_URL || `http://127.0.0.1:${previewPort}/`,
)
const previewOrigin =
  process.env.PREVIEW_ORIGIN ||
  (process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}`
    : undefined)

const timeoutMs = 10_000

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

  const withOrigin = await requestHomePage(previewOrigin)
  if (!withOrigin.error && withOrigin.status === 200) {
    console.log(
      `Preview check passed: ${previewUrl.hostname}:${previewUrl.port || (previewUrl.protocol === 'https:' ? 443 : 80)} returned HTTP 200 at ${withOrigin.url}` +
        (previewOrigin ? ` (origin ${previewOrigin})` : ''),
    )
    return
  }

  const withoutOrigin = previewOrigin
    ? await requestHomePage(undefined)
    : withOrigin

  if (withOrigin.error && withoutOrigin.error) {
    console.error(
      `Preview check could not reach ${previewUrl.hostname}:${previewUrl.port || (previewUrl.protocol === 'https:' ? 443 : 80)}: ${formatError(withOrigin.error)}. Start the configured application workflow and confirm it listens on port ${previewPort}.`,
    )
  } else if (
    previewOrigin &&
    !withoutOrigin.error &&
    withoutOrigin.status === 200
  ) {
    const result = withOrigin.error
      ? formatError(withOrigin.error)
      : `HTTP ${withOrigin.status}`
    console.error(
      `Preview origin check failed: the page works without an Origin header (HTTP 200), but failed for ${previewOrigin} (${result}). Check next.config.js allowedDevOrigins and the Replit preview domain.`,
    )
  } else {
    const result = withOrigin.error
      ? formatError(withOrigin.error)
      : `HTTP ${withOrigin.status}`
    console.error(
      `Preview home page did not return HTTP 200 on ${previewUrl.hostname}:${previewUrl.port || (previewUrl.protocol === 'https:' ? 443 : 80)} (got ${result}${withOrigin.url ? ` at ${withOrigin.url}` : ''}). Check that the app is serving the home page on port ${previewPort}.`,
    )
  }

  process.exitCode = 1
}

main()
