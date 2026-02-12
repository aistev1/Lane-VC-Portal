import { supabase } from '../config/database.js';

export class Profile {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.role = data.role;
    this.avatar_url = data.avatar_url;
    this.created_at = data.created_at;
  }

  static async find() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => new Profile(item));
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data ? new Profile(data) : null;
  }

  async save() {
    const { data, error } = await supabase
      .from('profiles')
      .insert([{
        name: this.name,
        email: this.email,
        role: this.role,
        avatar_url: this.avatar_url
      }])
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, data);
    return this;
  }

  async update() {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        name: this.name,
        email: this.email,
        role: this.role,
        avatar_url: this.avatar_url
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
      .from('profiles')
      .delete()
      .eq('id', this.id);

    if (error) throw error;
  }
}