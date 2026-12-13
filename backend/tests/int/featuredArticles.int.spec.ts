// @vitest-environment node
// sharp and Payload's file handling are server code. Under jsdom, Buffers come from a
// different realm and file type detection can break, so this file runs in the node environment.
import type { Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// ─── Safety checks: run BEFORE the config is loaded ────────────────────────────
// vitest.setup.ts has loaded .env. This test writes to and deletes from the database,
// so it must only run against a local database; otherwise the file fails before any test starts.
const LOCAL_HOSTS = ['127.0.0.1', 'localhost']
const dbHost = (() => {
  try {
    return new URL(process.env.DATABASE_URL || '').hostname
  } catch {
    return ''
  }
})()
if (!LOCAL_HOSTS.includes(dbHost)) {
  throw new Error(
    `featuredArticles test aborted: DATABASE_URL is not local (host: "${dbHost || 'undefined'}"). ` +
      'This test creates and deletes records, so it only runs against 127.0.0.1 or localhost.',
  )
}

// S3 off: images are written to local disk (media/). storage.ts reads this value when the
// module loads, so the config is loaded below with a dynamic import, AFTER this line.
process.env.S3_BUCKET = ''

let payload: Payload

// Records created by the test: deleted in afterAll even if a test fails
const created = {
  articles: [] as number[],
  categoryId: undefined as number | undefined,
  mediaId: undefined as number | undefined,
}

// Per-run suffix so titles and slugs never collide
const runId = `${Date.now()}`

// The slug is set explicitly: the generated types mark it as required. Auto-generating it is
// handled by the hook in src/fields/slug.ts and is not what this test is about.
const toSlug = (text: string) => `${text}-${runId}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')

const articleData = (title: string, isFeatured: boolean) => ({
  title: `${title} ${runId}`,
  slug: toSlug(title),
  // Both have runtime defaults, but the generated types mark them as required
  publishedAt: new Date().toISOString(),
  publishedAt_tz: 'Europe/Warsaw' as const,
  category: created.categoryId!,
  readTimeMinutes: 5,
  shortDescription: 'Featured hook integration test',
  coverImage: created.mediaId!,
  isFeatured,
})

const publishArticle = async (title: string, isFeatured: boolean) => {
  const doc = await payload.create({
    collection: 'articles',
    data: { ...articleData(title, isFeatured), _status: 'published' },
  })
  created.articles.push(doc.id)
  return doc
}

const createDraftArticle = async (title: string, isFeatured: boolean) => {
  const doc = await payload.create({
    collection: 'articles',
    data: { ...articleData(title, isFeatured), _status: 'draft' },
    draft: true,
  })
  created.articles.push(doc.id)
  return doc
}

// Published state (main table) and latest version (may be a draft)
const getPublished = (id: number) => payload.findByID({ collection: 'articles', id, depth: 0 })
const getLatest = (id: number) =>
  payload.findByID({ collection: 'articles', id, depth: 0, draft: true })

describe('resetOtherFeaturedArticles', () => {
  beforeAll(async () => {
    const { default: config } = await import('@/payload.config')
    const { getPayload } = await import('payload')
    payload = await getPayload({ config: await config })

    // The hook unflags ALL other featured articles in the database. If the local database
    // already has real featured articles, stop so the test does not modify them.
    // count() has no draft option, so the latest versions (drafts) are checked with find().
    const featured = { isFeatured: { equals: true } }
    const [published, latest] = await Promise.all([
      payload.count({ collection: 'articles', where: featured }),
      payload.find({ collection: 'articles', where: featured, draft: true, depth: 0, limit: 1 }),
    ])
    if (published.totalDocs > 0 || latest.totalDocs > 0) {
      throw new Error(
        'featuredArticles test aborted: the database already has featured articles. ' +
          'The test would unflag them, so unflag them first or use an empty database.',
      )
    }

    const category = await payload.create({
      collection: 'categories',
      data: { name: `Featured test ${runId}`, slug: toSlug('featured-test') },
    })
    created.categoryId = category.id

    // 16x16 PNG generated inside the test
    const png = await sharp({
      create: { width: 16, height: 16, channels: 3, background: { r: 0, g: 120, b: 200 } },
    })
      .png()
      .toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: { alt: 'Featured test image' },
      file: { data: png, mimetype: 'image/png', name: `featured-test-${runId}.png`, size: png.length },
    })
    created.mediaId = media.id
    // Loading Payload (incl. the dev schema push) alone can take ~10 s, vitest's default limit
  }, 60_000)

  afterAll(async () => {
    if (!payload) return

    // Each step is separate, so one failure does not skip the rest. Articles go first
    // (they reference the category and image); deleting an article also deletes its versions.
    const cleanup: Array<[string, () => Promise<unknown>]> = [
      [
        'articles',
        async () => {
          if (created.articles.length === 0) return
          await payload.delete({
            collection: 'articles',
            where: { id: { in: created.articles } },
          })
        },
      ],
      [
        'category',
        async () => {
          if (created.categoryId) {
            await payload.delete({ collection: 'categories', id: created.categoryId })
          }
        },
      ],
      [
        'image',
        async () => {
          if (created.mediaId) await payload.delete({ collection: 'media', id: created.mediaId })
        },
      ],
    ]
    for (const [name, run] of cleanup) {
      try {
        await run()
      } catch (error) {
        console.error(`featuredArticles cleanup failed (${name}):`, error)
      }
    }

    await payload.destroy()
  })

  it('unflags A when B is published as featured', async () => {
    const a = await publishArticle('Scenario1 A', true)
    expect((await getPublished(a.id)).isFeatured).toBe(true)

    const b = await publishArticle('Scenario1 B', true)

    expect((await getPublished(a.id)).isFeatured).toBe(false)
    expect((await getPublished(b.id)).isFeatured).toBe(true)
  })

  it('does not publish A’s pending draft; unflags A in both published state and draft', async () => {
    const a = await publishArticle('Scenario2 A', true)
    const publishedTitle = a.title

    // Pending draft on A: only the title changes, the flag is still true in the draft
    const draftTitle = `Scenario2 A draft ${runId}`
    await payload.update({
      collection: 'articles',
      id: a.id,
      data: { title: draftTitle },
      draft: true,
    })
    const latestBefore = await getLatest(a.id)
    expect(latestBefore._status).toBe('draft')
    expect(latestBefore.isFeatured).toBe(true)

    await publishArticle('Scenario2 B', true)

    // Published state: content unchanged (draft not published), flag cleared
    const published = await getPublished(a.id)
    expect(published.title).toBe(publishedTitle)
    expect(published._status).toBe('published')
    expect(published.isFeatured).toBe(false)

    // Draft: still a draft, content kept, flag cleared
    const latest = await getLatest(a.id)
    expect(latest._status).toBe('draft')
    expect(latest.title).toBe(draftTitle)
    expect(latest.isFeatured).toBe(false)
  })

  it('a draft-only save does not change the featured article', async () => {
    const featured = await publishArticle('Scenario3 featured', true)

    // New, never-published draft flagged as featured
    const draftOnly = await createDraftArticle('Scenario3 new draft', true)

    // A published, non-featured article gets the flag turned on in a draft
    const other = await publishArticle('Scenario3 other', false)
    await payload.update({
      collection: 'articles',
      id: other.id,
      data: { isFeatured: true },
      draft: true,
    })

    // The published featured article is unchanged
    expect((await getPublished(featured.id)).isFeatured).toBe(true)
    expect((await getLatest(featured.id)).isFeatured).toBe(true)

    // The drafts were left alone; they are not featured in the published state
    expect((await getLatest(draftOnly.id)).isFeatured).toBe(true)
    expect((await getLatest(other.id)).isFeatured).toBe(true)
    expect((await getPublished(other.id)).isFeatured).toBe(false)
  })
})
