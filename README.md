# Fingerprint.com Fraud Detection

A full-stack Next.js application demonstrating fraud detection using Fingerprint.com device fingerprinting to identify and flag suspicious account creation attempts.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Runtime**: Bun
- **Database**: PostgreSQL (Neon) with Prisma ORM
- **Authentication**: Better Auth
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Fingerprinting**: Fingerprint.com
- **Code Quality**: Biome (linting & formatting)

## Creating an Admin User

Use the built-in script:

```bash
bun run create-admin
```

Or manually via Prisma Studio:

```bash
bun run db:studio
```

Then update the user's `role` field to "ADMIN".

## Development

### Format code:
```bash
bun run format
```

### Lint code:
```bash
bun run lint
```

### View database:
```bash
bun run db:studio
```

### Generate Prisma Client:
```bash
bun run prisma generate
```

## License

MIT
