import { execSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const cwd = path.join(__dirname, '..')

let originalLockfile = await fs.readFile(path.join(cwd, '../../pnpm-lock.yaml'), 'utf-8')

console.log('Overwriting dependencies for @tailwindxss/upgrade')

// Apply package patches
let json = JSON.parse(await fs.readFile('package.json', 'utf-8'))
json.pnpm = {
  overrides: {
    '@tailwindxss/upgrade>tailwindxss': 'file:../../dist/tailwindxss.tgz',
    '@tailwindxss/upgrade>@tailwindxss/node': 'file:../../dist/tailwindxss-node.tgz',
  },
}
json.devDependencies['@tailwindxss/upgrade'] = 'file:../../dist/tailwindxss-upgrade.tgz'
await fs.writeFile('package.json', JSON.stringify(json, null, 2))

try {
  execSync('pnpm install --ignore-workspace', { cwd })
} catch (error) {
  console.error(error.stdout?.toString() ?? error)
}

execSync('npx @tailwindxss/upgrade --force', { cwd, stdio: 'inherit' })

// Undo package patches
json = JSON.parse(await fs.readFile('package.json', 'utf-8'))
delete json.pnpm
delete json.devDependencies['@tailwindxss/upgrade']
await fs.writeFile('package.json', JSON.stringify(json, null, 2))

// Restore original lockfile (to avoid unnecessary changes in git diff)
await fs.writeFile(path.join(cwd, '../../pnpm-lock.yaml'), originalLockfile)
await fs.unlink(path.join(cwd, 'pnpm-lock.yaml'))
