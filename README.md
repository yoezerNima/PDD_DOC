# Document Generation Service for Power Automate

A Next.js-based serverless API that generates Word documents with embedded process flow diagrams using Napkin AI. Designed for seamless integration with Microsoft Power Automate.

## Features

- ✅ Generate professional Word documents (.docx)
- ✅ Embed AI-generated process flow diagrams via Napkin AI
- ✅ Fully compatible with Power Automate
- ✅ Returns base64-encoded documents for easy file creation
- ✅ Automatic fallback to placeholder images
- ✅ TypeScript for type safety
- ✅ Deployed on Vercel serverless infrastructure

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd document-generation-service
npm install
```

### 2. Configure Environment Variables

Create `.env.local`:

```bash
NAPKIN_AI_API_KEY=your_napkin_ai_api_key
```

### 3. Run Development Server

```bash
npm run dev
```

API available at: `http://localhost:3000/api/generate-doc`

### 4. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add environment variables in Vercel dashboard.

## Usage

### API Request Example

```bash
curl -X POST http://localhost:3000/api/generate-doc \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Permit to Work Automation",
    "problemStatement": "Manual PTW preparation causes delays",
    "objectives": "Automate document generation",
    "requirements": "Integration with existing systems",
    "manualSteps": [
      "Receive request via email",
      "Manually verify documents",
      "Fill template manually",
      "Send for approval"
    ],
    "automationSteps": [
      "Receive via Power Automate form",
      "Auto-validate documents",
      "Auto-generate document",
      "Auto-notify stakeholders"
    ]
  }'
```

### Power Automate Setup

See `docs/API_DOCUMENTATION.md` for complete Power Automate integration guide.

**Quick Setup:**

1. Add HTTP action with POST to your API endpoint
2. Add Create File action with:
   - File name: `@{body('HTTP')['fileName']}`
   - Content: `@{base64ToBinary(body('HTTP')['fileBase64'])}`

## Project Structure

```
├── app/
│   ├── api/
│   │   └── generate-doc/
│   │       └── route.ts          # Main API route
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   └── types/
│       └── document-generation.ts # Type definitions
├── docs/
│   └── API_DOCUMENTATION.md       # Complete API docs
├── package.json
└── README.md
```

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Document Generation**: docx library
- **AI Diagrams**: Napkin AI API
- **Deployment**: Vercel serverless
- **Integration**: Microsoft Power Automate

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NAPKIN_AI_API_KEY` | Yes | API key for Napkin AI diagram generation |
| `API_SECRET_KEY` | No | Optional API authentication (recommended for production) |

## Documentation

- [Complete API Documentation](docs/API_DOCUMENTATION.md)
- [Power Automate Integration Guide](docs/API_DOCUMENTATION.md#power-automate-integration)
- [Production Hardening](docs/API_DOCUMENTATION.md#production-hardening)

## License

MIT
