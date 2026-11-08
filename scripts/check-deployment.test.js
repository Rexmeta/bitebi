const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {
  isDevelopmentServerCommand,
  readDeploymentCommands,
} = require('./check-deployment')

const root = path.resolve(__dirname, '..')
const packageJson = JSON.parse(
  fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
)

test('reads deployment build and run commands from .replit', () => {
  const config = fs.readFileSync(path.join(root, '.replit'), 'utf8')
  const commands = readDeploymentCommands(config)

  assert.deepEqual(commands.build, ['npm', 'run', 'build'])
  assert.deepEqual(commands.run, ['npm', 'run', 'start'])
})

test('allows production build and start commands', () => {
  assert.equal(
    isDevelopmentServerCommand(['npm', 'run', 'build'], packageJson.scripts),
    false,
  )
  assert.equal(
    isDevelopmentServerCommand(['npm', 'run', 'start'], packageJson.scripts),
    false,
  )
})

test('rejects a development script, including a shell-wrapped command', () => {
  assert.equal(
    isDevelopmentServerCommand('npm run dev', packageJson.scripts),
    true,
  )
  assert.equal(
    isDevelopmentServerCommand("sh -c 'npm run dev -p 5000'", packageJson.scripts),
    true,
  )
})

test('rejects a development server hidden behind the start script', () => {
  assert.equal(
    isDevelopmentServerCommand('npm run start', { start: 'next dev -p 5000' }),
    true,
  )
})

test('fails clearly when a deployment command is missing', () => {
  assert.throws(
    () => readDeploymentCommands('[deployment]\nrun = ["npm", "run", "start"]'),
    /deployment build command/,
  )
})
