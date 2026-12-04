import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { imageProblems, validateArticle, validateBodyImages, validateClassifieds, validateHoroscope } from './validators'

// A fake public/ and two fake lists: the tests do not depend on the real images, sections and bylines of the newspaper.
const references = {
  publicDir: fileURLToPath(new URL('./fixtures/public', import.meta.url)),
  sections: ['cronaca', 'tech'],
  bylines: ['Ada Prova', 'Ugo Esempio'],
}

const complete = {
  title: 'Titolo',
  description: 'Descrizione',
  date: '2026-03-20',
  image: '/images/foto.png',
  sezione: 'tech',
  firma: 'Ada Prova',
}

describe('validateArticle', () => {
  it('accepts an article with all the required fields', () => {
    expect(validateArticle(complete, references)).toEqual([])
  })

  it('reports every missing required field', () => {
    expect(validateArticle({}, references)).toEqual([
      'title: campo mancante',
      'description: campo mancante',
      'date: campo mancante',
      'image: campo mancante',
      'sezione: campo mancante',
      'firma: campo mancante',
    ])
  })

  it.each(['20/03/2026', '2026-3-20', '2026-02-30', '2026-13-01', '2026-03-20T10:00:00Z'])('rejects the date %s', (date) => {
    expect(validateArticle({ ...complete, date }, references))
      .toEqual([`date: "${date}" non è una data nel formato AAAA-MM-GG`])
  })

  // Without quotes YAML reads a moment in time, not the text as written.
  it('requires the date in quotes', () => {
    expect(validateArticle({ ...complete, date: new Date('2026-03-20') }, references))
      .toEqual(['date: va scritta tra virgolette, come "2026-03-20"'])
  })

  it('rejects a section that is not in the list', () => {
    expect(validateArticle({ ...complete, sezione: 'tecnologia' }, references))
      .toEqual(['sezione: "tecnologia" non è nell’elenco delle Sezioni (cronaca, tech)'])
  })

  it('rejects a byline that is not in the newsroom', () => {
    expect(validateArticle({ ...complete, firma: 'Ada Provetta' }, references))
      .toEqual(['firma: "Ada Provetta" non fa parte della Redazione in content/pages/about.yml (Ada Prova, Ugo Esempio)'])
  })

  // An article has one section and one byline: a list of one item does not count as text.
  it.each(['title', 'description', 'image', 'sezione', 'firma'] as const)('requires text in the field %s', (field) => {
    expect(validateArticle({ ...complete, [field]: [complete[field]] }, references))
      .toEqual([`${field}: deve essere un testo`])
  })

  it('rejects a list in place of the date', () => {
    expect(validateArticle({ ...complete, date: ['2026-03-20'] }, references))
      .toEqual(['date: "["2026-03-20"]" non è una data nel formato AAAA-MM-GG'])
  })

  it('lists all the problems of an article together', () => {
    expect(validateArticle({ ...complete, title: '', sezione: 'sport', firma: 'Nessuno' }, references))
      .toHaveLength(3)
  })

  it('reports an article without an image', () => {
    expect(validateArticle({ ...complete, image: undefined }, references)).toEqual(['image: campo mancante'])
  })

  it('reports an article with an image that does not exist', () => {
    expect(validateArticle({ ...complete, image: '/images/non-esiste.png' }, references))
      .toEqual(['image: il file public/images/non-esiste.png non esiste'])
  })

  it('rejects a folder in place of the image', () => {
    expect(validateArticle({ ...complete, image: '/images' }, references))
      .toEqual(['image: il file public/images non esiste'])
  })

  it('requires a path inside public/ that starts with /', () => {
    expect(validateArticle({ ...complete, image: 'images/foto.png' }, references))
      .toEqual(['image: deve essere un percorso che inizia con /, come /images/foto.png'])
  })

  it('rejects a file outside public/', () => {
    expect(validateArticle({ ...complete, image: '/../fuori.png' }, references))
      .toEqual(['image: il percorso /../fuori.png esce da public/'])
  })
})

describe('imageProblems', () => {
  const { publicDir } = references
  const ALLOWED = 'sono ammessi JPEG, PNG e WebP'

  it.each(['foto.jpg', 'foto.png', 'foto.webp', 'larga-2000.png', 'ruotata-larga-8.jpg'])('accepts %s', (file) => {
    expect(imageProblems(`/images/${file}`, publicDir)).toEqual([])
  })

  // The format is read from the content: the file name does not count.
  it.each([
    ['heic-rinominato.jpg', 'è un file HEIC'],
    ['foto.gif', 'è un file GIF'],
    ['non-una-foto.jpg', 'non è un’immagine riconosciuta'],
  ])('rejects %s', (file, problem) => {
    expect(imageProblems(`/images/${file}`, publicDir))
      .toEqual([`il file public/images/${file} ${problem}: ${ALLOWED}`])
  })

  // In a photo rotated by its EXIF orientation, the width that counts is the one seen.
  it.each(['larga-2001.png', 'ruotata-larga-2001.jpg'])('rejects %s, wider than 2000 px', (file) => {
    expect(imageProblems(`/images/${file}`, publicDir))
      .toEqual([`il file public/images/${file} è largo 2001 px: il massimo è 2000 px`])
  })

  describe('with the weight', () => {
    let folder: string

    // The heavy files are created here, not to keep them in the repo: a real image followed by zeros.
    const writeImage = (file: string, fixture: string, bytes: number) => {
      const image = readFileSync(join(publicDir, 'images', fixture))
      writeFileSync(join(folder, 'images', file), Buffer.concat([image, Buffer.alloc(bytes - image.length)]))
    }

    beforeAll(() => {
      folder = mkdtempSync(join(tmpdir(), 'immagini-'))
      mkdirSync(join(folder, 'images'))
      writeImage('al-limite.png', 'foto.png', 1_000_000)
      writeImage('pesante.png', 'foto.png', 1_000_001)
      writeImage('larga-e-pesante.png', 'larga-2001.png', 2_500_000)
    })

    afterAll(() => rmSync(folder, { recursive: true, force: true }))

    it('accepts a file of exactly 1 MB', () => {
      expect(imageProblems('/images/al-limite.png', folder)).toEqual([])
    })

    it('rejects one byte more', () => {
      expect(imageProblems('/images/pesante.png', folder))
        .toEqual(['il file public/images/pesante.png pesa 1001 KB: il massimo è 1000 KB'])
    })

    it('lists all the problems of an image together', () => {
      expect(imageProblems('/images/larga-e-pesante.png', folder)).toEqual([
        'il file public/images/larga-e-pesante.png pesa 2500 KB: il massimo è 1000 KB',
        'il file public/images/larga-e-pesante.png è largo 2001 px: il massimo è 2000 px',
      ])
    })
  })

  it('shows up among the problems of the article', () => {
    expect(validateArticle({ ...complete, image: '/images/foto.gif' }, references))
      .toEqual([`image: il file public/images/foto.gif è un file GIF: ${ALLOWED}`])
  })
})

describe('validateBodyImages', () => {
  const { publicDir } = references
  const problemsOf = (markdown: string) => validateBodyImages(markdown, publicDir)
  const tooWideProblem = (address: string) =>
    `testo, immagine ${address}: il file public${address} è largo 2001 px: il massimo è 2000 px`

  it('accepts a text without images or with images within the limits', async () => {
    expect(await problemsOf('Solo parole, e un [link](https://example.com/foto.png).')).toEqual([])
    expect(await problemsOf('![Una foto](/images/foto.jpg "Titolo")')).toEqual([])
  })

  // Every form the site turns into an image must be checked.
  it.each([
    ['in Markdown', 'Prima. ![Una foto](/images/larga-2001.png) Dopo.'],
    ['by reference', '![Una foto][foto]\n\n[foto]: /images/larga-2001.png'],
    ['in a footnote', 'Testo[^1]\n\n[^1]: ![Una foto](/images/larga-2001.png)'],
    ['in a list, inside a link', '- [![Una foto](/images/larga-2001.png)](/news)'],
    ['in HTML', '<img alt="Una foto" src="/images/larga-2001.png">'],
    ['in HTML, with a > in an attribute', '<img alt="a > b" src="/images/larga-2001.png">'],
    ['in a srcset', '<img src="/images/foto.jpg" srcset="/images/larga-2001.png 2x">'],
    ['in a <picture>', '<picture><source srcset="/images/larga-2001.png"><img src="/images/foto.jpg"></picture>'],
    ['with the one-line MDC syntax', 'Ecco :img{src="/images/larga-2001.png"} qui.'],
    ['with an MDC block', '::prose-img\n---\nsrc: /images/larga-2001.png\n---\n::'],
    ['with <NuxtImg>', '<NuxtImg src="/images/larga-2001.png"></NuxtImg>'],
  ])('checks an image %s', async (_form, markdown) => {
    expect(await problemsOf(markdown)).toEqual([tooWideProblem('/images/larga-2001.png')])
  })

  // The Netlify CDN rejects an external address: on the site the image would not show.
  it('rejects an image with an external address', async () => {
    expect(await problemsOf('![Una foto](https://example.com/foto.png)')).toEqual([
      'testo, immagine https://example.com/foto.png: deve essere un percorso che inizia con /, come /images/foto.png',
    ])
  })

  it('lists the problems of all the images', async () => {
    expect(await problemsOf('![a](/images/larga-2001.png)\n\n![b](/images/non-esiste.png)')).toEqual([
      tooWideProblem('/images/larga-2001.png'),
      'testo, immagine /images/non-esiste.png: il file public/images/non-esiste.png non esiste',
    ])
  })

  it.each([
    ['shown as code', '```md\n![a](https://example.com/a.png)\n```\n\nOppure `<img src="/x.png">`.'],
    ['inside a comment', '<!-- <img src="https://example.com/a.png"> -->'],
  ])('ignores an image %s', async (_form, markdown) => {
    expect(await problemsOf(markdown)).toEqual([])
  })

  it('does not take the source of a video for an image', async () => {
    expect(await problemsOf('<video controls><source src="/video/prova.mp4"></video>')).toEqual([])
  })
})

describe('validateHoroscope', () => {
  const signs = Array.from({ length: 12 }, (_, index) => `Segno ${index + 1}`)
  const valid = { segni: signs, previsioni: ['Prima.', 'Seconda.'] }
  const withSigns = (segni: unknown) => validateHoroscope({ ...valid, segni })
  const withPredictions = (previsioni: unknown) => validateHoroscope({ ...valid, previsioni })

  it('accepts twelve signs and some predictions', () => {
    expect(validateHoroscope(valid)).toEqual([])
  })

  // That is how the box is turned off. YAML reads `previsioni:` with no entries as null.
  it.each([[[]], [null]])('accepts an empty list of predictions (%j)', (previsioni) => {
    expect(withPredictions(previsioni)).toEqual([])
  })

  it('reports the two missing fields', () => {
    expect(validateHoroscope({})).toEqual(['segni: campo mancante', 'previsioni: campo mancante'])
  })

  it('rejects a text in place of a list', () => {
    expect(withPredictions('Prima.')).toEqual(['previsioni: deve essere una lista'])
  })

  it.each([11, 13])('rejects %i signs', (count) => {
    expect(withSigns(Array.from({ length: count }, (_, index) => `Segno ${index}`)))
      .toEqual([`segni: devono essere 12, sono ${count}`])
  })

  it('rejects a repeated sign', () => {
    expect(withSigns([...signs.slice(1), signs[1]])).toEqual(['segni: "Segno 2" è ripetuto'])
  })

  it('rejects a repeated prediction', () => {
    expect(withPredictions(['Prima.', 'Prima.'])).toEqual(['previsioni: "Prima." è ripetuto'])
  })

  it.each(['', '   ', 7, null])('rejects an entry that is not a text (%j)', (entry) => {
    expect(withPredictions(['Prima.', entry])).toEqual(['previsioni: la voce 2 deve essere un testo non vuoto'])
  })

  it('accepts a prediction of 200 characters and rejects one more', () => {
    expect(withPredictions(['è'.repeat(200)])).toEqual([])
    expect(withPredictions(['è'.repeat(201)])).toEqual(['previsioni: la voce 1 è lunga 201 caratteri: il massimo è 200'])
  })
})

describe('validateClassifieds', () => {
  const entry = (index: number) => ({ nome: `Ditta ${index}`, slogan: 'Slogan.', immagine: '/images/foto.png' })
  const ten = Array.from({ length: 10 }, (_, index) => entry(index + 1))
  const validate = (inserzioni: unknown) => validateClassifieds({ inserzioni }, references.publicDir)
  // The first of ten valid entries, with some fields replaced.
  const withFirst = (fields: Record<string, unknown>) => validate([{ ...ten[0], ...fields }, ...ten.slice(1)])

  it('accepts ten classifieds', () => {
    expect(validate(ten)).toEqual([])
  })

  it('reports the missing list', () => {
    expect(validateClassifieds({}, references.publicDir)).toEqual(['inserzioni: campo mancante'])
  })

  it('rejects a text in place of the list', () => {
    expect(validate('Ditta')).toEqual(['inserzioni: deve essere una lista'])
  })

  it('rejects nine classifieds', () => {
    expect(validate(ten.slice(1))).toEqual(['inserzioni: devono essere almeno 10, sono 9'])
  })

  it('reports an entry without fields', () => {
    expect(validate([null, ...ten.slice(1)])).toEqual([
      'inserzioni: voce 1, nome: deve essere un testo non vuoto',
      'inserzioni: voce 1, slogan: deve essere un testo non vuoto',
      'inserzioni: voce 1, immagine: deve essere un testo non vuoto',
    ])
  })

  it.each([['nome', 40], ['slogan', 90]])('accepts a %s of %i characters and rejects one more', (field, max) => {
    expect(withFirst({ [field]: 'è'.repeat(max) })).toEqual([])
    expect(withFirst({ [field]: 'è'.repeat(max + 1) }))
      .toEqual([`inserzioni: voce 1, ${field}: è lungo ${max + 1} caratteri: il massimo è ${max}`])
  })

  it('rejects a repeated name', () => {
    expect(withFirst({ nome: 'Ditta 2' })).toEqual(['inserzioni: il nome "Ditta 2" è ripetuto'])
  })

  it('checks the image as the other images of the site', () => {
    expect(withFirst({ immagine: '/images/manca.png' }))
      .toEqual(['inserzioni: voce 1, immagine: il file public/images/manca.png non esiste'])
  })
})
