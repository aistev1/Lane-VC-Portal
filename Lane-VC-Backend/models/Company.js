import { supabase } from '../config/database.js';

export class Company {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.valuation = data.valuation;
    this.logo_url = data.logo_url;
    this.news = data.news || [];
  }

  static async find() {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => new Company(item));
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data ? new Company(data) : null;
  }

  static async countDocuments() {
    const { count, error } = await supabase
      .from('companies')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return count;
  }

  async save() {
    const { data, error } = await supabase
      .from('companies')
      .insert([{
        name: this.name,
        valuation: this.valuation,
        logo_url: this.logo_url,
        news: this.news
      }])
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, data);
    return this;
  }

  async update() {
    const { data, error } = await supabase
      .from('companies')
      .update({
        name: this.name,
        valuation: this.valuation,
        logo_url: this.logo_url,
        news: this.news
      })
      .eq('id', this.id)
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, data);
    return this;
  }

  async delete() {
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', this.id);

    if (error) throw error;
  }
}