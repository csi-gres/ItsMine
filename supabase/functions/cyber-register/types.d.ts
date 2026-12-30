// Editor-only type stubs for VS Code's built-in TypeScript server.
// Ignored at runtime by Supabase's Deno Edge Function engine.
declare module 'https://esm.sh/@supabase/supabase-js@2.45.4' {
  export function createClient(url: string, key: string, options?: Record<string, unknown>): any;
}

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};
