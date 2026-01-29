const { supabase, supabaseAdmin } = require('../config/supabase');

class ResourceService {
  async createResource(resourceData) {
    try {
      const { data, error } = await supabase
        .from('resources')
        .insert([resourceData])
        .select(`
          *,
          users:uploaded_by (
            id,
            email
          )
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      throw error;
    }
  }

  async getResources(filters = {}, page = 1, limit = 12) {
    try {
      let query = supabase
        .from('resources')
        .select(`
          *,
          users:uploaded_by (
            id,
            email
          )
        `, { count: 'exact' });

      // Apply filters
      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,subject.ilike.%${filters.search}%`);
      }
      if (filters.subject) {
        query = query.eq('subject', filters.subject);
      }
      if (filters.semester) {
        query = query.eq('semester', filters.semester);
      }
      if (filters.resourceType) {
        query = query.eq('resource_type', filters.resourceType);
      }

      // Apply pagination and ordering
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      query = query
        .order('created_at', { ascending: false })
        .range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        resources: data,
        total: count,
        totalPages: Math.ceil(count / limit),
        currentPage: page
      };
    } catch (error) {
      throw error;
    }
  }

  async getRecentResources(limit = 6) {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select(`
          *,
          users:uploaded_by (
            id,
            email
          )
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data;
    } catch (error) {
      throw error;
    }
  }

  async getResourceById(id) {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select(`
          *,
          users:uploaded_by (
            id,
            email
          )
        `)
        .eq('id', id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      throw error;
    }
  }

  async deleteResource(id) {
    try {
      const { data, error } = await supabaseAdmin
        .from('resources')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      throw error;
    }
  }

  async getResourceCount() {
    try {
      const { count, error } = await supabase
        .from('resources')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;
      return count;
    } catch (error) {
      throw error;
    }
  }

  async getResourcesByType() {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('resource_type')
        .order('resource_type');

      if (error) throw error;

      // Group by resource type and count
      const grouped = data.reduce((acc, item) => {
        const type = item.resource_type;
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {});

      // Convert to array format
      return Object.entries(grouped).map(([type, count]) => ({
        _id: type,
        count
      }));
    } catch (error) {
      throw error;
    }
  }

  async getAllResourcesForAdmin() {
    try {
      const { data, error } = await supabaseAdmin
        .from('resources')
        .select(`
          *,
          users:uploaded_by (
            id,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new ResourceService();