import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { manualSteps, automationSteps } = body

    const manualStepsArray = manualSteps ? manualSteps.split("\n").filter((step: string) => step.trim()) : []
    const automationStepsArray = automationSteps
      ? automationSteps.split("\n").filter((step: string) => step.trim())
      : []

    // Generate Mermaid syntax
    const mermaidCode = generateMermaidSyntax(manualStepsArray, automationStepsArray)

    // Fetch PNG from Kroki
    const krokiUrl = "https://kroki.io/mermaid/png"
    const response = await fetch(krokiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: mermaidCode,
    })

    if (!response.ok) {
      throw new Error(`Kroki API error: ${response.status}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString("base64")

    return NextResponse.json({
      diagramBase64: base64,
      mermaidCode,
    })
  } catch (error) {
    console.error("Error generating preview:", error)
    return NextResponse.json(
      {
        error: "Failed to generate diagram preview",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

function generateMermaidSyntax(manualSteps: string[], automationSteps: string[]): string {
  let mermaid = "flowchart TD\n"
  mermaid += "    Start([Start Process])\n"

  let nodeId = 1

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

    if (manualSteps.length > 0) {
      mermaid += `    Transform --> ${autoNodes[0]}\n`
    } else {
      mermaid += `    Start --> ${autoNodes[0]}\n`
    }

    for (let i = 0; i < autoNodes.length - 1; i++) {
      mermaid += `    ${autoNodes[i]} --> ${autoNodes[i + 1]}\n`
    }

    mermaid += `    ${autoNodes[autoNodes.length - 1]} --> End([End Process])\n`
  }

  mermaid += "    style Start fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"
  mermaid += "    style End fill:#e3f2fd,stroke:#2196f3,stroke-width:2px\n"

  return mermaid
}
