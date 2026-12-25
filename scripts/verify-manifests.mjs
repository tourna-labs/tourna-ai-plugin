#!/usr/bin/env node
/**
 * Validates consistency, brand assets, skill coverage, and public sanitization hygiene
 * across all multi-ecosystem plugin manifests in tourna-ai-plugin.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function readJson(relPath) {
  const full = path.join(root, relPath)
  if (!existsSync(full)) {
    throw new Error(`Missing required manifest: ${relPath}`)
  }
  return JSON.parse(readFileSync(full, 'utf8'))
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`Mismatch for ${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
  }
}

function assertPng(relPath) {
  const full = path.join(root, relPath)
  if (!existsSync(full)) throw new Error(`Missing required image asset: ${relPath}`)
  const pngHeader = readFileSync(full).subarray(0, 8)
  const expectedPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  if (!pngHeader.equals(expectedPng)) throw new Error(`${relPath} is not a valid PNG file`)
}

const plugin = readJson('plugin.json')
const claudePlugin = readJson('.claude-plugin/plugin.json')
const antigravityPlugin = readJson('.antigravity-plugin/plugin.json')
const geminiExt = readJson('gemini-extension.json')
const openclawPlugin = readJson('openclaw.plugin.json')
const server = readJson('server.json')
const mcp = readJson('mcp.json')
const dotMcp = readJson('.mcp.json')

const EXPECTED_NAME = plugin.name
const EXPECTED_VERSION = plugin.version
const EXPECTED_DESC = plugin.description
const EXPECTED_URL = mcp.mcpServers?.tourna?.url
const EXPECTED_REPO = 'https://github.com/tourna-labs/tourna-ai-plugin'

if (!EXPECTED_NAME || !EXPECTED_VERSION || !EXPECTED_DESC || !EXPECTED_URL) {
  throw new Error('Root plugin.json or mcp.json is missing required core fields')
}
if (!EXPECTED_URL.startsWith('https://')) {
  throw new Error(`MCP URL must use HTTPS: ${EXPECTED_URL}`)
}

// Cross-manifest name / id checks
assertEqual(claudePlugin.name, EXPECTED_NAME, '.claude-plugin/plugin.json name')
assertEqual(antigravityPlugin.name, EXPECTED_NAME, '.antigravity-plugin/plugin.json name')
assertEqual(geminiExt.name, EXPECTED_NAME, 'gemini-extension.json name')
assertEqual(openclawPlugin.id, EXPECTED_NAME, 'openclaw.plugin.json id')
assertEqual(server.name, `io.github.tourna-labs/${EXPECTED_NAME}`, 'server.json name')

// Repository consistency checks
assertEqual(plugin.repository, EXPECTED_REPO, 'plugin.json repository')
assertEqual(claudePlugin.repository, EXPECTED_REPO, '.claude-plugin/plugin.json repository')
assertEqual(antigravityPlugin.repository, EXPECTED_REPO, '.antigravity-plugin/plugin.json repository')
assertEqual(server.repository?.url, EXPECTED_REPO, 'server.json repository.url')

// Version checks
assertEqual(claudePlugin.version, EXPECTED_VERSION, '.claude-plugin/plugin.json version')
assertEqual(antigravityPlugin.version, EXPECTED_VERSION, '.antigravity-plugin/plugin.json version')
assertEqual(geminiExt.version, EXPECTED_VERSION, 'gemini-extension.json version')
assertEqual(server.version, EXPECTED_VERSION, 'server.json version')

// Description checks
assertEqual(claudePlugin.description, EXPECTED_DESC, '.claude-plugin/plugin.json description')
assertEqual(antigravityPlugin.description, EXPECTED_DESC, '.antigravity-plugin/plugin.json description')
assertEqual(geminiExt.description, EXPECTED_DESC, 'gemini-extension.json description')
assertEqual(server.description, EXPECTED_DESC, 'server.json description')

// MCP URL checks
assertEqual(dotMcp.mcpServers?.tourna?.url, EXPECTED_URL, '.mcp.json url')
assertEqual(geminiExt.mcpServers?.tourna?.httpUrl, EXPECTED_URL, 'gemini-extension.json httpUrl')
assertEqual(server.remotes?.[0]?.url, EXPECTED_URL, 'server.json remotes[0].url')
assertEqual(server.remotes?.[0]?.type, 'streamable-http', 'server.json remotes[0].type')

// Official brand asset checks
assertPng('assets/icon.png')
assertPng('assets/tourna-logo-light.png')
assertPng('assets/tourna-logo-dark.png')

// SKILL.md coverage check
const skillPath = path.join(root, 'skills/tourna-travel/SKILL.md')
if (!existsSync(skillPath)) throw new Error('Missing skills/tourna-travel/SKILL.md')
const skillContent = readFileSync(skillPath, 'utf8')
for (const tool of [
  'search_tours',
  'get_tour_detail',
  'search_guides',
  'get_guide_profile',
  'search_activities',
  'search_attractions',
  'get_attraction_detail',
]) {
  if (!skillContent.includes(tool)) {
    throw new Error(`skills/tourna-travel/SKILL.md is missing documentation for tool: ${tool}`)
  }
}

// Public repository hygiene check: block dev/staging URLs, local paths, placeholder emails, private IPs, and secret prefixes
const FORBIDDEN_PATTERNS = [
  /https?:\/\/(?:[a-z0-9-]+-)?dev\.tourna\.io/i,
  /https?:\/\/(?:[a-z0-9-]+-)?staging\.tourna\.io/i,
  /https?:\/\/localhost(?::\d+)?/i,
  /example\.com/i,
  /\/Users\/|\/home\/|C:\\Users\\/,
  /\b(?:127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})\b/,
  /\b(?:sk-|ghp_|gho_|glpat-|AIza)[A-Za-z0-9_-]{16,}\b/,
]

function walkTextFiles(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === '.git' || entry === 'node_modules' || entry === 'assets') continue
    const full = path.join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) {
      walkTextFiles(full, files)
    } else if (st.isFile() && full !== path.join(root, 'scripts/verify-manifests.mjs')) {
      files.push(full)
    }
  }
  return files
}

for (const file of walkTextFiles(root)) {
  const rel = path.relative(root, file)
  const text = readFileSync(file, 'utf8')
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(text)) {
      throw new Error(`Sanitization check failed in ${rel}: matched forbidden pattern ${pattern}`)
    }
  }
}

console.log(`OK: All 8 manifests, 3 brand assets, SKILL.md, and sanitization checks passed (${EXPECTED_NAME}@${EXPECTED_VERSION} -> ${EXPECTED_URL})`)
