'use client'

import { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Mail, Send, RefreshCw, Trash2, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

type ToneOption = 'Professional' | 'Friendly' | 'Formal' | 'Casual'

interface ComposeState {
  recipient: string
  subject: string
  context: string
  tone: ToneOption
}

interface DraftState {
  draft: string
  isEditing: boolean
}

interface SendState {
  isSending: boolean
  isSuccess: boolean
  successMessage: string
  errorMessage: string
}

export default function HomePage() {
  const [compose, setCompose] = useState<ComposeState>({
    recipient: '',
    subject: '',
    context: '',
    tone: 'Professional'
  })

  const [draft, setDraft] = useState<DraftState>({
    draft: '',
    isEditing: false
  })

  const [send, setSend] = useState<SendState>({
    isSending: false,
    isSuccess: false,
    successMessage: '',
    errorMessage: ''
  })

  const [isGenerating, setIsGenerating] = useState(false)
  const draftTextareaRef = useRef<HTMLTextAreaElement>(null)

  const isValidEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleGenerateDraft = async () => {
    if (!compose.recipient || !isValidEmail(compose.recipient)) {
      setSend({ ...send, errorMessage: 'Please enter a valid recipient email address' })
      return
    }

    if (!compose.subject.trim()) {
      setSend({ ...send, errorMessage: 'Please enter an email subject' })
      return
    }

    if (!compose.context.trim()) {
      setSend({ ...send, errorMessage: 'Please enter email context or instructions' })
      return
    }

    setIsGenerating(true)
    setSend({ isSending: false, isSuccess: false, successMessage: '', errorMessage: '' })

    try {
      const prompt = `Generate a ${compose.tone} email with these details:
Recipient: ${compose.recipient}
Subject: ${compose.subject}
Context: ${compose.context}

Create only the email body (no subject, no recipient). Keep it professional, clear, and concise.`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          agent_id: '6932985de6ce9b78c3893e5d'
        })
      })

      const data = await response.json()

      if (data.success) {
        const emailContent = data.response
          ?? data.raw_response
          ?? 'Unable to generate email draft'

        setDraft({
          draft: typeof emailContent === 'string' ? emailContent : JSON.stringify(emailContent),
          isEditing: false
        })
        setSend({ isSending: false, isSuccess: false, successMessage: '', errorMessage: '' })
      } else {
        setSend({
          isSending: false,
          isSuccess: false,
          successMessage: '',
          errorMessage: 'Failed to generate email draft. Please try again.'
        })
      }
    } catch (error) {
      setSend({
        isSending: false,
        isSuccess: false,
        successMessage: '',
        errorMessage: 'Error generating draft. Please try again.'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRegenerate = async () => {
    await handleGenerateDraft()
  }

  const handleSendEmail = async () => {
    if (!draft.draft.trim()) {
      setSend({
        isSending: false,
        isSuccess: false,
        successMessage: '',
        errorMessage: 'Draft is empty'
      })
      return
    }

    const finalContent = draftTextareaRef.current?.value || draft.draft

    setSend({ isSending: true, isSuccess: false, successMessage: '', errorMessage: '' })

    try {
      const sendPrompt = `Send this email:
To: ${compose.recipient}
Subject: ${compose.subject}
Body: ${finalContent}

Use the Gmail tool to send this email. Return a confirmation that the email has been sent.`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: sendPrompt,
          agent_id: '6932985de6ce9b78c3893e5d'
        })
      })

      const data = await response.json()

      if (data.success) {
        setSend({
          isSending: false,
          isSuccess: true,
          successMessage: `Email sent successfully to ${compose.recipient}`,
          errorMessage: ''
        })

        setTimeout(() => {
          handleClear()
        }, 2000)
      } else {
        setSend({
          isSending: false,
          isSuccess: false,
          successMessage: '',
          errorMessage: 'Failed to send email. Please try again.'
        })
      }
    } catch (error) {
      setSend({
        isSending: false,
        isSuccess: false,
        successMessage: '',
        errorMessage: 'Error sending email. Please try again.'
      })
    }
  }

  const handleClear = () => {
    setCompose({
      recipient: '',
      subject: '',
      context: '',
      tone: 'Professional'
    })
    setDraft({
      draft: '',
      isEditing: false
    })
    setSend({
      isSending: false,
      isSuccess: false,
      successMessage: '',
      errorMessage: ''
    })
  }

  const hasError = send.errorMessage.length > 0
  const showSuccess = send.isSuccess

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Mail className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Gmail Sender</h1>
          </div>
          <p className="text-gray-600">Compose and send professional emails with AI assistance</p>
        </div>

        {/* Main Compose Card */}
        <Card className="shadow-lg border-0 mb-6">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
            <CardTitle>Compose Email</CardTitle>
            <CardDescription className="text-blue-100">
              Enter email details and let AI help draft your message
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6">
            <div className="space-y-5">
              {/* Recipient Input */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Recipient Email</label>
                <Input
                  type="email"
                  placeholder="recipient@email.com"
                  value={compose.recipient}
                  onChange={(e) =>
                    setCompose({ ...compose, recipient: e.target.value })
                  }
                  disabled={isGenerating || send.isSending}
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              {/* Subject Input */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Subject Line
                </label>
                <Input
                  type="text"
                  placeholder="Email subject"
                  maxLength={200}
                  value={compose.subject}
                  onChange={(e) =>
                    setCompose({ ...compose, subject: e.target.value })
                  }
                  disabled={isGenerating || send.isSending}
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500">{compose.subject.length}/200</p>
              </div>

              {/* Context Textarea */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Email Context
                </label>
                <Textarea
                  placeholder="Describe what you want to say. Example: Thank them for the demo and ask about next steps"
                  value={compose.context}
                  onChange={(e) =>
                    setCompose({ ...compose, context: e.target.value })
                  }
                  disabled={isGenerating || send.isSending}
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 min-h-24 resize-none"
                />
              </div>

              {/* Tone Selector */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Email Tone
                </label>
                <Select
                  value={compose.tone}
                  onValueChange={(value) =>
                    setCompose({
                      ...compose,
                      tone: value as ToneOption
                    })
                  }
                  disabled={isGenerating || send.isSending}
                >
                  <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Friendly">Friendly</SelectItem>
                    <SelectItem value="Formal">Formal</SelectItem>
                    <SelectItem value="Casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Error Alert */}
              {hasError && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription className="text-red-600 ml-2">
                    {send.errorMessage}
                  </AlertDescription>
                </Alert>
              )}

              {/* Success Alert */}
              {showSuccess && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <AlertDescription className="text-green-600 ml-2">
                    {send.successMessage}
                  </AlertDescription>
                </Alert>
              )}

              {/* Generate Draft Button */}
              {!draft.draft && (
                <Button
                  onClick={handleGenerateDraft}
                  disabled={isGenerating || send.isSending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 h-auto"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Draft...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Generate Draft
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Draft Display Card */}
        {draft.draft && (
          <Card className="shadow-lg border-0 mb-6">
            <CardHeader className="bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-t-lg">
              <CardTitle className="text-lg">Email Draft</CardTitle>
            </CardHeader>

            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Draft Preview */}
                <Textarea
                  ref={draftTextareaRef}
                  defaultValue={draft.draft}
                  placeholder="Email draft will appear here"
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 min-h-48 resize-none font-mono text-sm"
                />

                {/* Email Details Summary */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-2 border border-gray-200">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">To:</p>
                    <p className="text-sm text-gray-900">{compose.recipient}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Subject:</p>
                    <p className="text-sm text-gray-900">{compose.subject}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleRegenerate}
                    disabled={send.isSending}
                    variant="outline"
                    className="flex-1 text-gray-700 border-gray-300 hover:bg-gray-50"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Regenerate
                  </Button>

                  <Button
                    onClick={() => {
                      setDraft({ draft: '', isEditing: false })
                      setSend({
                        isSending: false,
                        isSuccess: false,
                        successMessage: '',
                        errorMessage: ''
                      })
                    }}
                    variant="outline"
                    className="flex-1 text-gray-700 border-gray-300 hover:bg-gray-50"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear
                  </Button>

                  <Button
                    onClick={handleSendEmail}
                    disabled={send.isSending}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
                  >
                    {send.isSending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Email
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center text-sm text-gray-600 mt-8">
          <p>Professional email composition powered by AI</p>
        </div>
      </div>
    </div>
  )
}
