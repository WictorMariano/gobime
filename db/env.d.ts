declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    FILES: R2Bucket;
    GOBIME_ADMIN_SETUP_TOKEN?: string;
    GOBIME_ADMIN_WORKSPACE_ID?: string;
    GOBIME_ADMIN_EMAIL?: string;
    GOBIME_TRUST_SITES_AUTH?: string;
  }
}
