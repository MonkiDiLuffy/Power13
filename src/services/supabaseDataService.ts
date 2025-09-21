import { supabase } from '../lib/supabase'
import type { Client, Project, Revenue, DashboardStats } from '../types'

class SupabaseDataService {
  // Client methods
  async getClients(): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching clients:', error)
      return []
    }

    return data.map(this.mapSupabaseClient) || []
  }

  async getClient(id: string): Promise<Client | null> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching client:', error)
      return null
    }

    return data ? this.mapSupabaseClient(data) : null
  }

  async createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .insert({
        name: client.name,
        email: client.email,
        company: client.company,
        phone: client.phone,
        address: client.address
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating client:', error)
      throw new Error(`Failed to create client: ${error.message}`)
    }

    return this.mapSupabaseClient(data)
  }

  async updateClient(id: string, updates: Partial<Client>): Promise<Client | null> {
    const { data, error } = await supabase
      .from('clients')
      .update({
        name: updates.name,
        email: updates.email,
        company: updates.company,
        phone: updates.phone,
        address: updates.address,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating client:', error)
      return null
    }

    return data ? this.mapSupabaseClient(data) : null
  }

  async deleteClient(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting client:', error)
      return false
    }

    return true
  }

  // Project methods
  async getProjects(): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        client:clients(*)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching projects:', error)
      return []
    }

    return data.map(this.mapSupabaseProject) || []
  }

  async getProject(id: string): Promise<Project | null> {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        client:clients(*)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching project:', error)
      return null
    }

    return data ? this.mapSupabaseProject(data) : null
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .insert({
        title: project.title,
        description: project.description,
        status: project.status,
        priority: project.priority,
        client_id: project.clientId,
        start_date: project.startDate?.toISOString(),
        end_date: project.endDate?.toISOString(),
        deadline: project.deadline?.toISOString(),
        budget: project.budget,
        actual_cost: project.actualCost,
        progress: project.progress,
        technologies: project.technologies,
        team_members: project.teamMembers
      })
      .select(`
        *,
        client:clients(*)
      `)
      .single()

    if (error) {
      console.error('Error creating project:', error)
      throw new Error(`Failed to create project: ${error.message}`)
    }

    return this.mapSupabaseProject(data)
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
    const { data, error } = await supabase
      .from('projects')
      .update({
        title: updates.title,
        description: updates.description,
        status: updates.status,
        priority: updates.priority,
        client_id: updates.clientId,
        start_date: updates.startDate?.toISOString(),
        end_date: updates.endDate?.toISOString(),
        deadline: updates.deadline?.toISOString(),
        budget: updates.budget,
        actual_cost: updates.actualCost,
        progress: updates.progress,
        technologies: updates.technologies,
        team_members: updates.teamMembers,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        client:clients(*)
      `)
      .single()

    if (error) {
      console.error('Error updating project:', error)
      return null
    }

    return data ? this.mapSupabaseProject(data) : null
  }

  async deleteProject(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting project:', error)
      return false
    }

    return true
  }

  // Revenue methods
  async getRevenue(): Promise<Revenue[]> {
    const { data, error } = await supabase
      .from('revenue')
      .select(`
        *,
        project:projects(
          *,
          client:clients(*)
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching revenue:', error)
      return []
    }

    return data.map(this.mapSupabaseRevenue) || []
  }

  async getRevenueItem(id: string): Promise<Revenue | null> {
    const { data, error } = await supabase
      .from('revenue')
      .select(`
        *,
        project:projects(
          *,
          client:clients(*)
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching revenue:', error)
      return null
    }

    return data ? this.mapSupabaseRevenue(data) : null
  }

  async createRevenue(revenue: Omit<Revenue, 'id' | 'createdAt'>): Promise<Revenue> {
    const { data, error } = await supabase
      .from('revenue')
      .insert({
        project_id: revenue.projectId,
        amount: revenue.amount,
        type: revenue.type,
        status: revenue.status,
        due_date: revenue.dueDate?.toISOString(),
        paid_date: revenue.paidDate?.toISOString(),
        description: revenue.description
      })
      .select(`
        *,
        project:projects(
          *,
          client:clients(*)
        )
      `)
      .single()

    if (error) {
      console.error('Error creating revenue:', error)
      throw new Error(`Failed to create revenue: ${error.message}`)
    }

    return this.mapSupabaseRevenue(data)
  }

  async updateRevenue(id: string, updates: Partial<Revenue>): Promise<Revenue | null> {
    const { data, error } = await supabase
      .from('revenue')
      .update({
        project_id: updates.projectId,
        amount: updates.amount,
        type: updates.type,
        status: updates.status,
        due_date: updates.dueDate?.toISOString(),
        paid_date: updates.paidDate?.toISOString(),
        description: updates.description
      })
      .eq('id', id)
      .select(`
        *,
        project:projects(
          *,
          client:clients(*)
        )
      `)
      .single()

    if (error) {
      console.error('Error updating revenue:', error)
      return null
    }

    return data ? this.mapSupabaseRevenue(data) : null
  }

  async deleteRevenue(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('revenue')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting revenue:', error)
      return false
    }

    return true
  }

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Get all data in parallel
      const [projects, clients, revenue] = await Promise.all([
        this.getProjects(),
        this.getClients(),
        this.getRevenue()
      ])

      const totalProjects = projects.length
      const activeProjects = projects.filter(p => p.status === 'in-progress').length
      const completedProjects = projects.filter(p => p.status === 'completed').length
      const totalClients = clients.length
      const totalRevenue = revenue.filter(r => r.status === 'paid').reduce((sum, r) => sum + r.amount, 0)
      const pendingRevenue = revenue.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.amount, 0)
      
      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const monthlyRevenue = revenue
        .filter(r => r.status === 'paid' && r.paidDate && 
          r.paidDate.getMonth() === currentMonth && 
          r.paidDate.getFullYear() === currentYear)
        .reduce((sum, r) => sum + r.amount, 0)
      
      const completedProjectsWithDuration = projects.filter(p => p.status === 'completed' && p.endDate)
      const avgProjectDuration = completedProjectsWithDuration.length > 0
        ? completedProjectsWithDuration.reduce((sum, p) => {
            const duration = p.endDate!.getTime() - p.startDate.getTime()
            return sum + (duration / (1000 * 60 * 60 * 24))
          }, 0) / completedProjectsWithDuration.length
        : 0

      return {
        totalProjects,
        activeProjects,
        completedProjects,
        totalClients,
        totalRevenue,
        pendingRevenue,
        monthlyRevenue,
        avgProjectDuration: Math.round(avgProjectDuration)
      }
    } catch (error) {
      console.error('Error getting dashboard stats:', error)
      // Return default stats on error
      return {
        totalProjects: 0,
        activeProjects: 0,
        completedProjects: 0,
        totalClients: 0,
        totalRevenue: 0,
        pendingRevenue: 0,
        monthlyRevenue: 0,
        avgProjectDuration: 0
      }
    }
  }

  // Mapping functions to convert Supabase data to our types
  private mapSupabaseClient(data: any): Client {
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      company: data.company,
      phone: data.phone,
      address: data.address,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at)
    }
  }

  private mapSupabaseProject(data: any): Project {
    return {
      id: data.id,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      clientId: data.client_id,
      client: data.client ? this.mapSupabaseClient(data.client) : undefined,
      startDate: data.start_date ? new Date(data.start_date) : new Date(),
      endDate: data.end_date ? new Date(data.end_date) : undefined,
      deadline: data.deadline ? new Date(data.deadline) : undefined,
      budget: data.budget,
      actualCost: data.actual_cost,
      progress: data.progress || 0,
      technologies: data.technologies || [],
      teamMembers: data.team_members || [],
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at)
    }
  }

  private mapSupabaseRevenue(data: any): Revenue {
    return {
      id: data.id,
      projectId: data.project_id,
      project: data.project ? this.mapSupabaseProject(data.project) : undefined,
      amount: data.amount,
      type: data.type,
      status: data.status,
      dueDate: data.due_date ? new Date(data.due_date) : undefined,
      paidDate: data.paid_date ? new Date(data.paid_date) : undefined,
      description: data.description,
      createdAt: new Date(data.created_at)
    }
  }

  // Real-time subscriptions
  subscribeToClients(callback: (payload: any) => void) {
    return supabase
      .channel('clients_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'clients'
        },
        callback
      )
      .subscribe()
  }

  subscribeToProjects(callback: (payload: any) => void) {
    return supabase
      .channel('projects_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'projects'
        },
        callback
      )
      .subscribe()
  }

  subscribeToRevenue(callback: (payload: any) => void) {
    return supabase
      .channel('revenue_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'revenue'
        },
        callback
      )
      .subscribe()
  }

  // Utility method to unsubscribe from channels
  unsubscribeFromChannel(channel: any) {
    return supabase.removeChannel(channel)
  }
}

export const supabaseDataService = new SupabaseDataService()