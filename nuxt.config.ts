import { createRequire } from 'node:module'

const requireFromHere = createRequire(import.meta.url)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  devServer: { port: 4000 },
  modules: ['@nuxtjs/tailwindcss', 'nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  components: [
    // Templates use <PanelCard> / <StatusPill>, so the ui directory must not be
    // path-prefixed. Everything else keeps the default prefix (AppPageHero,
    // FinanceSectionView, StatsWeightTrendChart, ...).
    { path: '~/components/ui', pathPrefix: false },
    '~/components'
  ],
  app: {
    head: {
      htmlAttrs: { lang: 'sl' },
      title: 'The Serene Executive',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Osebni načrtovalnik za pozornost, čas, dnevnik, letne cilje in ročno vodenje financ.'
        }
      ],
      link: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com'
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: ''
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap'
        }
      ]
    }
  },
  runtimeConfig: {
    databaseUrl: '',
    // Set these (TURSO_DATABASE_URL / TURSO_AUTH_TOKEN) to run against hosted
    // libSQL instead of a local file — required on serverless hosts.
    tursoDatabaseUrl: process.env.TURSO_DATABASE_URL || '',
    tursoAuthToken: process.env.TURSO_AUTH_TOKEN || '',
    anthropicApiKey: '',
    // The Alexa skill allowed to call /api/alexa (NUXT_ALEXA_SKILL_ID, "amzn1.ask.skill.…").
    alexaSkillId: '',
    appOrigin: 'http://localhost:4000',
    // Off: anyone can register, and every account sees only its own data. On,
    // registration closes once the first account exists.
    singleUserMode: false,
    demoUserEmail: 'founder@serene-executive.app',
    demoUserPassword: 'ConciergeDemo123!',
    oauth: {
      google: {
        clientId: '',
        clientSecret: ''
      }
    },
    public: {
      appName: 'The Serene Executive',
      appTagline: 'Digitalni pomočnik za pozornost, čas in denar.'
    }
  },
  auth: {
    hash: {
      scrypt: {
        N: 16384,
        r: 8,
        p: 1,
        maxmem: 32 * 1024 * 1024
      }
    }
  },
  nitro: {
    // The Mac app (desktop/) runs this server on a local SQLite file. That client
    // is loaded at runtime with createRequire, so the build has to be told to
    // ship it and its native binary; the web build for Vercel leaves them out.
    ...(process.env.SERENE_DESKTOP === '1'
      ? {
          externals: {
            traceInclude: ['@libsql/client', 'libsql', '@libsql/darwin-arm64/index.node', 'drizzle-orm/libsql'].map(id => requireFromHere.resolve(id))
          }
        }
      : {}),
    vercel: {
      // Claudemy runs its pipeline one step per request, and a step (a web
      // research call, or reading four pages) can take a few minutes.
      functions: { maxDuration: 300 }
    }
  },
  routeRules: {
    '/': { redirect: '/dashboard' },
    // Daily routine moved from Goals to Tasks; keep old links working.
    '/goals/routine': { redirect: { to: '/priorities/routine', statusCode: 301 } }
  },
  typescript: {
    typeCheck: true
  }
})
