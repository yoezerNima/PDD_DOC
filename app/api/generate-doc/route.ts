import { type NextRequest, NextResponse } from "next/server"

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
    if (!body.manualSteps && !body.automationSteps) {
      return NextResponse.json({ error: "At least one of manualSteps or automationSteps is required" }, { status: 400 })
    }

    const manualStepsArray = body.manualSteps ? body.manualSteps.split("\n").filter((step) => step.trim()) : []
    const automationStepsArray = body.automationSteps
      ? body.automationSteps.split("\n").filter((step) => step.trim())
      : []

    console.log("Generating manual process diagram...")
    const manualDiagramBuffer = await generateManualProcessDiagram(manualStepsArray)

    console.log("Generating automation process diagram...")
    const automationDiagramBuffer = await generateAutomationProcessDiagram(automationStepsArray)

    return NextResponse.json({
      manualDiagramBase64: manualDiagramBuffer.toString("base64"),
      automationDiagramBase64: automationDiagramBuffer.toString("base64"),
    })
  } catch (error) {
    console.error("Error generating diagrams:", error)
    return NextResponse.json(
      {
        error: "Failed to generate diagrams",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

async function generateManualProcessDiagram(manualSteps: string[]): Promise<Buffer> {
  if (manualSteps.length === 0) {
    return await generatePlaceholderImage("No Manual Steps")
  }

  try {
    const mermaidCode = generateManualMermaidSyntax(manualSteps)

    console.log("[v0] Generated Manual Mermaid syntax:", mermaidCode)

    const krokiUrl = "https://kroki.io/mermaid/png"

    const response = await fetch(krokiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: mermaidCode,
    })

    if (!response.ok) {
      console.error("[v0] Kroki API error:", response.status, response.statusText)
      throw new Error(`Kroki API error: ${response.status}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    const pngBuffer = Buffer.from(arrayBuffer)

    console.log("[v0] Successfully generated Manual PNG diagram, size:", pngBuffer.length, "bytes")

    return pngBuffer
  } catch (error) {
    console.error("[v0] Error generating manual diagram:", error)
    return await generatePlaceholderImage("Manual Process")
  }
}

async function generateAutomationProcessDiagram(automationSteps: string[]): Promise<Buffer> {
  if (automationSteps.length === 0) {
    return await generatePlaceholderImage("No Automation Steps")
  }

  try {
    const mermaidCode = generateAutomationMermaidSyntax(automationSteps)

    console.log("[v0] Generated Automation Mermaid syntax:", mermaidCode)

    const krokiUrl = "https://kroki.io/mermaid/png"

    const response = await fetch(krokiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: mermaidCode,
    })

    if (!response.ok) {
      console.error("[v0] Kroki API error:", response.status, response.statusText)
      throw new Error(`Kroki API error: ${response.status}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    const pngBuffer = Buffer.from(arrayBuffer)

    console.log("[v0] Successfully generated Automation PNG diagram, size:", pngBuffer.length, "bytes")

    return pngBuffer
  } catch (error) {
    console.error("[v0] Error generating automation diagram:", error)
    return await generatePlaceholderImage("Automation Process")
  }
}

function generateManualMermaidSyntax(manualSteps: string[]): string {
  let mermaid = "flowchart TD\n"
  mermaid += "    Start([Start Manual Process])\n"

  let nodeId = 1
  const manualNodes: string[] = []

  manualSteps.forEach((step) => {
    const cleanStep = step
      .replace(/["'`\n\r]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 60)
    const currentNode = `M${nodeId}`
    mermaid += `    ${currentNode}["${cleanStep}"]\n`
    manualNodes.push(currentNode)
    nodeId++
  })

  // Connect nodes
  mermaid += `    Start --> ${manualNodes[0]}\n`
  for (let i = 0; i < manualNodes.length - 1; i++) {
    mermaid += `    ${manualNodes[i]} --> ${manualNodes[i + 1]}\n`
  }
  mermaid += `    ${manualNodes[manualNodes.length - 1]} --> End([End Manual Process])\n`

  // Styling
  mermaid += "    style Start fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"
  mermaid += "    style End fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"

  manualNodes.forEach((node) => {
    mermaid += `    style ${node} fill:#ffe5e5,stroke:#ff6b6b,stroke-width:2px\n`
  })

  return mermaid
}

function generateAutomationMermaidSyntax(automationSteps: string[]): string {
  let mermaid = "flowchart TD\n"
  mermaid += "    Start([Start Automated Process])\n"

  let nodeId = 1
  const autoNodes: string[] = []

  automationSteps.forEach((step) => {
    const cleanStep = step
      .replace(/["'`\n\r]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 60)
    const currentNode = `A${nodeId}`
    mermaid += `    ${currentNode}["${cleanStep}"]\n`
    autoNodes.push(currentNode)
    nodeId++
  })

  // Connect nodes
  mermaid += `    Start --> ${autoNodes[0]}\n`
  for (let i = 0; i < autoNodes.length - 1; i++) {
    mermaid += `    ${autoNodes[i]} --> ${autoNodes[i + 1]}\n`
  }
  mermaid += `    ${autoNodes[autoNodes.length - 1]} --> End([End Automated Process])\n`

  // Styling
  mermaid += "    style Start fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"
  mermaid += "    style End fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"

  autoNodes.forEach((node) => {
    mermaid += `    style ${node} fill:#e5ffe5,stroke:#51cf66,stroke-width:2px\n`
  })

  return mermaid
}

async function generatePlaceholderImage(text = "Process Flow Diagram"): Promise<Buffer> {
  console.log("[v0] Using placeholder image for:", text)
  try {
    const encodedText = encodeURIComponent(text)
    const response = await fetch(`https://placehold.co/600x400/e2e8f0/1e293b.png?text=${encodedText}`)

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
