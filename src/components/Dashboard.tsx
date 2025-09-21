import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar'
import { useConfirmation } from '../components/ui/confirmation-dialog'
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader, 
  SidebarInset, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider, 
  SidebarTrigger 
} from '../components/ui/sidebar'
import { 
  LayoutDashboard, 
  FolderOpen, 
  Users, 
  DollarSign, 
  LogOut, 
  TestTube 
} from 'lucide-react'
import { testSupabaseConnection } from '../lib/supabase-test'
import { DashboardOverview } from './dashboard/DashboardOverview'
import { ProjectsManager } from './dashboard/ProjectsManager'
import { ClientsManager } from './dashboard/ClientsManager'
import { RevenueManager } from './dashboard/RevenueManager'

type ActiveSection = 'overview' | 'projects' | 'clients' | 'revenue'

const navigationItems = [
  {
    id: 'overview' as const,
    title: 'Overview',
    icon: LayoutDashboard,
    description: 'Dashboard overview and analytics'
  },
  {
    id: 'projects' as const,
    title: 'Projects',
    icon: FolderOpen,
    description: 'Manage your development projects'
  },
  {
    id: 'clients' as const,
    title: 'Clients',
    icon: Users,
    description: 'Client relationship management'
  },
  {
    id: 'revenue' as const,
    title: 'Revenue',
    icon: DollarSign,
    description: 'Track payments and revenue'
  }
]

export const Dashboard = () => {
  const { user, signOut } = useAuth()
  const [activeSection, setActiveSection] = useState<ActiveSection>('overview')
  const { ConfirmationDialog, confirm } = useConfirmation()

  useEffect(() => {
    // Test connection on component mount
    testSupabaseConnection()
  }, [])

  const handleLogout = async () => {
    await signOut()
  }

  const handleTestConnection = async () => {
    const result = await testSupabaseConnection()
    const errorMessage = result.error && typeof result.error === 'object' && 'message' in result.error 
      ? (result.error as { message: string }).message 
      : 'Unknown error'
    
    await confirm({
      title: result.success ? 'Connection Test Successful' : 'Connection Test Failed',
      description: result.success 
        ? 'Database connection is working properly!' 
        : `Connection failed: ${errorMessage}`,
      confirmText: 'OK',
      variant: result.success ? 'default' : 'destructive'
    })
  }

  const userInitials = user?.email ? user.email.slice(0, 2).toUpperCase() : 'U'

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'overview':
        return <DashboardOverview />
      case 'projects':
        return <ProjectsManager />
      case 'clients':
        return <ClientsManager />
      case 'revenue':
        return <RevenueManager />
      default:
        return <DashboardOverview />
    }
  }

  return (
    <SidebarProvider>
      <ConfirmationDialog />
      <Sidebar>
        <SidebarHeader className="border-b border-border">
          <div className="flex items-center justify-between p-4 pb-2">
            <h1 className="text-lg font-bold tracking-tight text-primary" style={{ fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Menlo, Consolas, monospace' }}>
              POWER 13
            </h1>
          </div>
          <div className="flex items-center space-x-3 p-4 pt-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {user?.email?.split('@')[0] || 'User'}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.email}
              </p>
            </div>
          </div>
        </SidebarHeader>
        
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigationItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      onClick={() => setActiveSection(item.id)}
                      isActive={activeSection === item.id}
                      tooltip={item.description}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        
        <SidebarFooter className="border-t border-border">
          <div className="p-4 space-y-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleTestConnection}
              className="w-full justify-start"
            >
              <TestTube className="h-4 w-4 mr-2" />
              Test Connection
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLogout}
              className="w-full justify-start"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">
              {navigationItems.find(item => item.id === activeSection)?.title || 'Dashboard'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {navigationItems.find(item => item.id === activeSection)?.description || 'Dashboard'}
            </p>
          </div>
        </header>
        
        <main className="flex-1 overflow-auto p-6">
          {renderActiveSection()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}