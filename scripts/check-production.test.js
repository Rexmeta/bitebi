const test = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const {
  checkHomepageAssets,
  checkMoneyTrackerAssets,
  checkMetricDetailAssets,
  checkStablecoinDetailAssets,
  getPageAssetUrls,
} = require('./check-production')

function startServer(handler) {
  const server = http.createServer(handler)
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        close: () => new Promise((closeResolve, closeReject) => {
          server.close((error) => (error ? closeReject(error) : closeResolve()))
        }),
      })
    })
  })
}

test('finds script and stylesheet assets referenced by a page', () => {
  const urls = getPageAssetUrls(
    `<script defer src="/_next/app.js"></script>
     <link href="/_next/site.css?version=1&amp;mode=prod" rel="stylesheet">
     <link rel="icon" href="/icon.png">`,
    'http://127.0.0.1:5000/',
  )

  assert.deepEqual(urls, [
    'http://127.0.0.1:5000/_next/app.js',
    'http://127.0.0.1:5000/_next/site.css?version=1&mode=prod',
  ])
})

test('requests every homepage script and stylesheet asset', async (t) => {
  const requestedPaths = []
  const server = await startServer((request, response) => {
    requestedPaths.push(request.url)
    if (request.url === '/') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end(
        '<script src="/app.js"></script><link rel="stylesheet" href="/site.css">',
      )
      return
    }
    response.writeHead(200, {
      'content-type': request.url.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8',
    })
    response.end('asset')
  })
  t.after(server.close)

  await checkHomepageAssets(server.baseUrl)
  assert.deepEqual(requestedPaths, ['/', '/app.js', '/site.css'])
})

test('rejects homepage JavaScript assets served as HTML', async (t) => {
  const server = await startServer((request, response) => {
    if (request.url === '/') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end('<script src="/app.js"></script>')
      return
    }
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    response.end('<html>proxy error</html>')
  })
  t.after(server.close)

  await assert.rejects(
    checkHomepageAssets(server.baseUrl),
    /expected JavaScript content type at http:\/\/127\.0\.0\.1:\d+\/app\.js, received "text\/html; charset=utf-8"/,
  )
})

test('rejects homepage stylesheet assets served as HTML', async (t) => {
  const server = await startServer((request, response) => {
    if (request.url === '/') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end('<link rel="stylesheet" href="/site.css">')
      return
    }
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    response.end('<html>proxy error</html>')
  })
  t.after(server.close)

  await assert.rejects(
    checkHomepageAssets(server.baseUrl),
    /expected CSS content type at http:\/\/127\.0\.0\.1:\d+\/site\.css, received "text\/html; charset=utf-8"/,
  )
})

test('reports a clear error when a referenced homepage asset is missing', async (t) => {
  const server = await startServer((request, response) => {
    if (request.url === '/') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end('<script src="/missing.js"></script>')
      return
    }
    response.writeHead(404)
    response.end('not found')
  })
  t.after(server.close)

  await assert.rejects(
    checkHomepageAssets(server.baseUrl),
    /required asset http:\/\/127\.0\.0\.1:\d+\/missing\.js returned HTTP 404; expected HTTP 200/,
  )
})

test('requests JavaScript and stylesheet assets referenced by the money tracker page', async (t) => {
  const requestedPaths = []
  const server = await startServer((request, response) => {
    requestedPaths.push(request.url)
    if (request.url === '/money-tracker') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end(
        '<script defer src="/_next/money-tracker.js"></script><link rel="stylesheet" href="/_next/money-tracker.css">',
      )
      return
    }
    response.writeHead(200)
    response.end('asset')
  })
  t.after(server.close)

  await checkMoneyTrackerAssets(server.baseUrl)
  assert.deepEqual(requestedPaths, [
    '/money-tracker',
    '/_next/money-tracker.js',
    '/_next/money-tracker.css',
  ])
})

test('reports the URL and status when a money tracker asset is missing', async (t) => {
  const server = await startServer((request, response) => {
    if (request.url === '/money-tracker') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end('<script src="/_next/missing-money-tracker.js"></script>')
      return
    }
    response.writeHead(404)
    response.end('not found')
  })
  t.after(server.close)

  await assert.rejects(
    checkMoneyTrackerAssets(server.baseUrl),
    /Money tracker page asset check failed: required asset http:\/\/127\.0\.0\.1:\d+\/_next\/missing-money-tracker\.js returned HTTP 404; expected HTTP 200/,
  )
})

test('requests JavaScript and stylesheet assets referenced by a metric detail page', async (t) => {
  const requestedPaths = []
  const server = await startServer((request, response) => {
    requestedPaths.push(request.url)
    if (request.url === '/money-tracker/global-liquidity') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end(
        '<script defer src="/_next/global-liquidity.js"></script><link rel="stylesheet" href="/_next/global-liquidity.css">',
      )
      return
    }
    response.writeHead(200)
    response.end('asset')
  })
  t.after(server.close)

  await checkMetricDetailAssets(server.baseUrl)
  assert.deepEqual(requestedPaths, [
    '/money-tracker/global-liquidity',
    '/_next/global-liquidity.js',
    '/_next/global-liquidity.css',
  ])
})

test('reports the URL and status when a metric detail asset is missing', async (t) => {
  const server = await startServer((request, response) => {
    if (request.url === '/money-tracker/global-liquidity') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end('<script src="/_next/missing-metric-detail.js"></script>')
      return
    }
    response.writeHead(404)
    response.end('not found')
  })
  t.after(server.close)

  await assert.rejects(
    checkMetricDetailAssets(server.baseUrl),
    /Metric detail page asset check failed: required asset http:\/\/127\.0\.0\.1:\d+\/_next\/missing-metric-detail\.js returned HTTP 404; expected HTTP 200/,
  )
})

test('requests JavaScript and stylesheet assets referenced by a stablecoin detail page', async (t) => {
  const requestedPaths = []
  const server = await startServer((request, response) => {
    requestedPaths.push(request.url)
    if (request.url === '/stablecoins/usdt') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end(
        '<script defer src="/_next/stablecoin-detail.js"></script><link rel="stylesheet" href="/_next/stablecoin-detail.css">',
      )
      return
    }
    response.writeHead(200)
    response.end('asset')
  })
  t.after(server.close)

  await checkStablecoinDetailAssets(server.baseUrl)
  assert.deepEqual(requestedPaths, [
    '/stablecoins/usdt',
    '/_next/stablecoin-detail.js',
    '/_next/stablecoin-detail.css',
  ])
})

test('reports the URL and status when a stablecoin detail asset is missing', async (t) => {
  const server = await startServer((request, response) => {
    if (request.url === '/stablecoins/usdt') {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end('<script src="/_next/missing-stablecoin-detail.js"></script>')
      return
    }
    response.writeHead(404)
    response.end('not found')
  })
  t.after(server.close)

  await assert.rejects(
    checkStablecoinDetailAssets(server.baseUrl),
    /Stablecoin detail page asset check failed: required asset http:\/\/127\.0\.0\.1:\d+\/_next\/missing-stablecoin-detail\.js returned HTTP 404; expected HTTP 200/,
  )
})
