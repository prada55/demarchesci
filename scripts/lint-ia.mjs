#!/usr/bin/env node
// Détecte les « 20 signes qu'un site a été fait par l'IA » (voir docs/design.md).
// Usage : node scripts/lint-ia.mjs [dossiers…]   (par défaut : src, public, index.html)
// Ajouter « ia-ok » en commentaire sur une ligne pour accepter volontairement un signe.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, extname } from 'node:path'

const EXT = new Set(['.html', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.md', '.mdx'])
const SKIP = new Set(['node_modules', 'dist', 'build', '.git', '.next', 'coverage'])
const CODE = /\.(css|scss)$/
const isComment = (l) => /^\s*(\/\/|\/\*|\*|<!--)/.test(l)

// [n°, nom, regex, filtre optionnel (fichier, ligne) => bool]
const RULES = [
  [1, 'Flèche dans un bouton/lien', /(→|&rarr;|ArrowRight|ChevronRight|->\s*<\/(a|button|Link)>)/, (f, l) => !isComment(l)],
  [2, 'Point médian entre les mots', /\S\s[·•]\s\S|&middot;|\\u00b7/, (f, l) => !isComment(l)],
  [3, 'Surtitre (majuscules espacées)', /(text-transform:\s*uppercase|\buppercase\b.*tracking|tracking-\[?0?\.?\d|letter-spacing:\s*0?\.\d+em|eyebrow|kicker|overline)/i],
  [4, 'Fond crème', /#(f[5-9a-f]f[0-5]e[0-9a-f]|faf[5-9]f[0-5]|fdf[6-9]f[0-3]|f[4-9]efe[0-9a-f]|fff[8-9a-f]e[0-9a-f])\b|\b(cream|crème|beige|ivory|stone-50|amber-50)\b/i],
  [5, 'Mot isolé en italique', /<(em|i)>\s*[\wÀ-ÿ'-]+\s*<\/(em|i)>|font-style:\s*italic|\bitalic\b/],
  [6, 'Icône étincelle', /(✦|✨|✧|⭐|\bSparkles?\b|\bWand\b|\bStars\b)/],
  [7, 'Tout en cartes', /className=["'`][^"'`]*\b(card|rounded-(xl|2xl|3xl))\b[^"'`]*\bborder\b/],
  [8, 'Le mot « simple »', /\b(simple|simplement|simplicité|simplifiez|effortless|simple\.)\b/i, (f, l) => !CODE.test(f) && !isComment(l)],
  [9, 'Section numérotée', />\s*0[1-9]\s*[<.·—–-]|["'`]0[1-9]["'`]/],
  [10, 'Rond vert qui clignote', /(animate-ping|animate-pulse|(@keyframes\s+|animation(-name)?:[^;]*\b)(pulse|blink|ping)\b|\b(en ligne|online|live|opérationnel)\b.*(dot|●))/i],
  [11, 'Halo flou', /(blur-(2xl|3xl)|filter:\s*blur\(\s*[2-9]\d|radial-gradient|\bglow\b|\bblob\b|\bhalo\b)/i],
  [12, 'Police Instrument Serif / serif à la mode', /(Instrument\s*Serif|Fraunces|Playfair|DM\s*Serif|Newsreader|Cormorant|font-serif)/i],
  [13, 'Bordure colorée à gauche', /(border-left:\s*[2-9]px|border-l-[2-8]\b|border-inline-start:\s*[2-9]px)/],
  [14, 'Trois blocs avec icônes', /(grid-cols-3|repeat\(\s*3\s*,|md:grid-cols-3|lg:grid-cols-3)/],
  [15, 'Pastille en haut', /\b(Nouveau|New|Beta|Bêta)\b\s*<\/span>|\bv\d+\.\d+\s+(est là|is (here|live|out))/i, (f, l) => !isComment(l)],
  [16, 'Le mot « vrai »', /\b(vrai|vraie|vrais|vraies|vraiment|real results|real teams)\b/i, (f, l) => !CODE.test(f) && !isComment(l)],
  [17, 'Chiffre marketing (à sourcer)', /(\b99[.,]9+\s?%|\b\d{1,3}[  .,]?\d{3}\+|\b\d+k\+|\b4[.,][5-9]\s?\/\s?5|\b10x\b)/i, (f, l) => !isComment(l)],
  [18, 'Phrase de deux mots', />\s*([A-ZÀ-Ý][\wÀ-ÿ'’-]*\s[\wÀ-ÿ'’-]+\.\s+){1,}[A-ZÀ-Ý][\wÀ-ÿ'’-]*\s[\wÀ-ÿ'’-]+\.\s*</],
  [19, 'Apparition au scroll', /(IntersectionObserver|whileInView|data-aos|\bAOS\b|ScrollTrigger|useInView|scroll-reveal|\breveal\b|fade-?in-?up)/i],
  [20, 'Effet pixel', /(\bpixel(ated|-grid|Grid)?\b|image-rendering:\s*pixelated|\bmosaic\b)/i],
]

function walk(p, out) {
  if (!existsSync(p)) return out
  const s = statSync(p)
  if (s.isDirectory()) { for (const e of readdirSync(p)) if (!SKIP.has(e)) walk(join(p, e), out) }
  else if (EXT.has(extname(p))) out.push(p)
  return out
}

const targets = process.argv.slice(2)
const files = (targets.length ? targets : ['src', 'public', 'index.html']).flatMap((t) => walk(t, []))
const hits = new Map()
for (const f of files) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (line.includes('ia-ok') || line.length > 400) return
    for (const [n, name, re, keep] of RULES) {
      if (re.test(line) && (!keep || keep(f, line))) {
        if (!hits.has(n)) hits.set(n, { name, items: [] })
        hits.get(n).items.push(`${f}:${i + 1}  ${line.trim().slice(0, 110)}`)
      }
    }
  })
}

if (!hits.size) { console.log(`✓ Aucun des 20 signes détecté (${files.length} fichiers).`); process.exit(0) }
let total = 0
for (const n of [...hits.keys()].sort((a, b) => a - b)) {
  const { name, items } = hits.get(n)
  total += items.length
  console.log(`\n#${n} ${name} — ${items.length}`)
  for (const it of items.slice(0, 8)) console.log('   ' + it)
  if (items.length > 8) console.log(`   … et ${items.length - 8} autres`)
}
console.log(`\n${hits.size}/20 signes, ${total} occurrences dans ${files.length} fichiers. Voir docs/design.md.`)
process.exit(1)
