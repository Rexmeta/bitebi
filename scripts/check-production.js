const { spawn } = require('node:child_process')
const net = require('node:net')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const nextBin = require.resolve('next/dist/bin/next')
const startupTimeoutMs = 60_000
const requestTimeoutMs = 5_000
const stablecoinSymbols = ['usdt', 'usdc', 'dai', 'busd', 'tusd', 'usdp', 'gusd']

function runBuild() {
  return new Promise((resolve, reject) => {
    const build = spawn(process.execPath, [nextBin, 'build'], {
      cwd: root,
      env: { ...process.env, NODE_ENV: 'production' },
      stdio: 'inherit',
    })

    build.once('error', reject)
    build.once('exit', (code, signal) => {
      if (code === 0) {
        resolve()
      } else {
        reject(
          new Error(
            `Production build failed${signal ? ` after ${signal}` : ` with exit code ${code}`}.`,
          ),
        )
      }
    })
  })
}

function findAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      server.close((error) => {
        if (error) {
          reject(error)
        } else {
          resolve(address.port)
        }
      })
    })
  })
}

function waitForServer(server, url) {
  const deadline = Date.now() + startupTimeoutMs

  return new Promise((resolve, reject) => {
    let settled = false
    const finish = (error) => {
      if (settled) return
      settled = true
      clearTimeout(timeout)
      server.removeListener('exit', onExit)
      error ? reject(error) : resolve()
    }
    const onExit = (code, signal) => {
      finish(
        new Error(
          `Production server exited before becoming ready${signal ? ` after ${signal}` : ` with exit code ${code}`}.`,
        ),
      )
    }
    const timeout = setTimeout(
      () => finish(new Error(`Production server did not start within ${startupTimeoutMs / 1000} seconds.`)),
      startupTimeoutMs,
    )

    server.once('exit', onExit)

    async function poll() {
      if (settled) return
      try {
        const response = await fetch(url, {
          redirect: 'manual',
          signal: AbortSignal.timeout(requestTimeoutMs),
        })
        await response.body?.cancel()
        finish()
      } catch {
        if (Date.now() >= deadline) {
          finish(new Error(`Production server did not respond at ${url} within ${startupTimeoutMs / 1000} seconds.`))
          return
        }
        setTimeout(poll, 250)
      }
    }

    poll()
  })
}

async function checkRoute(baseUrl, route, expectedContentType) {
  const url = new URL(route, baseUrl)
  const response = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(requestTimeoutMs),
  })
  const contentType = response.headers.get('content-type') || ''
  await response.body?.cancel()

  if (response.status !== 200) {
    throw new Error(`Expected HTTP 200 at ${route}, received HTTP ${response.status}.`)
  }

  if (expectedContentType && !expectedContentType.test(contentType)) {
    throw new Error(
      `Expected a useful content type at ${route}, received "${contentType || 'none'}".`,
    )
  }

  console.log(`Production route check passed: HTTP 200 at ${route}`)
}

function getPageAssets(html, pageUrl) {
  const assets = new Map()
  const tags = html.matchAll(/<(script|link)\b[^>]*>/gi)

  for (const [tag, tagName] of tags) {
    const attributes = new Map()
    const attributePattern =
      /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g
    let match

    while ((match = attributePattern.exec(tag))) {
      attributes.set(
        match[1].toLowerCase(),
        (match[2] ?? match[3] ?? match[4] ?? '').replace(/&amp;/g, '&'),
      )
    }

    const assetPath =
      tagName.toLowerCase() === 'script'
        ? attributes.get('src')
        : attributes.get('href')
    const isScript = tagName.toLowerCase() === 'script'
    const isStylesheet =
      tagName.toLowerCase() === 'link' &&
      (attributes.get('rel') || '').toLowerCase().split(/\s+/).includes('stylesheet')

    if (assetPath && (isScript || isStylesheet)) {
      const url = new URL(assetPath, pageUrl).href
      assets.set(url, {
        url,
        kind: isScript ? 'JavaScript' : 'CSS',
        expectedContentType: isScript
          ? /^(?:application|text)\/(?:x-)?(?:javascript|ecmascript)$/i
          : /^text\/css$/i,
      })
    }
  }

  return [...assets.values()]
}

function getPageAssetUrls(html, pageUrl) {
  return getPageAssets(html, pageUrl).map((asset) => asset.url)
}

async function checkPageAssets(baseUrl, pagePath, pageName, validateContentTypes = false) {
  const pageUrl = new URL(pagePath, baseUrl)
  const response = await fetch(pageUrl, {
    redirect: 'manual',
    signal: AbortSignal.timeout(requestTimeoutMs),
  })

  if (response.status !== 200) {
    await response.body?.cancel()
    throw new Error(
      `Could not inspect ${pageName} assets: expected HTTP 200 at ${pagePath}, received HTTP ${response.status}.`,
    )
  }

  const html = await response.text()
  const assets = getPageAssets(html, pageUrl)

  if (assets.length === 0) {
    throw new Error(
      `Could not inspect ${pageName} assets: no JavaScript or stylesheet assets were referenced.`,
    )
  }

  for (const asset of assets) {
    const { url: assetUrl } = asset
    let assetResponse
    try {
      assetResponse = await fetch(assetUrl, {
        redirect: 'manual',
        signal: AbortSignal.timeout(requestTimeoutMs),
      })
    } catch (error) {
      throw new Error(
        `${pageName} asset check failed: could not load required asset ${assetUrl}: ${error.message}`,
      )
    }

    const status = assetResponse.status
    const contentType = assetResponse.headers.get('content-type') || ''
    await assetResponse.body?.cancel()
    if (status !== 200) {
      throw new Error(
        `${pageName} asset check failed: required asset ${assetUrl} returned HTTP ${status}; expected HTTP 200.`,
      )
    }
    if (
      validateContentTypes &&
      !asset.expectedContentType.test(contentType.split(';', 1)[0].trim())
    ) {
      throw new Error(
        `${pageName} asset check failed: expected ${asset.kind} content type at ${assetUrl}, received "${contentType || 'none'}".`,
      )
    }
    console.log(
      validateContentTypes
        ? `${pageName} asset check passed: HTTP 200 with ${asset.kind} content type at ${assetUrl}`
        : `${pageName} asset check passed: HTTP 200 at ${assetUrl}`,
    )
  }
}

async function checkHomepageAssets(baseUrl) {
  return checkPageAssets(baseUrl, '/', 'Homepage', true)
}

async function checkMoneyTrackerAssets(baseUrl) {
  return checkPageAssets(baseUrl, '/money-tracker', 'Money tracker page')
}

async function checkMetricDetailAssets(baseUrl) {
  return checkPageAssets(
    baseUrl,
    '/money-tracker/global-liquidity',
    'Metric detail page',
  )
}

async function checkStablecoinDetailAssets(baseUrl) {
  return checkPageAssets(
    baseUrl,
    '/stablecoins/usdt',
    'Stablecoin detail page',
  )
}

async function checkJsonEndpoint(baseUrl, route, pageName, isValidPayload) {
  const url = new URL(route, baseUrl)
  let response
  try {
    response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(requestTimeoutMs),
    })
  } catch (error) {
    throw new Error(
      `${pageName} feed check failed: could not request ${route}: ${error.message}`,
    )
  }

  const contentType = response.headers.get('content-type') || ''
  if (response.status !== 200) {
    await response.body?.cancel()
    throw new Error(
      `${pageName} feed check failed: expected HTTP 200 at ${route}, received HTTP ${response.status}.`,
    )
  }

  if (!/^application\/(?:json|[a-z0-9.+-]+\+json)$/i.test(contentType.split(';', 1)[0].trim())) {
    await response.body?.cancel()
    throw new Error(
      `${pageName} feed check failed: expected a JSON content type at ${route}, received "${contentType || 'none'}".`,
    )
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    throw new Error(`${pageName} feed check failed: response at ${route} was not valid JSON.`)
  }

  if (!isValidPayload(payload)) {
    throw new Error(
      `${pageName} feed check failed: response at ${route} did not contain the expected data.`,
    )
  }

  console.log(`${pageName} feed check passed: HTTP 200 with JSON at ${route}`)
}

async function checkStablecoinDetailFeeds(baseUrl) {
  await checkJsonEndpoint(
    baseUrl,
    '/api/stablecoin',
    'Stablecoin detail page',
    (payload) =>
      payload !== null &&
      typeof payload === 'object' &&
      payload.data !== null &&
      typeof payload.data === 'object' &&
      !Array.isArray(payload.data) &&
      payload.data.USDT !== null &&
      typeof payload.data.USDT === 'object' &&
      payload.data.USDT.symbol === 'USDT',
  )
  await checkJsonEndpoint(
    baseUrl,
    '/api/aggregate-news',
    'Stablecoin detail page',
    (payload) =>
      payload !== null &&
      typeof payload === 'object' &&
      payload.success === true &&
      Array.isArray(payload.articles) &&
      payload.articles.length > 0,
  )
}

async function checkStablecoinDetailRoutes(baseUrl) {
  for (const symbol of stablecoinSymbols) {
    const route = `/stablecoins/${symbol}`
    const url = new URL(route, baseUrl)
    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(requestTimeoutMs),
    })
    const status = response.status
    await response.body?.cancel()

    if (status !== 200) {
      throw new Error(
        `Stablecoin detail check failed for ${symbol.toUpperCase()}: expected HTTP 200 at ${url}, received HTTP ${status}.`,
      )
    }

    console.log(`Stablecoin detail check passed: HTTP 200 at ${url}`)
  }
}

async function stopServer(server) {
  if (server.exitCode !== null || server.signalCode !== null) return

  const exited = new Promise((resolve) => server.once('exit', resolve))
  server.kill('SIGTERM')
  const forceKill = setTimeout(() => server.kill('SIGKILL'), 5_000)
  forceKill.unref()

  try {
    await exited
  } finally {
    clearTimeout(forceKill)
  }
}

async function main() {
  await runBuild()

  const port = await findAvailablePort()
  const baseUrl = `http://127.0.0.1:${port}`
  const server = spawn(
    process.execPath,
    [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    {
      cwd: root,
      env: { ...process.env, NODE_ENV: 'production' },
      stdio: 'inherit',
    },
  )

  try {
    await waitForServer(server, `${baseUrl}/`)
    await checkRoute(baseUrl, '/')
    await checkHomepageAssets(baseUrl)
    await checkRoute(baseUrl, '/money-tracker')
    await checkMoneyTrackerAssets(baseUrl)
    await require("./check-publications").checkPublications(baseUrl)
    await checkRoute(baseUrl, '/money-tracker/global-liquidity')
    await checkMetricDetailAssets(baseUrl)
    await checkStablecoinDetailRoutes(baseUrl)
    await checkStablecoinDetailAssets(baseUrl)
    await checkStablecoinDetailFeeds(baseUrl)
    await checkRoute(baseUrl, '/sw.js', /(?:javascript|ecmascript)/i)
    await checkRoute(baseUrl, '/manifest.webmanifest', /(?:manifest\+json|json)/i)
  } finally {
    await stopServer(server)
  }
}

module.exports = {
  checkHomepageAssets,
  checkMoneyTrackerAssets,
  checkMetricDetailAssets,
  checkStablecoinDetailAssets,
  checkStablecoinDetailRoutes,
  checkStablecoinDetailFeeds,
  getPageAssetUrls,
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Production smoke check failed: ${error.message}`)
    process.exitCode = 1
  })
}
