import type { LoaderFunctionArgs } from "react-router"
import { useLoaderData } from "react-router"
import { useState, useRef, useEffect } from "react"
import {
  IconPlus,
  IconDownload,
  IconPaperclip,
  IconSend,
  IconSparkles,
  IconEye,
  IconTrendingUp,
} from "@tabler/icons-react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Legend } from "recharts"

import { AppSidebar } from "~/components/app-sidebar"
import { SiteHeader } from "~/components/site-header"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import type { ChartConfig } from "~/components/ui/chart"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/chart"
import {
  SidebarInset,
  SidebarProvider,
} from "~/components/ui/sidebar"
import { ScrollArea } from "~/components/ui/scroll-area"

// TypeScript Interfaces
interface ChatMessage {
  id: string
  sender: "user" | "ai"
  content: React.ReactNode
  timestamp: Date
}

interface HighRiskAsset {
  rank: number
  assetId: string
  riskScore: number
  riskLevel: string
  keyIssue: string
}

interface CorrosionDataPoint {
  month: string
  pipeC305: number
  pumpA101: number
}

interface CopilotData {
  chatHistory: ChatMessage[]
  corrosionData: CorrosionDataPoint[]
  highRiskAssets: HighRiskAsset[]
}

// Loader function
export async function loader({ request }: LoaderFunctionArgs) {
  // Mock data - in production, fetch from API
  const data: CopilotData = {
    highRiskAssets: [
      {
        rank: 1,
        assetId: "Pipe-C305",
        riskScore: 7.8,
        riskLevel: "High",
        keyIssue: "Wall thickness below minimum",
      },
      {
        rank: 2,
        assetId: "Tank-B203",
        riskScore: 7.5,
        riskLevel: "High",
        keyIssue: "Critical corrosion on north wall",
      },
      {
        rank: 3,
        assetId: "Pump-A101",
        riskScore: 6.2,
        riskLevel: "Medium",
        keyIssue: "Accelerated corrosion observed",
      },
    ],
    corrosionData: [
      { month: "Jan", pipeC305: 0.2, pumpA101: 0.15 },
      { month: "Feb", pipeC305: 0.25, pumpA101: 0.18 },
      { month: "Mar", pipeC305: 0.3, pumpA101: 0.2 },
      { month: "Apr", pipeC305: 0.38, pumpA101: 0.22 },
      { month: "May", pipeC305: 0.45, pumpA101: 0.25 },
      { month: "Jun", pipeC305: 0.55, pumpA101: 0.27 },
      { month: "Jul", pipeC305: 0.68, pumpA101: 0.29 },
      { month: "Aug", pipeC305: 0.82, pumpA101: 0.31 },
      { month: "Sep", pipeC305: 1.0, pumpA101: 0.33 },
      { month: "Oct", pipeC305: 1.25, pumpA101: 0.35 },
      { month: "Nov", pipeC305: 1.55, pumpA101: 0.37 },
      { month: "Dec", pipeC305: 1.9, pumpA101: 0.39 },
    ],
    chatHistory: [],
  }

  return data
}

// Chart configuration
const corrosionChartConfig = {
  pipeC305: {
    label: "Pipe-C305",
    color: "hsl(var(--chart-5))",
  },
  pumpA101: {
    label: "Pump-A101",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

// Suggested prompts
const suggestedPrompts = [
  "Summarize asset health for all pumps",
  "Draft an inspection report for Tank-B203",
  "What's the ROI of our current schedule?",
  "Show me all assets with >0.5 mm/year corrosion",
  "Generate a risk assessment for Unit 3",
  "Compare deferral savings this quarter",
]

export default function CopilotPage() {
  const data = useLoaderData<typeof loader>()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Initialize chat with mock conversation
  useEffect(() => {
    const initialMessages: ChatMessage[] = [
      {
        id: "msg-1",
        sender: "ai",
        timestamp: new Date(Date.now() - 300000),
        content: (
          <div>
            <p>
              Hi, I'm your AI Copilot. I can help you analyze inspection data, prioritize
              assets, and draft reports. How can I help you today?
            </p>
          </div>
        ),
      },
      {
        id: "msg-2",
        sender: "user",
        timestamp: new Date(Date.now() - 240000),
        content: "What are my top 3 highest-risk assets right now?",
      },
      {
        id: "msg-3",
        sender: "ai",
        timestamp: new Date(Date.now() - 180000),
        content: (
          <div className="space-y-4">
            <p>Here are your top 3 high-risk assets based on the latest data:</p>

            <div className="grid gap-3 md:grid-cols-3">
              {data.highRiskAssets.map((asset) => (
                <Card key={asset.assetId} className="bg-muted/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">
                        {asset.rank}. {asset.assetId}
                      </CardTitle>
                      <Badge variant="destructive">{asset.riskLevel}</Badge>
                    </div>
                    <CardDescription>Risk: {asset.riskScore}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm">
                      <strong>Key Issue:</strong> {asset.keyIssue}
                    </p>
                    <Button variant="outline" size="sm" className="w-full">
                      <IconEye className="mr-2 size-3" />
                      View Asset
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <p>
              I recommend scheduling inspections for <strong>Pipe-C305</strong> and{" "}
              <strong>Tank-B203</strong> immediately.
            </p>

            <Button variant="default" size="sm">
              <IconPlus className="mr-2 size-4" />
              Create inspection jobs for these
            </Button>
          </div>
        ),
      },
      {
        id: "msg-4",
        sender: "user",
        timestamp: new Date(Date.now() - 120000),
        content: "Compare the corrosion rate trends for Pipe-C305 and Pump-A101.",
      },
      {
        id: "msg-5",
        sender: "ai",
        timestamp: new Date(Date.now() - 60000),
        content: (
          <div className="space-y-4">
            <p>
              Certainly. Here is the corrosion rate comparison for the past 12 months:
            </p>

            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle className="text-base">Corrosion Rate Trend (mm/year)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={corrosionChartConfig} className="h-[300px] w-full">
                  <LineChart
                    data={data.corrosionData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis label={{ value: "mm/year", angle: -90, position: "insideLeft" }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="pipeC305"
                      stroke="hsl(var(--chart-5))"
                      strokeWidth={2}
                      name="Pipe-C305"
                      dot={{ fill: "hsl(var(--chart-5))" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="pumpA101"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={2}
                      name="Pump-A101"
                      dot={{ fill: "hsl(var(--chart-1))" }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <p>
              As you can see, the corrosion on <strong className="text-red-500">Pipe-C305</strong>{" "}
              is accelerating much faster than on <strong className="text-blue-500">Pump-A101</strong>.
              The rate has increased from 0.2 mm/year to 1.9 mm/year - nearly 10x growth.
            </p>

            <div className="bg-orange-50 dark:bg-orange-950/20 border-orange-500 flex items-start gap-2 rounded-lg border-l-4 p-3">
              <IconTrendingUp className="text-orange-500 mt-0.5 size-5 shrink-0" />
              <div>
                <p className="font-medium">Critical Acceleration Detected</p>
                <p className="text-muted-foreground text-sm">
                  Pipe-C305 should be moved to the top of your inspection priority list.
                </p>
              </div>
            </div>
          </div>
        ),
      },
    ]

    setMessages(initialMessages)
  }, [data])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  const handleSend = () => {
    if (!inputValue.trim()) return

    // Add user message
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      timestamp: new Date(),
      content: inputValue,
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")

    // Simulate AI response after a delay
    setTimeout(() => {
      const aiMessage: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        sender: "ai",
        timestamp: new Date(),
        content: (
          <div className="space-y-3">
            <p>
              I'm processing your request. In a production environment, this would connect to a
              live AI model to provide real-time insights based on your inspection data.
            </p>
            <div className="bg-muted flex items-center gap-2 rounded-lg p-3">
              <IconSparkles className="text-primary size-5" />
              <p className="text-sm">
                Try asking about specific assets, generating reports, or comparing trends!
              </p>
            </div>
          </div>
        ),
      }
      setMessages((prev) => [...prev, aiMessage])
    }, 1000)
  }

  const handlePromptClick = (prompt: string) => {
    setInputValue(prompt)
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleNewChat = () => {
    setMessages([
      {
        id: `msg-new-${Date.now()}`,
        sender: "ai",
        timestamp: new Date(),
        content: (
          <div>
            <p>
              New chat started. How can I help you analyze your inspection data today?
            </p>
          </div>
        ),
      },
    ])
  }

  const handleExportChat = () => {
    // In production, export chat history to PDF or text file
    console.log("Exporting chat history:", messages)
    alert("Chat export functionality would be implemented here!")
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex h-[calc(100vh-var(--header-height))] flex-col">
          {/* Top Section - Header */}
          <div className="border-b p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                  <IconSparkles className="text-primary size-6" />
                  AI Copilot
                </h1>
                <p className="text-muted-foreground text-sm">
                  Your intelligent assistant for inspection management
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleNewChat}>
                  <IconPlus className="mr-2 size-4" />
                  New Chat
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportChat}>
                  <IconDownload className="mr-2 size-4" />
                  Export
                </Button>
              </div>
            </div>
          </div>

          {/* Middle Section - Chat History */}
          <ScrollArea ref={scrollAreaRef} className="flex-1 p-4 lg:p-6">
            <div className="mx-auto max-w-4xl space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] ${
                      message.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-lg p-4"
                        : "space-y-2"
                    }`}
                  >
                    {message.sender === "ai" ? (
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full">
                          <IconSparkles className="size-4" />
                        </div>
                        <Card className="flex-1">
                          <CardContent className="p-4">
                            <div className="prose prose-sm dark:prose-invert max-w-none">
                              {message.content}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ) : (
                      <div className="text-sm">{message.content}</div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Bottom Section - Input Area */}
          <div className="border-t p-4 lg:p-6">
            <div className="mx-auto max-w-4xl space-y-4">
              {/* Suggested Prompts */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {suggestedPrompts.map((prompt, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={() => handlePromptClick(prompt)}
                  >
                    {prompt}
                  </Button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="shrink-0">
                  <IconPaperclip className="size-4" />
                  <span className="sr-only">Attach file</span>
                </Button>
                <Input
                  placeholder="Ask the AI Copilot..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button onClick={handleSend} className="shrink-0">
                  <IconSend className="mr-2 size-4" />
                  Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
