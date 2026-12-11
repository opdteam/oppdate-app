import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { db, schema } from '../db'
import { eq, and, gte, lte, ilike, or, sql, desc, asc } from 'drizzle-orm'
import { ok, created, notFound, badRequest } from '../utils/response'
import { requireRole, requireAuth } from '../middleware/auth'
import { triggerEligibilityGeneration } from './eligibility'
import { tavilySearch } from '../utils/search'
import Anthropic from '@anthropic-ai/sdk'


const listQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  type: z.string().optional(),
  region: z.string().optional(),
  country: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  eligibilityLevel: z.string().optional(),
  search: z.string().optional(),
  featured: z.coerce.boolean().optional(),
  pinned: z.coerce.boolean().optional(),
  sortBy: z.enum(['deadline', 'createdAt', 'viewCount']).default('deadline'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  deadlineAfter: z.string().optional(),
  deadlineBefore: z.string().optional(),
  minFee: z.coerce.number().optional(),
  maxFee: z.coerce.number().optional(),
  minAwardUsd: z.coerce.number().optional(),
})

const createOpportunitySchema = z.object({
  title: z.string().min(1).max(500),
  type: z.string().min(1).max(100),
  institution: z.string().min(1).max(500),
  country: z.string().min(1).max(100),
  region: z.string().min(1).max(100),
  summary: z.string().min(1),
  description: z.string().default(''),
  whoItsFor: z.string().min(1),
  whatIsOffered: z.string().min(1),
  eligibilityCriteria: z.array(z.any()).default([]),
  requiredDocuments: z.array(z.any()).default([]),
  fieldOfStudy: z.string().max(255).optional(),
  eligibilityLevel: z.string().max(100).optional(),
  awardValueUsd: z.number().int().positive().optional().nullable(),
  awardLabel: z.string().max(255).optional().nullable(),
  deadline: z.string().datetime().optional().nullable(),
  applicationOpenDate: z.string().datetime().optional(),
  oppdateServiceFeeUsd: z.number().int().min(0).default(0),
  institutionFeeUsd: z.number().int().min(0).default(0),
  postSubmissionMessage: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived', 'expired']).default('draft'),
  featured: z.boolean().default(false),
  pinned: z.boolean().default(false),
  institutionLogoUrl: z.string().url().optional().nullable(),
  sourceUrl: z.string().url().optional().nullable(),
  tags: z.array(z.string()).default([]),
  oppDateApply: z.boolean().optional(),
  showBadge: z.boolean().optional(),
  applyDisabledNote: z.string().nullable().optional(),
  complianceCategory: z.enum(['A', 'B']).nullable().optional(),
  institutionCode: z.string().max(3).nullable().optional(),
  autoArchive: z.boolean().optional(),
})

function makeAnthropicClient(apiKey: string): Anthropic {
  const workspaceId = process.env.ANTHROPIC_WORKSPACE_ID
  return new Anthropic({
    apiKey,
    ...(workspaceId ? { defaultHeaders: { 'anthropic-workspace-id': workspaceId } } : {}),
  })
}

async function generateDescription(oppId: string, title: string, institution: string, country: string) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return

  try {
    const webResults = await tavilySearch(`${title} ${institution} ${country} official programme details`, 4)
    const webContext = webResults.length > 0
      ? webResults.map((r, i) => `[${i + 1}] ${r.title} (${r.url})\n${r.content.slice(0, 500)}`).join('\n\n')
      : ''

    const anthropic = makeAnthropicClient(apiKey)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 20_000)

    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 600,
      messages: [{ role: 'user', content: `Write a concise 2-3 paragraph description/about section for this opportunity listing on an international opportunities platform.

Title: ${title}
Institution: ${institution}
Country: ${country}
${webContext ? `\nWeb research:\n${webContext}` : ''}

Rules:
- Write in third person, informative tone.
- Focus on what the opportunity is, who it is for, and what it offers.
- Do not use emojis, decorative formatting, or marketing language.
- Do not include application deadlines or fee information.
- Return ONLY the description text, no headings or labels.` }],
    }, { signal: controller.signal as any })
    clearTimeout(timeout)

    const text = response.content.find(b => b.type === 'text')?.text?.trim()
    if (text) {
      await db
        .update(schema.opportunities)
        .set({ description: text, updatedAt: new Date() })
        .where(and(eq(schema.opportunities.id, oppId), eq(schema.opportunities.description, '')))
    }
  } catch (err) {
    console.log('description generation failed: ' + (err instanceof Error ? err.message : String(err)))
  }
}

export async function opportunityRoutes(server: FastifyInstance) {
  // GET /api/v1/opportunities
  server.get('/', { config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async (request, reply) => {
    const query = listQuerySchema.safeParse(request.query)
    if (!query.success) return badRequest(reply, query.error.errors[0].message)

    const {
      page, limit, type, region, country, fieldOfStudy, eligibilityLevel,
      search, featured, pinned, sortBy, sortOrder,
      deadlineAfter, deadlineBefore, minFee, maxFee, minAwardUsd,
    } = query.data

    const offset = (page - 1) * limit

    const conditions = [eq(schema.opportunities.status, 'published')]

    if (type) conditions.push(eq(schema.opportunities.type, type as any))
    if (region) conditions.push(ilike(schema.opportunities.region, `%${region}%`))
    if (country) conditions.push(ilike(schema.opportunities.country, `%${country}%`))
    if (fieldOfStudy) conditions.push(ilike(schema.opportunities.fieldOfStudy, `%${fieldOfStudy}%`))
    if (eligibilityLevel) conditions.push(ilike(schema.opportunities.eligibilityLevel, `%${eligibilityLevel}%`))
    if (featured !== undefined) conditions.push(eq(schema.opportunities.featured, featured))
    if (pinned !== undefined) conditions.push(eq(schema.opportunities.pinned, pinned))
    if (deadlineAfter) conditions.push(gte(schema.opportunities.deadline, new Date(deadlineAfter)))
    if (deadlineBefore) conditions.push(lte(schema.opportunities.deadline, new Date(deadlineBefore)))
    if (minFee !== undefined) conditions.push(gte(schema.opportunities.oppdateServiceFeeUsd, minFee))
    if (maxFee !== undefined) conditions.push(lte(schema.opportunities.oppdateServiceFeeUsd, maxFee))
    if (minAwardUsd !== undefined) conditions.push(gte(schema.opportunities.awardValueUsd, minAwardUsd))

    if (search) {
      // pg_trgm fuzzy search -- matches partial words and typos
      // Falls back to ILIKE for very short queries where trigram matching is weak
      if (search.length >= 3) {
        conditions.push(
          sql`(
            ${schema.opportunities.title} % ${search}::text
            OR ${schema.opportunities.institution} % ${search}::text
            OR word_similarity(${search}::text, ${schema.opportunities.title}) > 0.3
            OR word_similarity(${search}::text, ${schema.opportunities.institution}) > 0.3
            OR ${schema.opportunities.title} ILIKE ${'%' + search + '%'}
            OR ${schema.opportunities.institution} ILIKE ${'%' + search + '%'}
            OR ${schema.opportunities.summary} ILIKE ${'%' + search + '%'}
          )`
        )
      } else {
        conditions.push(
          or(
            ilike(schema.opportunities.title, `%${search}%`),
            ilike(schema.opportunities.institution, `%${search}%`),
            ilike(schema.opportunities.summary, `%${search}%`),
          )!
        )
      }
    }

    // When searching with pg_trgm, sort by relevance first unless user explicitly chose another sort
    const useRelevanceSort = search && search.length >= 3 && sortBy === 'deadline'

    const orderBy = useRelevanceSort
      ? sql`greatest(
          similarity(${schema.opportunities.title}, ${search}::text),
          similarity(${schema.opportunities.institution}, ${search}::text)
        ) DESC`
      : sortOrder === 'asc'
        ? asc(schema.opportunities[sortBy as keyof typeof schema.opportunities] as any)
        : desc(schema.opportunities[sortBy as keyof typeof schema.opportunities] as any)

    const [opportunities, [{ count }]] = await Promise.all([
      db
        .select({
          id: schema.opportunities.id,
          title: schema.opportunities.title,
          slug: schema.opportunities.slug,
          type: schema.opportunities.type,
          institution: schema.opportunities.institution,
          country: schema.opportunities.country,
          region: schema.opportunities.region,
          summary: schema.opportunities.summary,
          deadline: schema.opportunities.deadline,
          oppdateServiceFeeUsd: schema.opportunities.oppdateServiceFeeUsd,
          institutionFeeUsd: schema.opportunities.institutionFeeUsd,
          awardValueUsd: schema.opportunities.awardValueUsd,
          awardLabel: schema.opportunities.awardLabel,
          institutionLogoUrl: schema.opportunities.institutionLogoUrl,
          tags: schema.opportunities.tags,
          featured: schema.opportunities.featured,
          pinned: schema.opportunities.pinned,
          oppDateApply: schema.opportunities.oppDateApply,
          showBadge: schema.opportunities.showBadge,
          applyDisabledNote: schema.opportunities.applyDisabledNote,
          sourceUrl: schema.opportunities.sourceUrl,
        })
        .from(schema.opportunities)
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.opportunities)
        .where(and(...conditions)),
    ])

    // Gate all listings behind Premium - free users see only locked skeletons
    let isPremium = false
    try {
      await request.jwtVerify()
      const payload = request.user as { id: string }
      const [u] = await db
        .select({ isPremium: schema.users.isPremium })
        .from(schema.users)
        .where(eq(schema.users.id, payload.id))
        .limit(1)
      isPremium = !!u?.isPremium
    } catch { /* unauthenticated - treat as non-premium */ }

    const gated = opportunities.map(opp => {
      if (isPremium) return { ...opp, isLocked: false }
      return { id: opp.id, isLocked: true }
    })

    return reply.status(200).send({
      success: true,
      data: gated,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
      hasMore: page * limit < count,
      tier: isPremium ? 'premium' : 'free',
    })
  })

  // GET /api/v1/opportunities/:slug - requires premium
  server.get('/:slug', { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } }, async (request, reply) => {
    const { slug } = request.params as { slug: string }

    // Gate detail view behind premium
    let viewerIsPremium = false
    let viewerId: string | null = null
    try {
      await request.jwtVerify()
      const payload = request.user as { id: string }
      viewerId = payload.id
      const [u] = await db
        .select({ isPremium: schema.users.isPremium })
        .from(schema.users)
        .where(eq(schema.users.id, payload.id))
        .limit(1)
      viewerIsPremium = !!u?.isPremium
    } catch { /* unauthenticated */ }

    if (!viewerIsPremium) {
      return reply.status(403).send({ success: false, code: 'PREMIUM_REQUIRED', error: 'Premium subscription required.' })
    }

    const [opportunity] = await db
      .select()
      .from(schema.opportunities)
      .where(
        and(
          eq(schema.opportunities.slug, slug),
          eq(schema.opportunities.status, 'published')
        )
      )
      .limit(1)

    if (!opportunity) return notFound(reply, 'Opportunity')

    // Increment view count and record event (fire and forget)
    db.update(schema.opportunities)
      .set({ viewCount: sql`${schema.opportunities.viewCount} + 1` })
      .where(eq(schema.opportunities.id, opportunity.id))
      .catch(() => {})
    db.insert(schema.opportunityEvents)
      .values({ opportunityId: opportunity.id, eventType: 'view_detail', userId: viewerId ?? null })
      .catch(() => {})

    return ok(reply, opportunity)
  })

  // GET /api/v1/opportunities/:slug/preview - public, no auth, limited fields for sharing
  server.get('/:slug/preview', { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } }, async (request, reply) => {
    const { slug } = request.params as { slug: string }

    const [opp] = await db
      .select({
        id: schema.opportunities.id,
        title: schema.opportunities.title,
        slug: schema.opportunities.slug,
        type: schema.opportunities.type,
        institution: schema.opportunities.institution,
        institutionLogoUrl: schema.opportunities.institutionLogoUrl,
        country: schema.opportunities.country,
        region: schema.opportunities.region,
        summary: schema.opportunities.summary,
        deadline: schema.opportunities.deadline,
        awardValueUsd: schema.opportunities.awardValueUsd,
        awardLabel: schema.opportunities.awardLabel,
        fieldOfStudy: schema.opportunities.fieldOfStudy,
        eligibilityLevel: schema.opportunities.eligibilityLevel,
        oppDateApply: schema.opportunities.oppDateApply,
        showBadge: schema.opportunities.showBadge,
        whoItsFor: schema.opportunities.whoItsFor,
        whatIsOffered: schema.opportunities.whatIsOffered,
        description: schema.opportunities.description,
        tags: schema.opportunities.tags,
        sourceUrl: schema.opportunities.sourceUrl,
      })
      .from(schema.opportunities)
      .where(
        and(
          eq(schema.opportunities.slug, slug),
          eq(schema.opportunities.status, 'published')
        )
      )
      .limit(1)

    if (!opp) return notFound(reply, 'Opportunity')

    return ok(reply, opp)
  })

  // POST /api/v1/opportunities -admin only
  server.post(
    '/',
    { preHandler: [requireRole('manager_admin', 'super_admin')] },
    async (request, reply) => {
      const payload = request.user as { id: string }
      const body = createOpportunitySchema.safeParse(request.body)
      if (!body.success) return badRequest(reply, body.error.errors[0].message)

      const [opportunity] = await db
        .insert(schema.opportunities)
        .values({
          ...body.data,
          deadline: body.data.deadline ? new Date(body.data.deadline) : null,
          applicationOpenDate: body.data.applicationOpenDate ? new Date(body.data.applicationOpenDate) : null,
          createdBy: payload.id,
          slug: generateSlug(body.data.title),
        })
        .returning()

      // Trigger AI eligibility question generation in background (non-blocking)
      triggerEligibilityGeneration(opportunity.id).catch(() => {})

      // Auto-generate description from web research if not provided
      if (!body.data.description?.trim()) {
        generateDescription(opportunity.id, body.data.title, body.data.institution, body.data.country).catch(() => {})
      }

      return created(reply, opportunity, 'Opportunity created successfully.')
    }
  )

  // PATCH /api/v1/opportunities/:id -admin only
  server.patch(
    '/:id',
    { preHandler: [requireRole('manager_admin', 'super_admin')] },
    async (request, reply) => {
      const { id } = request.params as { id: string }
      const body = createOpportunitySchema.partial().safeParse(request.body)
      if (!body.success) return badRequest(reply, body.error.errors[0].message)

      const { deadline, applicationOpenDate, ...rest } = body.data

      const [updated] = await db
        .update(schema.opportunities)
        .set({
          ...rest,
          ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null }),
          ...(applicationOpenDate !== undefined && { applicationOpenDate: new Date(applicationOpenDate) }),
          updatedAt: new Date(),
        })
        .where(eq(schema.opportunities.id, id))
        .returning()

      if (!updated) return notFound(reply, 'Opportunity')

      // Re-generate eligibility questions in background when listing content changes
      triggerEligibilityGeneration(id).catch(() => {})

      // Auto-generate description if cleared or still empty
      if (rest.description !== undefined && !rest.description.trim()) {
        generateDescription(id, updated.title, updated.institution, updated.country).catch(() => {})
      }

      return ok(reply, updated, 'Opportunity updated.')
    }
  )

  // POST /api/v1/opportunities/extract-from-url -admin only
  server.post(
    '/extract-from-url',
    { preHandler: [requireRole('staff_admin', 'manager_admin', 'super_admin')] },
    async (request, reply) => {
      request.raw.setTimeout(60000)
      const { url } = request.body as { url?: string }
      if (!url || typeof url !== 'string') return badRequest(reply, 'URL is required.')

      let parsed: URL
      try { parsed = new URL(url) } catch { return badRequest(reply, 'Invalid URL.') }
      if (!['http:', 'https:'].includes(parsed.protocol)) return badRequest(reply, 'URL must be http or https.')

      const apiKey = process.env.ANTHROPIC_API_KEY
      if (!apiKey) return badRequest(reply, 'AI extraction is not configured.')

      // Fetch the page HTML with browser-like headers
      let pageText = ''
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 15_000)
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          signal: controller.signal,
          redirect: 'follow',
        })
        clearTimeout(timeout)
        if (!res.ok) throw new Error('HTTP ' + res.status)
        const html = await res.text()

        // Strip HTML to readable text
        pageText = html
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<nav[\s\S]*?<\/nav>/gi, '')
          .replace(/<footer[\s\S]*?<\/footer>/gi, '')
          .replace(/<header[\s\S]*?<\/header>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 12000)
      } catch (err) {
        console.log('url fetch failed: ' + (err instanceof Error ? err.message : String(err)))
        // If direct fetch fails, try Tavily as fallback for page content
        const tavilyResults = await tavilySearch(url, 6)
        if (tavilyResults.length > 0) {
          pageText = tavilyResults.map(r => r.title + '\n' + r.content).join('\n\n').slice(0, 12000)
        } else {
          return badRequest(reply, 'Could not access the webpage. The site may be blocking automated access.')
        }
      }

      if (pageText.length < 50) {
        return badRequest(reply, 'Could not extract meaningful content from the page.')
      }

      // Use Claude to extract structured opportunity data
      try {
        const anthropic = makeAnthropicClient(apiKey)
        const abortCtl = new AbortController()
        const timeout = setTimeout(() => abortCtl.abort(), 30_000)

        const response = await anthropic.messages.create({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 4000,
          messages: [{ role: 'user', content: `You are extracting opportunity/program details from a webpage to prefill an admin form. Extract as much as possible. Every field you fill saves the admin time. Be thorough.

Source URL: ${url}

Page content:
${pageText}

Return a JSON object with ALL of these fields. Fill every field you can. Use reasonable inference when the page implies but doesn't explicitly state something. Only use null for fields with truly no information available.

{
  "title": "Program/opportunity name",
  "institution": "Organisation or institution offering it",
  "country": "Country where the institution is based (full name, e.g. 'United States', 'Nigeria', 'United Kingdom')",
  "type": "One of: scholarship, fellowship, grant, internship, training_bootcamp, entry_level_job, volunteering, competition, relocation",
  "summary": "2-3 sentence summary of the opportunity, plain text, max 280 chars",
  "about": "Detailed HTML description. Use <p>, <strong>, <ul>/<li> tags. MUST be at least 2-3 paragraphs. Cover: what the program is, its purpose, what participants do, and any context about the institution.",
  "whoItsFor": "HTML describing who is eligible. Use <p>, <ul>/<li>. Include nationality requirements, education level, age limits, experience requirements, etc.",
  "whatIsOffered": "HTML describing benefits/awards. Use <p>, <ul>/<li>. Include funding, stipends, tuition coverage, travel, mentorship, networking, etc.",
  "valueDescription": "Plain text short description of the award value, e.g. 'Full tuition + $1,500/month stipend + travel allowance' or 'Competitive salary' for jobs",
  "deadline": "YYYY-MM-DD format, or null if not found/rolling",
  "deadlineTime": "HH:MM in 24h format if a specific time is mentioned, e.g. '23:59' or '17:00', or null",
  "deadlineTimezone": "Timezone abbreviation if mentioned, e.g. 'GMT', 'EST', 'WAT', 'CET', or null",
  "keyDates": [{"label": "e.g. Interview period", "date": "YYYY-MM-DD"}],
  "tags": ["relevant", "tags", "for", "discovery"],
  "awardValueUsd": null,
  "eligibilityLevel": "One of: undergraduate, masters, phd, postdoc, professional, any",
  "fieldOfStudy": "Primary field of study or discipline if applicable, or null",
  "requiredDocuments": ["CV/Resume", "Cover Letter", "Transcript", "Reference Letters", "etc"]
}

IMPORTANT RULES:
- Return ONLY the raw JSON object. No markdown fences, no explanation, no text before or after.
- ALWAYS fill "about" with at least 2-3 rich HTML paragraphs. For job listings, describe the role, responsibilities, company, and work environment. For scholarships, describe the program history, benefits, and selection process. Synthesize information from the page. Do not just copy-paste.
- ALWAYS fill "whoItsFor" with HTML. Even if the page is vague, state what you can infer (e.g. "Open to professionals with experience in accounting" for a job listing).
- ALWAYS fill "whatIsOffered" with HTML. For jobs: salary, benefits, growth opportunities. For scholarships: tuition, stipend, travel, etc.
- ALWAYS fill "type". Pick the closest match.
- ALWAYS fill "tags" with 3-5 relevant tags (max 5).
- ALWAYS fill "requiredDocuments". If not explicitly stated, infer standard requirements (jobs need CV + cover letter, scholarships need transcripts + essays + references).
- For "summary", keep under 280 characters, plain text only.
- For dates, use the current/upcoming year if only month and day are mentioned.
- Do not fabricate specific numbers (like exact salary amounts or award values) unless stated on the page.` }],
        }, { signal: abortCtl.signal as any })
        clearTimeout(timeout)

        const text = response.content.find(b => b.type === 'text')?.text?.trim()
        if (!text) return badRequest(reply, 'AI did not return a response.')

        // Parse the JSON response (handle potential markdown fences)
        const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
        let extracted: Record<string, any>
        try {
          extracted = JSON.parse(cleaned)
        } catch {
          return badRequest(reply, 'AI returned an unparseable response. Try again.')
        }

        console.log('url extraction result:', JSON.stringify(extracted).slice(0, 500))
        return ok(reply, { extracted, sourceUrl: url })
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        console.log('url extraction failed: ' + msg)
        return badRequest(reply, 'AI extraction failed: ' + msg)
      }
    }
  )

  // DELETE /api/v1/opportunities/:id -super admin only (hard delete)
  server.delete(
    '/:id',
    { preHandler: [requireRole('super_admin')] },
    async (request, reply) => {
      const { id } = request.params as { id: string }

      await db.delete(schema.opportunities).where(eq(schema.opportunities.id, id))

      return ok(reply, null, 'Opportunity deleted.')
    }
  )

  // GET /api/v1/opportunities/placements?zone= -- public: fetch active ad placement for a zone
  server.get('/placements', { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } }, async (request, reply) => {
    const { zone } = request.query as { zone?: string }
    if (!zone) return ok(reply, null)

    const [placement] = await db
      .select()
      .from(schema.adPlacements)
      .where(
        and(
          eq(schema.adPlacements.zone, zone as any),
          eq(schema.adPlacements.active, true)
        )
      )
      .limit(1)

    return ok(reply, placement ?? null)
  })
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 200)
    + '-' + Date.now().toString(36)
}
