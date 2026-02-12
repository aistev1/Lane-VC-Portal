import { supabase } from '../config/database.js';

export class Investor {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.company = data.company;
    this.duration = data.duration;
    this.gender = data.gender;
    this.email = data.email;
    this.amount_invested = data.amount_invested;
  }

  static async find() {
    const { data, error } = await supabase
      .from('investors')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => new Investor(item));
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('investors')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data ? new Investor(data) : null;
  }

  static async countDocuments() {
    const { count, error } = await supabase
      .from('investors')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return count;
  }

  async save() {
    const { data, error } = await supabase
      .from('investors')
      .insert([{
        name: this.name,
        company: this.company,
        duration: this.duration,
        gender: this.gender,
        email: this.email,
        amount_invested: this.amount_invested
      }])
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, data);
    return this;
  }

  async update() {
    const { data, error } = await supabase
      .from('investors')
      .update({
        name: this.name,
        company: this.company,
        duration: this.duration,
        gender: this.gender,
        email: this.email,
        amount_invested: this.amount_invested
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
      .from('investors')
      .delete()
      .eq('id', this.id);

    if (error) throw error;
  }
}