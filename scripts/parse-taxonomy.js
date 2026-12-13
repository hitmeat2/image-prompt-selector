import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')

const DEFAULT_VAULT_TAXONOMY =
  'C:\\Users\\ronni\\Documents\\RCB\\AI & Engineering\\Hermes\\projects\\Image-Prompt-Selector\\Taxonomy Details.md'
const LOCAL_TAXONOMY = path.join(projectRoot, 'Taxonomy Details.md')
const DEFAULT_OUTPUT = path.join(projectRoot, 'src', 'data', 'seed-taxonomy.json')

const CATEGORY_ACCENTS = {
  'Action / Motion': 'emerald',
  'Camera / Technique': 'sky',
  'Color Palette': 'amber',
  'Environment': 'teal',
  'Lighting': 'fuchsia',
  'Material / Texture': 'orange',
  'Mood / Atmosphere': 'violet',
  'Prop / Accessory': 'cyan',
  'Reference / Inspiration': 'rose',
  'Rendering / Technical': 'indigo',
  'Style / Genre': 'yellow',
  'Subject / Object': 'blue',
  'Texture': 'lime',
  'Wardrobe': 'pink',
}

function getArg(flag) {
  const idx = process.argv.indexOf(flag)
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1]
  }
  return null
}

function normalizeText(value) {
  return value
    .replace(/\u2011/g, '-')
    .replace(/[\u202f\u00a0]/g, ' ')
    .replace(/^\*\*|\*\*$/g, '')
    .trim()
}

function slugify(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/['’‘"“”]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function resolveInputPath() {
  const argPath = getArg('--input')
  if (argPath) return path.resolve(argPath)
  if (fs.existsSync(DEFAULT_VAULT_TAXONOMY)) return DEFAULT_VAULT_TAXONOMY
  if (fs.existsSync(LOCAL_TAXONOMY)) return LOCAL_TAXONOMY
  throw new Error(
    `Could not find Taxonomy Details.md at:\n  - ${DEFAULT_VAULT_TAXONOMY}\n  - ${LOCAL_TAXONOMY}\nPass --input <path> explicitly.`,
  )
}

function parseMarkdownTable(markdown) {
  const lines = markdown.split(/\r?\n/)
  const categoryMap = new Map()
  const terms = []
  const usedTermIds = new Set()

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line.startsWith('|')) continue
    if (/^\|\s*#\s*\|/i.test(line)) continue
    if (/^\|\s*-+\s*\|/.test(line)) continue

    const cells = line
      .slice(1, line.endsWith('|') ? -1 : undefined)
      .split('|')
      .map((cell) => cell.trim())

    if (cells.length < 4) continue

    const index = Number.parseInt(cells[0], 10)
    if (Number.isNaN(index)) continue

    const descriptor = normalizeText(cells[1])
    const categoryName = normalizeText(cells[2])
    const definition = normalizeText(cells[3])

    const categorySlug = slugify(categoryName)
    if (!categoryMap.has(categoryName)) {
      categoryMap.set(categoryName, {
        id: categorySlug,
        name: categoryName,
        slug: categorySlug,
        count: 0,
        accent: CATEGORY_ACCENTS[categoryName] ?? 'slate',
        isCustom: false,
      })
    }

    const catEntry = categoryMap.get(categoryName)
    catEntry.count += 1

    let termId = `${categorySlug}--${slugify(descriptor)}`
    if (usedTermIds.has(termId)) {
      termId = `${termId}-${index}`
    }
    usedTermIds.add(termId)

    terms.push({
      id: termId,
      index,
      descriptor,
      categoryId: categorySlug,
      category: categoryName,
      definition,
      isCustom: false,
    })
  }

  return {
    categories: Array.from(categoryMap.values()),
    terms,
  }
}

function main() {
  const inputPath = resolveInputPath()
  const outputPath = path.resolve(getArg('--output') ?? DEFAULT_OUTPUT)

  const markdown = fs.readFileSync(inputPath, 'utf8')
  const { categories, terms } = parseMarkdownTable(markdown)

  if (terms.length === 0) {
    throw new Error(`No taxonomy rows parsed from ${inputPath}`)
  }

  const payload = {
    version: '1.0.0',
    source: path.basename(inputPath),
    generatedAt: new Date().toISOString(),
    totalCategories: categories.length,
    totalTerms: terms.length,
    categories,
    terms,
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')

  console.log(
    `Parsed ${payload.totalTerms} terms across ${payload.totalCategories} categories -> ${path.relative(projectRoot, outputPath)}`,
  )
}

main()
