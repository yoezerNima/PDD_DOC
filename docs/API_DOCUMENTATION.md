# Document Generation API Documentation

## Overview

This API generates Word documents (.docx) with structured content and embedded process flow diagrams using Napkin AI. It's designed to integrate seamlessly with Power Automate.

## Endpoint

**POST** `/api/generate-doc`

## Authentication

For production use, add API key authentication:
- Header: `X-API-Key: your-secret-key`
- Set `API_SECRET_KEY` environment variable in Vercel

## Request Body

```json
{
  "title": "Permit to Work Document Automation",
  "problemStatement": "PTW documents are manually prepared for different immigration offices, leading to delays and errors.",
  "objectives": "Reduce processing time and eliminate manual errors through automation.",
  "requirements": "Standard PTW template, office-specific customization, automation approval workflow.",
  "manualSteps": [
    "Receive PTW request via email",
    "Manually verify applicant documents",
    "Fill PTW Word template",
    "Send for approval"
  ],
  "automationSteps": [
    "Receive request via Power Automate form",
    "Auto-validate documents",
    "Auto-generate PTW document",
    "Notify approver and applicant"
  ]
}
```

## Response

Success (200):
```json
{
  "fileName": "Permit_to_Work_Document_Automation.docx",
  "fileBase64": "UEsDBBQABgAIAAAAIQD..."
}
```

Error (400/500):
```json
{
  "error": "Missing required fields",
  "details": "title is required"
}
```

## Power Automate Integration

### Step 1: HTTP Action

1. Add **HTTP** action in Power Automate
2. Configure:
   - Method: `POST`
   - URI: `https://your-vercel-app.vercel.app/api/generate-doc`
   - Headers:
     ```json
     {
       "Content-Type": "application/json"
     }
     ```
   - Body:
     ```json
     {
       "title": "@{triggerBody()?['title']}",
       "problemStatement": "@{triggerBody()?['problemStatement']}",
       "objectives": "@{triggerBody()?['objectives']}",
       "requirements": "@{triggerBody()?['requirements']}",
       "manualSteps": @{triggerBody()?['manualSteps']},
       "automationSteps": @{triggerBody()?['automationSteps']}
     }
     ```

### Step 2: Create File Action

1. Add **Create file** action (OneDrive, SharePoint, etc.)
2. Configure:
   - File name: `@{body('HTTP')['fileName']}`
   - File content: `@{base64ToBinary(body('HTTP')['fileBase64'])}`

### Step 3: Send Notification (Optional)

Send email with link to generated document.

## Environment Variables

Required for Vercel deployment:

```bash
# Napkin AI API Key (required for diagram generation)
NAPKIN_AI_API_KEY=your_napkin_ai_key

# Optional: API authentication
API_SECRET_KEY=your_secret_key
```

## Document Structure

Generated documents include:

1. **Title** (Heading 1, centered)
2. **Problem Statement** (Heading 2 + paragraph)
3. **Objectives** (Heading 2 + paragraph)
4. **Requirements** (Heading 2 + paragraph)
5. **Manual Process Steps** (Heading 2 + numbered list)
6. **Automation Process Steps** (Heading 2 + numbered list)
7. **Process Flow Diagram** (Heading 2 + embedded image)

## Error Handling

The API includes comprehensive error handling:

- **400 Bad Request**: Missing or invalid input fields
- **500 Internal Server Error**: Document generation or Napkin AI failure
- **Fallback**: Uses placeholder image if Napkin AI is unavailable

## Testing

### Using cURL

```bash
curl -X POST https://your-app.vercel.app/api/generate-doc \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Automation Project",
    "problemStatement": "Manual processes are slow",
    "objectives": "Automate and speed up",
    "requirements": "Integration with existing systems",
    "manualSteps": ["Step 1", "Step 2", "Step 3"],
    "automationSteps": ["Auto 1", "Auto 2", "Auto 3"]
  }'
```

### Using fetch() in Browser

```typescript
const response = await fetch('/api/generate-doc', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'My Automation Project',
    problemStatement: 'Too much manual work',
    objectives: 'Automate everything',
    requirements: 'Cloud-based solution',
    manualSteps: ['Manual step 1', 'Manual step 2'],
    automationSteps: ['Automated step 1', 'Automated step 2'],
  }),
})

const data = await response.json()

// Download the file
const link = document.createElement('a')
link.href = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${data.fileBase64}`
link.download = data.fileName
link.click()
```

## Vercel Deployment

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `NAPKIN_AI_API_KEY`
4. Deploy

### Deployment Considerations

- **Max response size**: 4.5MB on Hobby plan, 6MB on Pro
- **Timeout**: 10 seconds on Hobby, 60s on Pro
- **Memory**: 1024MB default
- For large documents with many images, consider Pro plan

## Production Hardening

### 1. Add API Key Authentication

```typescript
export async function POST(request: NextRequest) {
  const apiKey = request.headers.get('X-API-Key')
  if (apiKey !== process.env.API_SECRET_KEY) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // ... rest of code
}
```

### 2. Rate Limiting

Use Vercel's rate limiting or Upstash Redis:

```typescript
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 m'),
})
```

### 3. Input Validation with Zod

```typescript
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1).max(200),
  problemStatement: z.string().min(1).max(2000),
  objectives: z.string().min(1).max(2000),
  requirements: z.string().min(1).max(2000),
  manualSteps: z.array(z.string()).min(1).max(20),
  automationSteps: z.array(z.string()).min(1).max(20),
})
```

### 4. Logging and Monitoring

Use Vercel Analytics and Logging:

```typescript
import { track } from '@vercel/analytics/server'

await track('document_generated', {
  title: body.title,
  stepCount: body.manualSteps.length + body.automationSteps.length,
})
```

## Troubleshooting

### Napkin AI not working

- Verify `NAPKIN_AI_API_KEY` is set correctly
- Check Napkin AI API status
- API will fallback to placeholder image automatically

### Power Automate "Invalid file content" error

- Ensure using `base64ToBinary()` function
- Verify response JSON structure matches expected format

### Document too large

- Reduce image size in diagram transformation
- Compress images before embedding
- Consider splitting into multiple documents

## Support

For issues with:
- **API**: Check Vercel logs
- **Power Automate**: Verify flow configuration
- **Napkin AI**: Contact Napkin AI support
