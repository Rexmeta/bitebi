const { spawn } = require('node:child_process')
const net = require('node:net')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const nextBin = require.resolve('next/dist/bin/next')
const startupTimeoutMs = 60_000
const requestTimeoutMs = 5_000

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
    await checkRoute(baseUrl, '/money-tracker')
    await checkRoute(baseUrl, '/sw.js', /(?:javascript|ecmascript)/i)
    await checkRoute(baseUrl, '/manifest.webmanifest', /(?:manifest\+json|json)/i)
  } finally {
    await stopServer(server)
  }
}

main().catch((error) => {
  console.error(`Production smoke check failed: ${error.message}`)
  process.exitCode = 1
})
