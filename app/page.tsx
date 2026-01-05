"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Download, Loader2, FileCheck, Sparkles } from "lucide-react"

interface FormData {
  title: string
  problemStatement: string
  objectives: string
  requirements: string
  manualSteps: string
  automationSteps: string
}

export default function Home() {
  const [formData, setFormData] = useState<FormData>({
    title: "",
    problemStatement: "",
    objectives: "",
    requirements: "",
    manualSteps: "",
    automationSteps: "",
  })

  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedFile, setGeneratedFile] = useState<{ fileName: string; fileBase64: string } | null>(null)

  const [diagramPreview, setDiagramPreview] = useState<string | null>(null)
  const [isLoadingPreview, setIsLoadingPreview] = useState(false)
  const [previewError, setPreviewError] = useState<string | null>(null)

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsGenerating(true)
    setGeneratedFile(null)

    try {
      const response = await fetch("/api/generate-doc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to generate document")
      }

      const result = await response.json()
      setGeneratedFile(result)
    } catch (error) {
      console.error("Error generating document:", error)
      alert("Failed to generate document. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePreviewDiagram = async () => {
    if (!formData.manualSteps && !formData.automationSteps) {
      setPreviewError("Please add manual or automation steps to preview the diagram")
      return
    }

    setIsLoadingPreview(true)
    setPreviewError(null)

    try {
      const response = await fetch("/api/preview-diagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manualSteps: formData.manualSteps,
          automationSteps: formData.automationSteps,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate diagram preview")
      }

      const result = await response.json()
      setDiagramPreview(result.diagramBase64)
    } catch (error) {
      console.error("Error generating diagram preview:", error)
      setPreviewError("Failed to generate diagram preview. Please try again.")
    } finally {
      setIsLoadingPreview(false)
    }
  }

  const handleDownload = () => {
    if (!generatedFile) return

    const linkSource = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${generatedFile.fileBase64}`
    const downloadLink = document.createElement("a")
    downloadLink.href = linkSource
    downloadLink.download = generatedFile.fileName
    downloadLink.click()
  }

  const isFormValid = formData.title && formData.problemStatement && formData.objectives

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-balance">Process Documentation Generator</h1>
              <p className="text-sm text-muted-foreground">Automated document creation with PlantUML diagrams</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold mb-2 text-balance">Create Professional Documentation</h2>
          <p className="text-muted-foreground text-pretty">
            Generate comprehensive process documentation with automated flow diagrams and structured content
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Document Title */}
          <Card>
            <CardHeader>
              <CardTitle>Document Information</CardTitle>
              <CardDescription>Basic information about your process document</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="title">Document Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Customer Onboarding Process"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  required
                  className="bg-background"
                />
              </div>
            </CardContent>
          </Card>

          {/* Problem Statement */}
          <Card>
            <CardHeader>
              <CardTitle>Problem Statement</CardTitle>
              <CardDescription>Describe the problem or challenge this process addresses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="problemStatement">Problem Description *</Label>
                <Textarea
                  id="problemStatement"
                  placeholder="Describe the business problem or need..."
                  value={formData.problemStatement}
                  onChange={(e) => handleInputChange("problemStatement", e.target.value)}
                  required
                  rows={4}
                  className="bg-background resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Objectives */}
          <Card>
            <CardHeader>
              <CardTitle>Objectives</CardTitle>
              <CardDescription>Define the goals and desired outcomes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="objectives">Process Objectives *</Label>
                <Textarea
                  id="objectives"
                  placeholder="List the key objectives and goals..."
                  value={formData.objectives}
                  onChange={(e) => handleInputChange("objectives", e.target.value)}
                  required
                  rows={4}
                  className="bg-background resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>Requirements</CardTitle>
              <CardDescription>Specify prerequisites and requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="requirements">Process Requirements</Label>
                <Textarea
                  id="requirements"
                  placeholder="List any requirements, tools, or resources needed..."
                  value={formData.requirements}
                  onChange={(e) => handleInputChange("requirements", e.target.value)}
                  rows={4}
                  className="bg-background resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Manual Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Manual Process Steps</CardTitle>
              <CardDescription>Document the current manual workflow</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="manualSteps">Manual Steps</Label>
                <Textarea
                  id="manualSteps"
                  placeholder="Describe the manual process steps..."
                  value={formData.manualSteps}
                  onChange={(e) => handleInputChange("manualSteps", e.target.value)}
                  rows={6}
                  className="bg-background resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Automation Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Automation Strategy</CardTitle>
              <CardDescription>Define the automated or improved workflow</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="automationSteps">Automation Steps</Label>
                <Textarea
                  id="automationSteps"
                  placeholder="Describe the automated process steps..."
                  value={formData.automationSteps}
                  onChange={(e) => handleInputChange("automationSteps", e.target.value)}
                  rows={6}
                  className="bg-background resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Diagram Preview Section */}
          {(formData.manualSteps || formData.automationSteps) && (
            <Card>
              <CardHeader>
                <CardTitle>Process Flow Diagram Preview</CardTitle>
                <CardDescription>Preview how your IoT process flow will look in the document</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  type="button"
                  onClick={handlePreviewDiagram}
                  disabled={isLoadingPreview}
                  variant="outline"
                  className="w-full bg-transparent"
                >
                  {isLoadingPreview ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Preview...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Diagram Preview
                    </>
                  )}
                </Button>

                {previewError && (
                  <div className="p-4 bg-destructive/10 border border-destructive rounded-lg">
                    <p className="text-sm text-destructive">{previewError}</p>
                  </div>
                )}

                {diagramPreview && (
                  <div className="border border-border rounded-lg p-4 bg-card">
                    <img
                      src={`data:image/png;base64,${diagramPreview}`}
                      alt="Process Flow Diagram Preview"
                      className="w-full h-auto rounded"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Generate Button */}
          <div className="flex flex-col items-center gap-4 pt-4">
            <Button type="submit" size="lg" disabled={!isFormValid || isGenerating} className="min-w-[200px]">
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Document
                </>
              )}
            </Button>

            {/* Success State */}
            {generatedFile && !isGenerating && (
              <Card className="w-full bg-accent/10 border-accent">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
                        <FileCheck className="w-6 h-6 text-accent" />
                      </div>
                      <div>
                        <p className="font-semibold">Document Generated Successfully!</p>
                        <p className="text-sm text-muted-foreground">{generatedFile.fileName}</p>
                      </div>
                    </div>
                    <Button onClick={handleDownload} size="lg" variant="default">
                      <Download className="w-5 h-5 mr-2" />
                      Download Document
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </form>

        {/* Footer Info */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>Documents include automatically generated IoT process flow diagrams using Mermaid and Kroki</p>
        </div>
      </main>
    </div>
  )
}
