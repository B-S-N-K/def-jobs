import dotenv from "dotenv";
dotenv.config();
import express, { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { getSupabaseClient, getSupabaseAdminClient } from "./src/lib/supabase";
import { Resend } from 'resend';
import Stripe from 'stripe';

const resend = new Resend(process.env.RESEND_API_KEY);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const FROM = 'DefJobs <noreply@contact.defjobs.eu>';
const NOTIFY_TO = 'hello@defjobs.eu';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

// ---------- helpers ----------

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const clip = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const oneLine = (v: unknown, max: number) => clip(v, max).replace(/[\r\n]+/g, ' ');
const isEmail = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function parseHttpUrl(value: unknown): URL | null {
  try {
    const u = new URL(String(value ?? '').trim());
    return u.protocol === 'http:' || u.protocol === 'https:' ? u : null;
  } catch {
    return null;
  }
}

function parseTags(tags: unknown): string[] {
  if (Array.isArray(tags)) return tags.map(String);
  if (typeof tags === 'string') {
    try {
      const parsed = JSON.parse(tags);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function formatEuDate(value?: string | null) {
  const date = value ? new Date(value) : new Date();
  return `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1)
    .toString()
    .padStart(2, '0')}.${date.getFullYear()}`;
}

// Public view of a job: the employer URL is never exposed (clicks go through /api/go/:id)
function toPublicJob(job: any) {
  const { external_url, plan_started_at, refreshed_at, ...rest } = job;
  return {
    ...rest,
    is_external: Boolean(job.is_external),
    tags: parseTags(job.tags),
    postedAt: formatEuDate(job.posted_at),
  };
}

async function sendMail(opts: { to: string; subject: string; html: string }) {
  try {
    const { error } = await resend.emails.send({ from: FROM, ...opts });
    if (error) console.error('Resend error:', error);
  } catch (err) {
    console.error('Email send failed:', err);
  }
}

// Simple in-memory rate limiter per IP (counters live in memory only and are never stored)
function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; reset: number }>();
  setInterval(() => {
    const now = Date.now();
    hits.forEach((entry, key) => {
      if (entry.reset < now) hits.delete(key);
    });
  }, windowMs).unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.reset < now) {
      hits.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ error: 'Too many requests, please try again later' });
    }
    next();
  };
}

const publicWriteLimit = rateLimit(20, 15 * 60 * 1000);

// Listing plans (see the pricing page). 'post' is the standard listing; 'featured' is a label plus priority placement
// without scheduled refreshes (used for own and external listings).
const PLANS = ['post', 'featured', 'promote', 'campaign', 'partnership'] as const;
type Plan = (typeof PLANS)[number];
const isPlan = (v: unknown): v is Plan => typeof v === 'string' && (PLANS as readonly string[]).includes(v);

const DAY_MS = 24 * 60 * 60 * 1000;
const LISTING_DAYS = 30;       // a listing runs for 30 days from the day its plan starts
const PROMOTE_REFRESH_DAY = 15; // Promote: one refresh on day 15
const CAMPAIGN_REFRESH_EVERY = 7; // Campaign and Partnership: refresh every 7 days

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Railway sits behind one proxy; needed so req.ip is the visitor's address
  app.set('trust proxy', 1);

  // Stripe webhook (needs the raw body, so it is registered before express.json)
  app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return res.status(400).send('Webhook Error');
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      console.log('Payment completed:', session.id);

      if (session.customer_details?.email) {
        await sendMail({
          to: session.customer_details.email,
          subject: 'Your DefJobs order is confirmed',
          html: `
            <h2>Payment confirmed</h2>
            <p>Thank you for your purchase on DefJobs.</p>
            <p>You can now submit your job listing at <a href="https://defjobs.eu/post-job">this link</a>. We review every listing before it goes live.</p>
            <p>If you need any help, reply to this email.</p>
            <br/>
            <p>The DefJobs Team</p>
          `,
        });
      }

      await sendMail({
        to: NOTIFY_TO,
        subject: 'New payment received',
        html: `
          <h2>New payment</h2>
          <p><strong>Amount:</strong> €${((session.amount_total ?? 0) / 100).toFixed(2)}</p>
          <p><strong>Customer:</strong> ${esc(session.customer_details?.email)}</p>
          <p><strong>Plan:</strong> ${esc(session.metadata?.planName || 'Unknown')}</p>
        `,
      });
    }

    res.json({ received: true });
  });

  app.use(express.json());

  const supabase = getSupabaseClient();
  const supabaseAdmin = getSupabaseAdminClient();

  if (!ADMIN_EMAIL) {
    console.warn('WARNING: ADMIN_EMAIL is not set - all admin endpoints will be refused.');
  }

  // ---------- admin guard ----------
  // Verifies the Supabase access token AND that it belongs to the admin e-mail.
  const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!ADMIN_EMAIL) return res.status(500).json({ error: 'Server misconfigured' });
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : '';
      if (!token) return res.status(401).json({ error: 'Unauthorized' });

      const { data, error } = await supabaseAdmin.auth.getUser(token);
      const email = data?.user?.email?.toLowerCase();
      if (error || !email) return res.status(401).json({ error: 'Unauthorized' });
      if (email !== ADMIN_EMAIL) return res.status(403).json({ error: 'Forbidden' });
      next();
    } catch (err) {
      console.error('Admin auth error:', err);
      res.status(401).json({ error: 'Unauthorized' });
    }
  };

  async function removeCv(fileName?: string | null) {
    if (!fileName) return;
    const { error } = await supabaseAdmin.storage.from('cvs').remove([fileName]);
    if (error) console.error('CV removal failed:', error);
  }

  // Moves paid listings back to the top of the list on schedule (updates posted_at)
  async function refreshPromotedListings() {
    try {
      const { data, error } = await supabaseAdmin
        .from('jobs')
        .select('id, plan, plan_started_at, refreshed_at')
        .in('plan', ['promote', 'campaign', 'partnership'])
        .eq('is_approved', true)
        .is('deleted_at', null)
        .not('plan_started_at', 'is', null);

      if (error) {
        console.error('Refresh query failed:', error);
        return;
      }

      const now = Date.now();
      for (const job of data || []) {
        const started = new Date(job.plan_started_at).getTime();
        if (now - started >= LISTING_DAYS * DAY_MS) continue; // listing period is over

        const last = new Date(job.refreshed_at || job.plan_started_at).getTime();
        const due =
          job.plan === 'promote'
            ? !job.refreshed_at && now - started >= PROMOTE_REFRESH_DAY * DAY_MS
            : now - last >= CAMPAIGN_REFRESH_EVERY * DAY_MS;

        if (!due) continue;

        const stamp = new Date().toISOString();
        const { error: updateError } = await supabaseAdmin
          .from('jobs')
          .update({ posted_at: stamp, refreshed_at: stamp })
          .eq('id', job.id);
        if (updateError) console.error('Refresh update failed for job', job.id, updateError);
        else console.log(`Refreshed listing ${job.id} (${job.plan})`);
      }
    } catch (err) {
      console.error('Refresh error:', err);
    }
  }

  // ---------- public routes ----------

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/jobs", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .is("deleted_at", null)
        .eq("is_approved", true)
        .order("featured", { ascending: false })
        .order("posted_at", { ascending: false });

      if (error) {
        console.error("Supabase error (jobs list):", error);
        return res.status(500).json({ error: "Failed to fetch jobs" });
      }

      res.json((data || []).map(toPublicJob));
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  // Public submission: never goes live on its own, it waits for approval in the admin
  app.post("/api/jobs", publicWriteLimit, async (req, res) => {
    try {
      const title = clip(req.body.title, 200);
      const company = clip(req.body.company, 200);
      const location = clip(req.body.location, 200);
      const description = clip(req.body.description, 8000);

      if (!title || !company || !location || !description) {
        return res.status(400).json({ error: "Title, company, location and description are required" });
      }

      const cleanTags = parseTags(req.body.tags).map(t => clip(t, 40)).filter(Boolean).slice(0, 12);

      const { data, error } = await supabaseAdmin
        .from("jobs")
        .insert([
          {
            title,
            company,
            location,
            type: clip(req.body.type, 50) || 'Full-time',
            salary: clip(req.body.salary, 100),
            description,
            tags: JSON.stringify(cleanTags),
            featured: false,
            language: clip(req.body.language, 5) || 'en',
            is_external: false,
            is_approved: false,
          },
        ])
        .select("id")
        .single();

      if (error) {
        console.error("Supabase error (create job):", error);
        return res.status(500).json({ error: "Failed to create job" });
      }

      await sendMail({
        to: NOTIFY_TO,
        subject: oneLine(`New listing awaiting approval: ${title}`, 150),
        html: `
          <h2>New listing awaiting approval</h2>
          <p><strong>Title:</strong> ${esc(title)}</p>
          <p><strong>Company:</strong> ${esc(company)}</p>
          <p><strong>Location:</strong> ${esc(location)}</p>
          <br/>
          <a href="https://defjobs.eu/admin/dashboard">Review in Admin Panel</a>
        `,
      });

      res.json({ id: data?.id, success: true, pending: true });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to create job" });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const { id } = req.params;

      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .eq("id", id)
        .eq("is_approved", true)
        .is("deleted_at", null)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Supabase error (job detail):", error);
        return res.status(500).json({ error: "Failed to fetch job" });
      }

      if (!data) {
        return res.status(404).json({ error: "Job not found" });
      }

      res.json(toPublicJob(data));
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to fetch job" });
    }
  });

  // Tracked redirect for external listings: stores only job id + timestamp (no IP, no user agent)
  app.get("/api/go/:id", async (req, res) => {
    try {
      const { data: job, error } = await supabaseAdmin
        .from("jobs")
        .select("id, is_external, is_approved, external_url, deleted_at")
        .eq("id", req.params.id)
        .single();

      if (error || !job || job.deleted_at || !job.is_approved || !job.is_external) {
        return res.status(404).send('Listing not found');
      }

      const target = parseHttpUrl(job.external_url);
      if (!target) return res.status(404).send('Listing not found');

      const { error: clickError } = await supabaseAdmin.from("job_clicks").insert([{ job_id: job.id }]);
      if (clickError) console.error("Click tracking failed:", clickError);

      if (!target.searchParams.has('utm_source')) {
        target.searchParams.set('utm_source', 'defjobs.eu');
      }

      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.redirect(302, target.toString());
    } catch (error) {
      console.error("Redirect error:", error);
      res.status(500).send('Something went wrong');
    }
  });

  app.get("/api/companies", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("companies")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        console.error("Supabase error (companies):", error);
        return res.status(500).json({ error: "Failed to fetch companies" });
      }

      res.json(data || []);
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to fetch companies" });
    }
  });

  app.post("/api/contact", publicWriteLimit, async (req, res) => {
    try {
      const name = clip(req.body.name, 200);
      const email = req.body.email;
      const message = clip(req.body.message, 5000);

      if (!name || !isEmail(email) || !message) {
        return res.status(400).json({ error: "Invalid input" });
      }

      const { error } = await supabaseAdmin.from("contacts").insert([{ name, email, message }]);

      if (error) {
        console.error("Supabase error (contact):", error);
        return res.status(500).json({ error: "Failed to send message" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.post("/api/alerts", publicWriteLimit, async (req, res) => {
    try {
      const { email, keyword, location, jobFunction, jobType } = req.body;

      if (!isEmail(email)) return res.status(400).json({ error: "Invalid e-mail" });

      const { error } = await supabaseAdmin.from("alerts").insert([
        {
          email,
          keyword: clip(keyword, 200),
          location: clip(location, 100),
          job_function: clip(jobFunction, 100),
          job_type: clip(jobType, 100),
        },
      ]);

      if (error) {
        console.error("Supabase error (create alert):", error);
        return res.status(500).json({ error: "Failed to create alert" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to create alert" });
    }
  });

  app.post("/api/create-checkout", async (req, res) => {
    try {
      const { priceId, planName } = req.body;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'payment',
        success_url: `${req.headers.origin}/payment-success?plan=${encodeURIComponent(planName)}`,
        cancel_url: `${req.headers.origin}/pricing`,
        metadata: { planName },
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error('Stripe error:', error);
      res.status(500).json({ error: 'Failed to create checkout session' });
    }
  });

  // ---------- uploads ----------

  const multer = (await import('multer')).default;
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  });

  app.post(
    "/api/upload-cv",
    publicWriteLimit,
    (req, res, next) => {
      upload.single('cv')(req, res, (err: any) => {
        if (err) return res.status(400).json({ error: 'Invalid upload (PDF up to 5 MB)' });
        next();
      });
    },
    async (req, res) => {
      try {
        if (!req.file) return res.status(400).json({ error: 'No file provided' });

        const isPdf = req.file.buffer.subarray(0, 5).toString('latin1') === '%PDF-';
        if (!isPdf) return res.status(400).json({ error: 'Only PDF files are accepted' });

        const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.pdf`;

        const { error } = await supabaseAdmin.storage
          .from('cvs')
          .upload(fileName, req.file.buffer, { contentType: 'application/pdf' });

        if (error) {
          console.error('Storage error:', error);
          return res.status(500).json({ error: 'Failed to upload CV' });
        }

        res.json({ fileName });
      } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to upload CV' });
      }
    }
  );

  app.post("/api/applications", publicWriteLimit, async (req, res) => {
    try {
      const { jobId, cvUrl } = req.body;
      const name = clip(req.body.name, 200);
      const email = req.body.email;
      const message = clip(req.body.message, 5000);

      if (!name || !isEmail(email) || !cvUrl) {
        return res.status(400).json({ error: "Invalid input" });
      }

      // The listing must exist, be live and approved, and accept applications on DefJobs
      const { data: job, error: jobError } = await supabaseAdmin
        .from("jobs")
        .select("id, title, company, is_external, is_approved, deleted_at")
        .eq("id", jobId)
        .single();

      if (jobError || !job || job.deleted_at || !job.is_approved) {
        return res.status(404).json({ error: "Job not found" });
      }
      if (job.is_external) {
        return res.status(400).json({ error: "This listing accepts applications on the employer's website" });
      }

      const { error } = await supabaseAdmin.from("applications").insert([
        { job_id: job.id, name, email, message, cv_url: cvUrl },
      ]);

      if (error) {
        console.error("Supabase error (create application):", error);
        return res.status(500).json({ error: "Failed to submit application" });
      }

      await sendMail({
        to: email,
        subject: oneLine(`Application received - ${job.title}`, 150),
        html: `
          <h2>Application received</h2>
          <p>Hi ${esc(name)},</p>
          <p>Thank you for your application for <strong>${esc(job.title)}</strong>. We've received your CV and made it available to the employer.</p>
          <p>In the meantime, keep an eye on <a href="https://defjobs.eu">defjobs.eu</a> for new opportunities.</p>
          <br/>
          <p>Good luck!</p>
          <p>The DefJobs Team</p>
        `,
      });

      await sendMail({
        to: NOTIFY_TO,
        subject: oneLine(`New application: ${name}`, 150),
        html: `
          <h2>New job application</h2>
          <p><strong>Name:</strong> ${esc(name)}</p>
          <p><strong>Email:</strong> ${esc(email)}</p>
          <p><strong>Job:</strong> ${esc(job.title)} (${esc(job.company)}), ID ${esc(job.id)}</p>
          ${message ? `<p><strong>Message:</strong> ${esc(message)}</p>` : ''}
          <br/>
          <a href="https://defjobs.eu/admin/dashboard">View in Admin Panel</a>
        `,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to submit application" });
    }
  });

  app.post("/api/talent-pool", publicWriteLimit, async (req, res) => {
    try {
      const name = clip(req.body.name, 200);
      const email = req.body.email;
      const jobFunction = clip(req.body.jobFunction, 100);
      const locationPreference = clip(req.body.locationPreference, 100);
      const message = clip(req.body.message, 5000);
      const cvUrl = req.body.cvUrl;

      if (!name || !isEmail(email) || !cvUrl) {
        return res.status(400).json({ error: "Invalid input" });
      }

      const { error } = await supabaseAdmin.from("talent_pool").insert([{
        name,
        email,
        job_function: jobFunction,
        location_preference: locationPreference,
        message,
        cv_url: cvUrl,
      }]);

      if (error) {
        console.error("Supabase error (talent pool):", error);
        return res.status(500).json({ error: "Failed to submit CV" });
      }

      await sendMail({
        to: NOTIFY_TO,
        subject: oneLine(`New CV submission: ${name}`, 150),
        html: `
          <h2>New talent pool submission</h2>
          <p><strong>Name:</strong> ${esc(name)}</p>
          <p><strong>Email:</strong> ${esc(email)}</p>
          <p><strong>Function:</strong> ${esc(jobFunction || '-')}</p>
          <p><strong>Location:</strong> ${esc(locationPreference || '-')}</p>
          ${message ? `<p><strong>Message:</strong> ${esc(message)}</p>` : ''}
          <br/>
          <a href="https://defjobs.eu/admin/dashboard">View in Admin Panel</a>
        `,
      });

      await sendMail({
        to: email,
        subject: 'CV received - DefJobs Talent Pool',
        html: `
          <h2>CV received</h2>
          <p>Hi ${esc(name)},</p>
          <p>Thank you for submitting your CV to the DefJobs talent pool. We'll keep your profile on file and reach out when a suitable defense or aerospace opportunity comes up.</p>
          <p>In the meantime, browse open positions at <a href="https://defjobs.eu">defjobs.eu</a>.</p>
          <br/>
          <p>The DefJobs Team</p>
        `,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to submit CV" });
    }
  });

  // ---------- employer portal (secret token links) ----------

  app.get("/api/employer/:token", async (req, res) => {
    try {
      const { token } = req.params;

      const { data: tokenData, error: tokenError } = await supabaseAdmin
        .from('employer_tokens')
        .select('*, jobs(title, company, location, type, salary, posted_at)')
        .eq('token', token)
        .single();

      if (tokenError || !tokenData) return res.status(404).json({ error: 'Invalid or expired token' });
      if (new Date(tokenData.expires_at) < new Date()) return res.status(403).json({ error: 'Token expired' });

      const { data: applications, error: appError } = await supabaseAdmin
        .from('applications')
        .select('*')
        .eq('job_id', tokenData.job_id)
        .order('created_at', { ascending: false });

      if (appError) return res.status(500).json({ error: 'Failed to fetch applications' });

      res.json({
        job: tokenData.jobs,
        employer: { name: tokenData.employer_name, email: tokenData.employer_email },
        applications: applications || [],
        expires_at: tokenData.expires_at,
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch employer data' });
    }
  });

  // The CV must belong to an application for THIS token's job
  app.get("/api/employer/:token/cv/:fileName", async (req, res) => {
    try {
      const { token, fileName } = req.params;

      const { data: tokenData, error } = await supabaseAdmin
        .from('employer_tokens')
        .select('id, job_id, expires_at')
        .eq('token', token)
        .single();

      if (error || !tokenData) return res.status(404).json({ error: 'Invalid token' });
      if (new Date(tokenData.expires_at) < new Date()) return res.status(403).json({ error: 'Token expired' });

      const { data: owned } = await supabaseAdmin
        .from('applications')
        .select('id')
        .eq('job_id', tokenData.job_id)
        .eq('cv_url', fileName)
        .limit(1);

      if (!owned || owned.length === 0) return res.status(404).json({ error: 'File not found' });

      const { data, error: urlError } = await supabaseAdmin.storage
        .from('cvs')
        .createSignedUrl(fileName, 3600);

      if (urlError) return res.status(500).json({ error: 'Failed to generate CV URL' });
      res.json({ url: data.signedUrl });
    } catch (error) {
      res.status(500).json({ error: 'Failed to generate CV URL' });
    }
  });

  // ---------- admin routes (all protected) ----------

  app.get("/api/admin/trash", requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("jobs")
        .select("*")
        .not("deleted_at", "is", null)
        .order("deleted_at", { ascending: false });
      if (error) return res.status(500).json({ error: "Failed to fetch trash" });
      res.json((data || []).map(toPublicJob));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trash" });
    }
  });

  // Listings submitted through the public form, waiting for approval
  app.get("/api/admin/pending", requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("jobs")
        .select("*")
        .eq("is_approved", false)
        .is("deleted_at", null)
        .order("posted_at", { ascending: false });
      if (error) return res.status(500).json({ error: "Failed to fetch pending listings" });
      res.json((data || []).map(toPublicJob));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending listings" });
    }
  });

  app.post("/api/admin/jobs/:id/approve", requireAdmin, async (req, res) => {
    try {
      const plan = req.body?.plan;
      if (plan !== undefined && !isPlan(plan)) return res.status(400).json({ error: "Invalid plan" });

      const update: Record<string, unknown> = { is_approved: true };
      if (plan !== undefined) {
        const paid = plan !== 'post';
        Object.assign(update, {
          plan,
          featured: paid,
          plan_started_at: paid ? new Date().toISOString() : null,
          refreshed_at: null,
        });
      }

      const { error } = await supabaseAdmin
        .from("jobs")
        .update(update)
        .eq("id", req.params.id);
      if (error) return res.status(500).json({ error: "Failed to approve listing" });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to approve listing" });
    }
  });

  app.get("/api/admin/applications", requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("applications")
        .select("*, jobs(title, company)")
        .order("created_at", { ascending: false });
      if (error) return res.status(500).json({ error: "Failed to fetch applications" });
      res.json(data || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.get("/api/admin/alerts", requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("alerts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return res.status(500).json({ error: "Failed to fetch alerts" });
      res.json(data || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.get("/api/admin/talent-pool", requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("talent_pool")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return res.status(500).json({ error: "Failed to fetch talent pool" });
      res.json(data || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch talent pool" });
    }
  });

  app.get("/api/admin/contacts", requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("contacts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return res.status(500).json({ error: "Failed to fetch contacts" });
      res.json(data || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.get("/api/admin/cv-url/:fileName", requireAdmin, async (req, res) => {
    try {
      const { fileName } = req.params;
      const { data, error } = await supabaseAdmin.storage
        .from('cvs')
        .createSignedUrl(fileName, 3600);
      if (error) return res.status(500).json({ error: 'Failed to generate URL' });
      res.json({ url: data.signedUrl });
    } catch (error) {
      res.status(500).json({ error: 'Failed to generate URL' });
    }
  });

  // Delete records (applications and talent pool also remove the CV file = GDPR erasure)
  const deleteWithCv = (table: 'applications' | 'talent_pool') =>
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { data: row, error: findError } = await supabaseAdmin
          .from(table)
          .select('cv_url')
          .eq('id', id)
          .single();
        if (findError || !row) return res.status(404).json({ error: 'Not found' });

        await removeCv(row.cv_url);

        const { error } = await supabaseAdmin.from(table).delete().eq('id', id);
        if (error) return res.status(500).json({ error: 'Failed to delete' });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete' });
      }
    };

  const deletePlain = (table: 'alerts' | 'contacts') =>
    async (req: Request, res: Response) => {
      try {
        const { error } = await supabaseAdmin.from(table).delete().eq('id', req.params.id);
        if (error) return res.status(500).json({ error: 'Failed to delete' });
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete' });
      }
    };

  app.delete("/api/admin/applications/:id", requireAdmin, deleteWithCv('applications'));
  app.delete("/api/admin/talent-pool/:id", requireAdmin, deleteWithCv('talent_pool'));
  app.delete("/api/admin/alerts/:id", requireAdmin, deletePlain('alerts'));
  app.delete("/api/admin/contacts/:id", requireAdmin, deletePlain('contacts'));

  // Employer portal link generator
  app.post("/api/admin/generate-token", requireAdmin, async (req, res) => {
    try {
      const { jobId, employerEmail, employerName } = req.body;
      if (!Number.isInteger(jobId) || !isEmail(employerEmail)) {
        return res.status(400).json({ error: 'Invalid input' });
      }

      const token = crypto.randomBytes(24).toString('hex');

      const { error } = await supabaseAdmin
        .from('employer_tokens')
        .insert([{
          token,
          job_id: jobId,
          employer_email: employerEmail,
          employer_name: clip(employerName, 200),
        }]);

      if (error) return res.status(500).json({ error: 'Failed to generate token' });
      res.json({ token, url: `${req.headers.origin}/employer/${token}` });
    } catch (error) {
      res.status(500).json({ error: 'Failed to generate token' });
    }
  });

  // Admin creates a listing that goes live immediately.
  // isExternal = apply button leads to the employer's own site (no CVs collected); otherwise candidates apply with a CV on DefJobs.
  app.post("/api/admin/jobs", requireAdmin, async (req, res) => {
    try {
      const { title, company, location, type, salary, description, tags, language, externalUrl } = req.body;
      const isExternal = Boolean(req.body.isExternal);
      const plan = req.body.plan === undefined ? 'post' : req.body.plan;
      if (!isPlan(plan)) return res.status(400).json({ error: 'Invalid plan' });

      let url: URL | null = null;
      if (isExternal) {
        url = parseHttpUrl(externalUrl);
        if (!url) return res.status(400).json({ error: 'A valid http(s) URL is required' });
      }
      if (!clip(title, 200) || !clip(company, 200) || !clip(location, 200) || !clip(description, 8000)) {
        return res.status(400).json({ error: 'Title, company, location and description are required' });
      }

      const cleanTags = Array.isArray(tags)
        ? tags.map((t: unknown) => clip(t, 40)).filter(Boolean).slice(0, 12)
        : [];
      const paid = plan !== 'post';

      const { data, error } = await supabaseAdmin
        .from("jobs")
        .insert([{
          title: clip(title, 200),
          company: clip(company, 200),
          location: clip(location, 200),
          type: clip(type, 50) || 'Full-time',
          salary: clip(salary, 100),
          description: clip(description, 8000),
          tags: JSON.stringify(cleanTags),
          language: clip(language, 5) || 'en',
          is_external: isExternal,
          is_approved: true,
          external_url: url ? url.toString() : null,
          plan,
          featured: paid,
          plan_started_at: paid ? new Date().toISOString() : null,
        }])
        .select("id")
        .single();

      if (error) {
        console.error("Supabase error (admin create job):", error);
        return res.status(500).json({ error: "Failed to create listing" });
      }

      res.json({ id: data?.id, success: true });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to create listing" });
    }
  });

  // Click statistics for external listings
  app.get("/api/admin/click-stats", requireAdmin, async (req, res) => {
    try {
      const { data: jobs, error: jobsError } = await supabaseAdmin
        .from("jobs")
        .select("id, title, company, posted_at")
        .eq("is_external", true)
        .is("deleted_at", null);
      if (jobsError) throw jobsError;

      // PostgREST returns max 1000 rows per request, so page through the clicks
      const clicks: { job_id: number; created_at: string }[] = [];
      const pageSize = 1000;
      for (let from = 0; from < 200000; from += pageSize) {
        const { data, error } = await supabaseAdmin
          .from("job_clicks")
          .select("job_id, created_at")
          .order("created_at", { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        clicks.push(...(data || []));
        if (!data || data.length < pageSize) break;
      }

      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const perJob = new Map<number, { total: number; last7: number }>();
      for (const c of clicks) {
        const entry = perJob.get(c.job_id) || { total: 0, last7: 0 };
        entry.total += 1;
        if (new Date(c.created_at).getTime() >= weekAgo) entry.last7 += 1;
        perJob.set(c.job_id, entry);
      }

      const rows = (jobs || [])
        .map(j => ({
          id: j.id,
          title: j.title,
          company: j.company,
          total: perJob.get(j.id)?.total || 0,
          last7: perJob.get(j.id)?.last7 || 0,
        }))
        .sort((a, b) => b.total - a.total);

      res.json({
        total: clicks.length,
        last7: clicks.filter(c => new Date(c.created_at).getTime() >= weekAgo).length,
        jobs: rows,
      });
    } catch (error) {
      console.error("Click stats error:", error);
      res.status(500).json({ error: "Failed to fetch click stats" });
    }
  });

  // Job management
  app.delete("/api/jobs/:id", requireAdmin, async (req, res) => {
    try {
      const { error } = await supabaseAdmin
        .from("jobs")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", req.params.id);
      if (error) return res.status(500).json({ error: "Failed to delete job" });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete job" });
    }
  });

  app.post("/api/jobs/:id/restore", requireAdmin, async (req, res) => {
    try {
      const { error } = await supabaseAdmin
        .from("jobs")
        .update({ deleted_at: null })
        .eq("id", req.params.id);
      if (error) return res.status(500).json({ error: "Failed to restore job" });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to restore job" });
    }
  });

  app.delete("/api/jobs/:id/permanent", requireAdmin, async (req, res) => {
    try {
      const { error } = await supabaseAdmin
        .from("jobs")
        .delete()
        .eq("id", req.params.id);
      if (error) {
        if (error.code === '23503') {
          return res.status(409).json({
            error: "This listing still has applications or portal links. Delete those first.",
          });
        }
        return res.status(500).json({ error: "Failed to permanently delete job" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to permanently delete job" });
    }
  });

  // Admin: full record of one listing for the edit dialog (includes the employer URL, which is never public)
  app.get("/api/admin/jobs/:id", requireAdmin, async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("jobs")
        .select("*")
        .eq("id", req.params.id)
        .single();
      if (error || !data) return res.status(404).json({ error: "Listing not found" });
      res.json({ ...data, is_external: Boolean(data.is_external), tags: parseTags(data.tags) });
    } catch (error) {
      res.status(500).json({ error: "Failed to load listing" });
    }
  });

  // Admin: edits the content of a listing. Plan, approval and the way candidates apply stay as they are.
  app.put("/api/admin/jobs/:id", requireAdmin, async (req, res) => {
    try {
      const { data: existing, error: findError } = await supabaseAdmin
        .from("jobs")
        .select("id, is_external")
        .eq("id", req.params.id)
        .single();
      if (findError || !existing) return res.status(404).json({ error: "Listing not found" });

      const { title, company, location, type, salary, description, tags, language, externalUrl } = req.body;
      if (!clip(title, 200) || !clip(company, 200) || !clip(location, 200) || !clip(description, 8000)) {
        return res.status(400).json({ error: "Title, company, location and description are required" });
      }

      const cleanTags = Array.isArray(tags)
        ? tags.map((t: unknown) => clip(t, 40)).filter(Boolean).slice(0, 12)
        : [];

      const update: Record<string, unknown> = {
        title: clip(title, 200),
        company: clip(company, 200),
        location: clip(location, 200),
        type: clip(type, 50) || "Full-time",
        salary: clip(salary, 100),
        description: clip(description, 8000),
        tags: JSON.stringify(cleanTags),
        language: clip(language, 5) || "en",
      };

      if (existing.is_external) {
        const url = parseHttpUrl(externalUrl);
        if (!url) return res.status(400).json({ error: "A valid http(s) URL is required" });
        update.external_url = url.toString();
      }

      const { error } = await supabaseAdmin.from("jobs").update(update).eq("id", req.params.id);
      if (error) {
        console.error("Supabase error (admin edit job):", error);
        return res.status(500).json({ error: "Failed to save changes" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save changes" });
    }
  });

  // Sets the listing plan. The older boolean 'featured' still works: true = featured, false = post.
  app.patch("/api/jobs/:id", requireAdmin, async (req, res) => {
    try {
      let plan: unknown = req.body.plan;
      if (plan === undefined && req.body.featured !== undefined) {
        plan = req.body.featured ? 'featured' : 'post';
      }
      if (!isPlan(plan)) return res.status(400).json({ error: "Invalid plan" });

      const paid = plan !== 'post';
      const { error } = await supabaseAdmin
        .from("jobs")
        .update({
          plan,
          featured: paid,
          plan_started_at: paid ? new Date().toISOString() : null,
          refreshed_at: null,
        })
        .eq("id", req.params.id);
      if (error) return res.status(500).json({ error: "Failed to update job" });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update job" });
    }
  });

  // ---------- frontend ----------

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Check once shortly after start, then every hour
  setTimeout(refreshPromotedListings, 30 * 1000).unref();
  setInterval(refreshPromotedListings, 60 * 60 * 1000).unref();
}

startServer();