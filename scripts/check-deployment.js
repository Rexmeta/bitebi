const fs = require('node:fs')
const path = require('node:path')

function parseTomlCommand(value, key) {
  const trimmed = value.trim()

  if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
    const quote = trimmed[0]
    if (trimmed.at(-1) !== quote) {
      throw new Error(`The deployment ${key} command must be a single-line string or array.`)
    }

    if (quote === '"') {
      return JSON.parse(trimmed)
    }
    return trimmed.slice(1, -1)
  }

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const entries = trimmed
      .slice(1, -1)
      .match(/"(?:\\.|[^"\\])*"|'[^']*'/g)

    if (!entries) {
      throw new Error(`The deployment ${key} command array is empty or invalid.`)
    }

    return entries.map((entry) => {
      if (entry.startsWith('"')) return JSON.parse(entry)
      return entry.slice(1, -1)
    })
  }

  throw new Error(`The deployment ${key} command must be a quoted string or array.`)
}

function readDeploymentCommands(configText) {
  const lines = configText.split(/\r?\n/)
  let inDeployment = false
  const commands = {}

  for (const line of lines) {
    const section = line.match(/^\s*\[([^\]]+)\]\s*(?:#.*)?$/)
    if (section) {
      inDeployment = section[1] === 'deployment'
      continue
    }
    if (!inDeployment) continue

    const assignment = line.match(/^\s*(run|build)\s*=\s*(.*?)\s*(?:#.*)?$/)
    if (assignment) {
      commands[assignment[1]] = parseTomlCommand(assignment[2], assignment[1])
    }
  }

  if (!commands.run) {
    throw new Error('No deployment run command was found in the [deployment] section of .replit.')
  }
  if (!commands.build) {
    throw new Error('No deployment build command was found in the [deployment] section of .replit.')
  }

  return commands
}

function asCommandText(command) {
  return Array.isArray(command) ? command.join(' ') : command
}

function isDevelopmentServerCommand(command, packageScripts = {}, visited = new Set()) {
  const text = asCommandText(command)

  if (
    /(?:^|[\s;&|])(?:npx\s+)?(?:next|astro|nuxt)\s+dev\b/i.test(text) ||
    /(?:^|[\s;&|])(?:npx\s+)?(?:ng\s+serve|react-scripts\s+start|webpack\s+serve)\b/i.test(text) ||
    /(?:^|[\s;&|])(?:npx\s+)?vite(?=\s|$)(?!\s+build\b)/i.test(text)
  ) {
    return true
  }

  const scriptCalls = text.matchAll(/\b(?:npm|pnpm|yarn|bun)\s+(?:run\s+)?([a-zA-Z0-9:_-]+)/g)
  for (const [, scriptName] of scriptCalls) {
    if (/^dev(?::|$)/i.test(scriptName)) return true

    const script = packageScripts[scriptName]
    if (
      script &&
      !visited.has(scriptName) &&
      isDevelopmentServerCommand(script, packageScripts, new Set([...visited, scriptName]))
    ) {
      return true
    }
  }

  return false
}

function main() {
  const root = path.resolve(__dirname, '..')
  let commands
  let packageJson

  try {
    commands = readDeploymentCommands(fs.readFileSync(path.join(root, '.replit'), 'utf8'))
    packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  } catch (error) {
    console.error(`Deployment command check failed: ${error.message}`)
    process.exitCode = 1
    return
  }

  for (const key of ['build', 'run']) {
    const commandText = asCommandText(commands[key])
    if (isDevelopmentServerCommand(commands[key], packageJson.scripts || {})) {
      console.error(
        `Deployment ${key} command uses a development server: ${commandText}. Configure the production build and start commands before publishing.`,
      )
      process.exitCode = 1
      return
    }
    console.log(`Deployment ${key} command passed: ${commandText}`)
  }
}

if (require.main === module) {
  main()
}

module.exports = {
  isDevelopmentServerCommand,
  readDeploymentCommands,
}
