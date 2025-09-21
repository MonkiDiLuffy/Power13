import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { 
  LayoutDashboard, 
  FolderOpen, 
  Users, 
  DollarSign,
  LogOut
} from 'lucide-react'
import { DashboardOverview } from './dashboard/DashboardOverview'
import { ProjectsManager } from './dashboard/ProjectsManager'  
import { ClientsManager } from './dashboard/ClientsManager'
import { RevenueManager } from './dashboard/RevenueManager'

export const ProjectDashboard = () => {
  const { signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <aside className="fixed left-0 top-0 w-64 h-screen bg-card border-r border-border flex flex-col">
          <div className="p-6">
            <h1 className="text-xl font-bold text-foreground">ProjectPro</h1>
          </div>
          
          <nav className="px-4 space-y-2 flex-1">
            <Button
              variant={activeTab === 'overview' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Overview
            </Button>
            
            <Button
              variant={activeTab === 'projects' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveTab('projects')}
            >
              <FolderOpen className="mr-2 h-4 w-4" />
              Projects
            </Button>
            
            <Button
              variant={activeTab === 'clients' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveTab('clients')}
            >
              <Users className="mr-2 h-4 w-4" />
              Clients
            </Button>
            
            <Button
              variant={activeTab === 'revenue' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveTab('revenue')}
            >
              <DollarSign className="mr-2 h-4 w-4" />
              Revenue
            </Button>
          </nav>
          
          <div className="p-4 mt-auto">
            <Button 
              variant="ghost" 
              className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted max-w-full"
              onClick={signOut}
            >
              <LogOut className="mr-2 h-4 w-4 flex-shrink-0" />
              <span className="truncate">Logout</span>
            </Button>
          </div>
        </aside>

        <main className="flex-1 ml-64">
          <header className="bg-card border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-foreground capitalize">{activeTab}</h2>
                <p className="text-sm text-muted-foreground">
                  Manage your {activeTab === 'overview' ? 'dashboard' : activeTab}
                </p>
              </div>
            </div>
          </header>

          <div className="p-6">
            {activeTab === 'overview' && <DashboardOverview />}
            {activeTab === 'projects' && <ProjectsManager />}
            {activeTab === 'clients' && <ClientsManager />}
            {activeTab === 'revenue' && <RevenueManager />}
          </div>
        </main>
      </div>
    </div>
  )
}