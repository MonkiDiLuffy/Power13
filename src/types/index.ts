export interface Client {
  id: string
  name: string
  email: string
  company: string
  phone?: string
  address?: string
  createdAt: Date
  updatedAt: Date
}

export interface Project {
  id: string
  title: string
  description: string
  status: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  clientId: string
  client?: Client
  startDate: Date
  endDate?: Date
  deadline?: Date
  budget?: number
  actualCost?: number
  progress: number
  technologies?: string[]
  teamMembers?: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Revenue {
  id: string
  projectId: string
  project?: Project
  amount: number
  type: 'milestone' | 'hourly' | 'fixed' | 'recurring'
  status: 'pending' | 'paid' | 'overdue'
  dueDate?: Date
  paidDate?: Date
  description?: string
  createdAt: Date
}

export interface DashboardStats {
  totalProjects: number
  activeProjects: number
  completedProjects: number
  totalClients: number
  totalRevenue: number
  pendingRevenue: number
  monthlyRevenue: number
  avgProjectDuration: number
}