import { type NextRequest, NextResponse } from "next/server"
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer, ImageRun } from "docx"

// Type definitions for API input
interface DocumentGenerationRequest {
  title: string
  problemStatement: string
  objectives: string
  requirements: string
  manualSteps: string
  automationSteps: string
}

export async function POST(request: NextRequest) {
  try {
    // Parse and validate input
    const body: DocumentGenerationRequest = await request.json()

    // Validate required fields
    if (!body.title || !body.problemStatement || !body.objectives) {
      return NextResponse.json(
        { error: "Missing required fields: title, problemStatement, or objectives" },
        { status: 400 },
      )
    }

    const manualStepsArray = body.manualSteps ? body.manualSteps.split("\n").filter((step) => step.trim()) : []
    const automationStepsArray = body.automationSteps
      ? body.automationSteps.split("\n").filter((step) => step.trim())
      : []

    console.log("Generating diagram with Kroki API...")
    const diagramImageBuffer = await generateProcessFlowDiagram(manualStepsArray, automationStepsArray)

    // Create Word document
    console.log("Creating Word document...")
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            // Title (Heading 1)
            new Paragraph({
              text: body.title,
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 },
            }),

            // Problem Statement Section
            new Paragraph({
              text: "Problem Statement",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 400, after: 200 },
            }),
            new Paragraph({
              children: [new TextRun(body.problemStatement)],
              spacing: { after: 300 },
            }),

            // Objectives Section
            new Paragraph({
              text: "Objectives",
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 400, after: 200 },
            }),
            new Paragraph({
              children: [new TextRun(body.objectives)],
              spacing: { after: 300 },
            }),

            // Requirements Section
            ...(body.requirements
              ? [
                  new Paragraph({
                    text: "Requirements",
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 400, after: 200 },
                  }),
                  new Paragraph({
                    children: [new TextRun(body.requirements)],
                    spacing: { after: 300 },
                  }),
                ]
              : []),

            // Manual Process Steps Section
            ...(manualStepsArray.length > 0
              ? [
                  new Paragraph({
                    text: "Manual Process Steps",
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 400, after: 200 },
                  }),
                  ...manualStepsArray.map(
                    (step, index) =>
                      new Paragraph({
                        children: [new TextRun(`${index + 1}. ${step}`)],
                        spacing: { after: 100 },
                      }),
                  ),
                ]
              : []),

            // Automation Process Steps Section
            ...(automationStepsArray.length > 0
              ? [
                  new Paragraph({
                    text: "Automation Process Steps",
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 400, after: 200 },
                  }),
                  ...automationStepsArray.map(
                    (step, index) =>
                      new Paragraph({
                        children: [new TextRun(`${index + 1}. ${step}`)],
                        spacing: { after: 100 },
                      }),
                  ),
                ]
              : []),

            // Process Flow Diagram Section
            ...(manualStepsArray.length > 0 || automationStepsArray.length > 0
              ? [
                  new Paragraph({
                    text: "Process Flow Diagram",
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 400, after: 200 },
                  }),
                  new Paragraph({
                    children: [
                      new ImageRun({
                        data: diagramImageBuffer,
                        transformation: {
                          width: 600,
                          height: 400,
                        },
                        type: 'png',
                      }),
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 300 },
                  }),
                ]
              : []),
          ],
        },
      ],
    })

    // Generate Word document buffer
    const buffer = await Packer.toBuffer(doc)

    // Convert to base64 for Power Automate
    const base64 = buffer.toString("base64")

    // Generate filename
    const sanitizedTitle = body.title.replace(/[^a-z0-9]/gi, "_").substring(0, 50)
    const fileName = `${sanitizedTitle}.docx`

    // Return JSON response compatible with Power Automate
    return NextResponse.json({
      fileName,
      fileBase64: base64,
    })
  } catch (error) {
    console.error("Error generating document:", error)
    return NextResponse.json(
      {
        error: "Failed to generate document",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

/**
 * Generate a process flow diagram using Kroki API with Mermaid syntax
 * Converts manual and automation steps into a visual flowchart
 */
async function generateProcessFlowDiagram(manualSteps: string[], automationSteps: string[]): Promise<Buffer> {
  try {
    const mermaidCode = generateMermaidSyntax(manualSteps, automationSteps)

    console.log("[v0] Generated Mermaid syntax:", mermaidCode)

    const krokiUrl = "https://kroki.io/mermaid/png"

    console.log("[v0] Fetching PNG diagram from Kroki API...")

    const response = await fetch(krokiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: mermaidCode,
    })

    if (!response.ok) {
      console.error("[v0] Kroki API error:", response.status, response.statusText)
      throw new Error(`Kroki API error: ${response.status} ${response.statusText}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    const pngBuffer = Buffer.from(arrayBuffer)

    console.log("[v0] Successfully generated PNG diagram, size:", pngBuffer.length, "bytes")

    return pngBuffer
  } catch (error) {
    console.error("[v0] Error generating Kroki diagram:", error)
    // Fallback to placeholder if Kroki fails
    return await generatePlaceholderImage()
  }
}

/**
 * Generate Mermaid flowchart syntax from process steps
 * Optimized for IoT systems with device, sensor, gateway, cloud, and user action flows
 */
function generateMermaidSyntax(manualSteps: string[], automationSteps: string[]): string {
  let mermaid = "flowchart TD\n"
  mermaid += "    Start([Start Process])\n"

  let nodeId = 1

  // Manual Process Section (often involving human intervention in IoT)
  if (manualSteps.length > 0) {
    mermaid += '    subgraph Manual["🔴 Manual Process"]\n'

    const manualNodes: string[] = []
    manualSteps.forEach((step) => {
      const cleanStep = step
        .replace(/["'`\n\r]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .substring(0, 60)
      const currentNode = `M${nodeId}`
      mermaid += `        ${currentNode}["${cleanStep}"]\n`
      manualNodes.push(currentNode)
      nodeId++
    })

    mermaid += "    end\n"
    mermaid += "    style Manual fill:#ffe5e5,stroke:#ff6b6b,stroke-width:2px\n\n"

    // Connect start to first manual node
    mermaid += `    Start --> ${manualNodes[0]}\n`
    for (let i = 0; i < manualNodes.length - 1; i++) {
      mermaid += `    ${manualNodes[i]} --> ${manualNodes[i + 1]}\n`
    }

    if (automationSteps.length > 0) {
      mermaid += `    ${manualNodes[manualNodes.length - 1]} --> Transform{{IoT Automation}}\n`
      mermaid += "    style Transform fill:#fff4e5,stroke:#ffa500,stroke-width:3px\n"
    } else {
      mermaid += `    ${manualNodes[manualNodes.length - 1]} --> End([End Process])\n`
    }
  }

  // Automated Process Section (IoT devices, sensors, gateways, cloud processing)
  if (automationSteps.length > 0) {
    mermaid += '    subgraph Auto["✅ Automated IoT Process"]\n'

    const autoNodes: string[] = []
    automationSteps.forEach((step) => {
      const cleanStep = step
        .replace(/["'`\n\r]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .substring(0, 60)
      const currentNode = `A${nodeId}`
      mermaid += `        ${currentNode}["${cleanStep}"]\n`
      autoNodes.push(currentNode)
      nodeId++
    })

    mermaid += "    end\n"
    mermaid += "    style Auto fill:#e5ffe5,stroke:#51cf66,stroke-width:2px\n\n"

    // Connect transform to first auto node or start to first auto node
    if (manualSteps.length > 0) {
      mermaid += `    Transform --> ${autoNodes[0]}\n`
    } else {
      mermaid += `    Start --> ${autoNodes[0]}\n`
    }

    // Connect auto nodes
    for (let i = 0; i < autoNodes.length - 1; i++) {
      mermaid += `    ${autoNodes[i]} --> ${autoNodes[i + 1]}\n`
    }

    mermaid += `    ${autoNodes[autoNodes.length - 1]} --> End([End Process])\n`
  }

  mermaid += "    style Start fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"
  mermaid += "    style End fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"

  return mermaid
}

async function generatePlaceholderImage(): Promise<Buffer> {
  console.log("[v0] Using placeholder image...")
  try {
    // Use placeholder image service
    const response = await fetch("https://placehold.co/600x400/e2e8f0/1e293b.png?text=Process+Flow+Diagram")

    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer()
      return Buffer.from(arrayBuffer)
    }
  } catch (error) {
    console.error("[v0] Error fetching placeholder:", error)
  }

  // Minimal 1x1 transparent PNG as last resort
  const minimalPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00, 0x0a, 0x49,
    0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00, 0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00,
    0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
  ])
  return minimalPng
}
