import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Alert, AlertDescription } from '../components/ui/alert'
import { testSupabaseConnection, testSupabaseSignUp, testSupabaseSignIn, testDatabaseAccess, inspectDatabaseTables, checkSearchPath } from '../lib/supabase-test'

export const SupabaseDebugger = () => {
  const [testEmail, setTestEmail] = useState('test@example.com')
  const [testPassword, setTestPassword] = useState('testpassword123')
  const [results, setResults] = useState<string[]>([])

  const addResult = (message: string) => {
    setResults(prev => [message, ...prev].slice(0, 10))
  }

  const runConnectionTest = async () => {
    addResult('🔍 Testing connection...')
    const result = await testSupabaseConnection()
    addResult(`Connection: ${result.success ? '✅ SUCCESS' : '❌ FAILED - ' + JSON.stringify(result.error)}`)
  }

  const runSignInTest = async () => {
    addResult(`🔍 Testing signin for ${testEmail}...`)
    const result = await testSupabaseSignIn(testEmail, testPassword)
    addResult(`Signin: ${result.success ? '✅ SUCCESS' : '❌ FAILED - ' + JSON.stringify(result.error)}`)
  }

  const runDatabaseTest = async () => {
    addResult('🔍 Testing database access...')
    const result = await testDatabaseAccess()
    addResult(`Database: ${result.success ? '✅ SUCCESS' : '❌ FAILED - ' + JSON.stringify(result.error)}`)
  }

  const runDatabaseInspection = async () => {
    addResult('🔍 Inspecting database tables...')
    const result = await inspectDatabaseTables()
    addResult(`Tables: ${result.success ? '✅ SUCCESS - Method: ' + result.method : '❌ FAILED - ' + JSON.stringify(result.error)}`)
    if (result.success && result.data) {
      addResult(`Found tables: ${JSON.stringify(result.data)}`)
    }
  }

  const runSearchPathCheck = async () => {
    addResult('🔍 Checking search path...')
    const result = await checkSearchPath()
    addResult(`Search Path: ${result.success ? '✅ SUCCESS - ' + JSON.stringify(result.data) : '❌ FAILED - ' + JSON.stringify(result.error)}`)
  }

  const runSignUpTest = async () => {
    addResult(`🔍 Testing signup for ${testEmail}...`)
    const result = await testSupabaseSignUp(testEmail, testPassword)
    addResult(`Signup: ${result.success ? '✅ SUCCESS' : '❌ FAILED - ' + JSON.stringify(result.error)}`)
  }

  const clearResults = () => {
    setResults([])
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Supabase Debug Console</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button onClick={runConnectionTest} variant="outline">
            Test Connection
          </Button>
          <Button onClick={runDatabaseTest} variant="outline">
            Test Database
          </Button>
          <Button onClick={runDatabaseInspection} variant="outline">
            Inspect Tables
          </Button>
          <Button onClick={runSearchPathCheck} variant="outline">
            Check Path
          </Button>
          <Button onClick={clearResults} variant="outline">
            Clear Results
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <Input
            placeholder="Test email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
          />
          <Input
            placeholder="Test password"
            type="password"
            value={testPassword}
            onChange={(e) => setTestPassword(e.target.value)}
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button onClick={runSignUpTest} className="flex-1">
            Test Sign Up
          </Button>
          <Button onClick={runSignInTest} variant="outline" className="flex-1">
            Test Sign In
          </Button>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold">Debug Results:</h3>
          <div className="max-h-96 overflow-y-auto space-y-1">
            {results.map((result, index) => (
              <Alert key={index} className="text-sm">
                <AlertDescription>{result}</AlertDescription>
              </Alert>
            ))}
          </div>
        </div>

        <Alert>
          <AlertDescription>
            <strong>Common 500 errors:</strong><br />
            • Auth not enabled in Supabase dashboard<br />
            • Email confirmation required but not configured<br />
            • Invalid project URL or API key<br />
            • Supabase service temporarily down
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}