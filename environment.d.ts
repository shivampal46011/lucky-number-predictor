// env.d.ts
declare namespace NodeJS {
    interface ProcessEnv {
        DATABASE_URL: string
        NEXTAUTH_SECRET: string
        NEXTAUTH_URL: string
        ANTHROPIC_API: string
        GEMINI_API_KEY: string
        BASE_URL: string
        NEXT_PUBLIC_BASE_URL: string
    }
  }
  