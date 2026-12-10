import { Worker } from 'bullmq'
import IORedis from 'ioredis'
import { sendEmail, deadlineReminderEmail, savedSearchAlertEmail, subscriptionExpiryWarningEmail, subscriptionExpiredEmail } from '../utils/email'
import { db, schema } from '../db'
import { eq, and, lt, gt, gte, lte, ilike, sql } from 'drizzle-orm'
import type { EmailJobData, NotificationJobData, ScheduledJobData } from './queue'
import { enqueueEmail, enqueueNotification } from './queue'
import { broadcastToUser } from '../routes/messaging'

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379'

let connection: IORedis | null = null

function getConnection(): IORedis {
  if (!connection) {
    connection = new IORedis(REDIS_URL, { maxRetriesPerRequest: null })
  }
  return connection
}

// Email worker -- sends emails via Resend
// Critical: keep concurrency and polling responsive for transactional emails
const emailWorker = new Worker<EmailJobData>(
  'email',
  async (job) => {
    const { to, subject, html } = job.data
    const sent = await sendEmail({ to, subject, html })
    if (!sent) throw new Error('Email send failed')
  },
  {
    connection: getConnection(),
    concurrency: 3,         // reduced from 5 — still fast enough for transactional volume
    stalledInterval: 60000, // check for stalled jobs every 60s (default: 30s)
    maxStalledCount: 1,
  }
)

// Notification worker -- creates in-app notifications
// Slight delay (a few seconds) is acceptable for in-app notifications
const notificationWorker = new Worker<NotificationJobData>(
  'notification',
  async (job) => {
    const { userId, type, title, body, referenceId, referenceType } = job.data
    const [notif] = await db.insert(schema.notifications).values({
      userId,
      type: type as any,
      title,
      body,
      referenceId,
      referenceType,
    }).returning()
    broadcastToUser(userId, { type: 'new_notification', notification: notif })
  },
  {
    connection: getConnection(),
    concurrency: 5,          // reduced from 10
    stalledInterval: 60000,  // check for stalled jobs every 60s (default: 30s)
    maxStalledCount: 1,
  }
)

// Scheduled worker -- handles recurring cron tasks
// These run at most a few times per day so aggressive polling is wasteful
const scheduledWorker = new Worker<ScheduledJobData>(
  'scheduled',
  async (job) => {
    const { type, payload } = job.data

    switch (type) {
      case 'subscription_expiry_check': {
        // Find users with expired Premium subscriptions
        const now = new Date()
        const expired = await db
          .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email })
          .from(schema.users)
          .where(
            and(
              eq(schema.users.isPremium, true),
              lt(schema.users.premiumUntil, now)
            )
          )

        for (const user of expired) {
          await db
            .update(schema.users)
            .set({ isPremium: false, updatedAt: now })
            .where(eq(schema.users.id, user.id))

          const [expiryNotif] = await db.insert(schema.notifications).values({
            userId: user.id,
            type: 'payment_confirmed',
            title: 'Premium subscription expired',
            body: 'Your Premium subscription has expired. Renew to maintain access to all features.',
            referenceId: user.id,
            referenceType: 'premium',
          }).returning()
          broadcastToUser(user.id, { type: 'new_notification', notification: expiryNotif })

          const mail = subscriptionExpiredEmail(user.name)
          mail.to = user.email
          await enqueueEmail(mail)
        }
        break
      }

      case 'subscription_expiry_warning': {
        // Warn users whose Premium expires within 3 days (but hasn't expired yet)
        const now = new Date()
        const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

        const expiringSoon = await db
          .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email, premiumUntil: schema.users.premiumUntil })
          .from(schema.users)
          .where(
            and(
              eq(schema.users.isPremium, true),
              gt(schema.users.premiumUntil, now),
              lte(schema.users.premiumUntil, threeDaysFromNow)
            )
          )

        for (const user of expiringSoon) {
          if (!user.premiumUntil) continue
          const daysLeft = Math.ceil((user.premiumUntil.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))

          await enqueueNotification({
            userId: user.id,
            type: 'payment_confirmed',
            title: 'Premium subscription expiring soon',
            body: `Your Premium subscription expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}. Renew to keep access.`,
            referenceId: user.id,
            referenceType: 'premium',
          })

          const mail = subscriptionExpiryWarningEmail(user.name, daysLeft)
          mail.to = user.email
          await enqueueEmail(mail)
        }
        break
      }

      case 'deadline_reminder': {
        const now = new Date()
        const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
        const todayStart = new Date(now)
        todayStart.setUTCHours(0, 0, 0, 0)

        // Find applications with upcoming opportunity deadlines (within 3 days)
        const upcoming = await db
          .select({
            applicationId: schema.applications.id,
            userId: schema.applications.userId,
            opportunityId: schema.applications.opportunityId,
            referenceId: schema.applications.referenceId,
            oppTitle: schema.opportunities.title,
            deadline: schema.opportunities.deadline,
          })
          .from(schema.applications)
          .innerJoin(schema.opportunities, eq(schema.applications.opportunityId, schema.opportunities.id))
          .where(
            and(
              gt(schema.opportunities.deadline, now),
              lt(schema.opportunities.deadline, threeDaysFromNow)
            )
          )

        // Deduplicate: one notification per user per opportunity
        const seen = new Set<string>()
        const deduped = upcoming.filter(app => {
          const key = `${app.userId}:${app.opportunityId}`
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })

        for (const app of deduped) {
          if (!app.deadline) continue
          const daysLeft = Math.ceil((app.deadline.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))

          // Skip if we already sent a deadline reminder for this application today
          const [alreadySent] = await db
            .select({ id: schema.notifications.id })
            .from(schema.notifications)
            .where(
              and(
                eq(schema.notifications.userId, app.userId),
                eq(schema.notifications.type, 'deadline_reminder' as any),
                eq(schema.notifications.referenceId, app.applicationId),
                gte(schema.notifications.createdAt, todayStart)
              )
            )
            .limit(1)

          if (alreadySent) continue

          const [user] = await db
            .select({ name: schema.users.name, email: schema.users.email, preferences: schema.users.preferences })
            .from(schema.users)
            .where(eq(schema.users.id, app.userId))
            .limit(1)

          const prefs = (user?.preferences as Record<string, unknown>) ?? {}

          if (prefs.inapp_reminders !== false) {
            await enqueueNotification({
              userId: app.userId,
              type: 'deadline_reminder',
              title: 'Deadline approaching',
              body: `The deadline for "${app.oppTitle}" is in ${daysLeft} day${daysLeft === 1 ? '' : 's'}.`,
              referenceId: app.applicationId,
              referenceType: 'application',
            })
          }

          if (user && prefs.email_deadline !== false) {
            const mail = deadlineReminderEmail(user.name, app.oppTitle!, daysLeft)
            mail.to = user.email
            await enqueueEmail(mail)
          }
        }
        break
      }

      case 'opportunity_expiry_archive': {
        const now = new Date()
        const result = await db
          .update(schema.opportunities)
          .set({ status: 'expired', updatedAt: now })
          .where(
            and(
              eq(schema.opportunities.status, 'published'),
              eq(schema.opportunities.autoArchive, true),
              lte(schema.opportunities.deadline, now)
            )
          )
          .returning()
        if (result.length > 0) {
          console.log(`[worker:scheduled] archived ${result.length} expired opportunities`)
        }
        break
      }

      case 'saved_search_alert': {
        const now = new Date()
        const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000)

        // Find opportunities published or updated in the last 6 hours
        const recentOpps = await db
          .select({
            id: schema.opportunities.id,
            title: schema.opportunities.title,
            slug: schema.opportunities.slug,
            type: schema.opportunities.type,
            region: schema.opportunities.region,
            country: schema.opportunities.country,
            fieldOfStudy: schema.opportunities.fieldOfStudy,
            eligibilityLevel: schema.opportunities.eligibilityLevel,
          })
          .from(schema.opportunities)
          .where(
            and(
              eq(schema.opportunities.status, 'published'),
              gte(schema.opportunities.updatedAt, sixHoursAgo)
            )
          )

        if (recentOpps.length === 0) break

        // Get all saved searches with alerts enabled
        const searches = await db
          .select({
            id: schema.savedSearches.id,
            userId: schema.savedSearches.userId,
            name: schema.savedSearches.name,
            filters: schema.savedSearches.filters,
          })
          .from(schema.savedSearches)
          .where(eq(schema.savedSearches.alertsEnabled, true))

        for (const search of searches) {
          const filters = search.filters as Record<string, string | undefined>
          const matches = recentOpps.filter((opp) => {
            if (filters.type && opp.type !== filters.type) return false
            if (filters.region && opp.region && !opp.region.toLowerCase().includes(filters.region.toLowerCase())) return false
            if (filters.country && opp.country && !opp.country.toLowerCase().includes(filters.country.toLowerCase())) return false
            if (filters.fieldOfStudy && opp.fieldOfStudy && !opp.fieldOfStudy.toLowerCase().includes(filters.fieldOfStudy.toLowerCase())) return false
            if (filters.eligibilityLevel && opp.eligibilityLevel && opp.eligibilityLevel !== filters.eligibilityLevel) return false
            return true
          })

          if (matches.length === 0) continue

          const matchTitles = matches.slice(0, 3).map((m) => m.title).join(', ')
          const extra = matches.length > 3 ? ` and ${matches.length - 3} more` : ''

          const [user] = await db
            .select({ name: schema.users.name, email: schema.users.email, preferences: schema.users.preferences })
            .from(schema.users)
            .where(eq(schema.users.id, search.userId))
            .limit(1)

          const prefs = (user?.preferences as Record<string, unknown>) ?? {}

          if (prefs.inapp_announcements !== false) {
            await enqueueNotification({
              userId: search.userId,
              type: 'saved_search_alert',
              title: `New matches for "${search.name}"`,
              body: `${matches.length} new opportunit${matches.length === 1 ? 'y' : 'ies'} match your saved search: ${matchTitles}${extra}.`,
              referenceId: search.id,
              referenceType: 'saved_search',
            })
          }

          if (user && prefs.email_matching !== false) {
            const mail = savedSearchAlertEmail(user.name, search.name, matches.map((m) => ({ title: m.title })))
            mail.to = user.email
            await enqueueEmail(mail)
          }
        }
        break
      }
    }
  },
  {
    connection: getConnection(),
    concurrency: 1,           // cron jobs never need parallelism
    stalledInterval: 300000,  // check for stalled jobs every 5 min (default: 30s)
    maxStalledCount: 1,
  }
)

function attachWorkerListeners(worker: Worker, name: string) {
  worker.on('completed', (job) => {
    console.log(`[worker:${name}] completed job=${job.id} name=${job.name}`)
  })
  worker.on('failed', (job, err) => {
    console.error(`[worker:${name}] failed job=${job?.id} name=${job?.name} attempts=${job?.attemptsMade} error=${err.message}`)
  })
  worker.on('error', (err) => {
    console.error(`[worker:${name}] error: ${err.message}`)
  })
}

export function startWorkers() {
  console.log('BullMQ workers started')
  attachWorkerListeners(emailWorker, 'email')
  attachWorkerListeners(notificationWorker, 'notification')
  attachWorkerListeners(scheduledWorker, 'scheduled')
}

export async function stopWorkers() {
  await emailWorker.close()
  await notificationWorker.close()
  await scheduledWorker.close()
  connection?.disconnect()
}
