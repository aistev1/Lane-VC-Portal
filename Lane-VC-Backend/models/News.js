import { supabase } from '../config/database.js';

export class News {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.content = data.content;
    this.company_id = data.company_id;
    this.link = data.link;
    this.assigned_users = data.assigned_users;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async find() {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => new News(item));
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data ? new News(data) : null;
  }

  async save() {
    const { data, error } = await supabase
      .from('news')
      .insert([{
        title: this.title,
        content: this.content,
        company_id: this.company_id,
        link: this.link,
        assigned_users: this.assigned_users
      }])
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, data);
    return this;
  }

  async update() {
    const { data, error } = await supabase
      .from('news')
      .update({
        title: this.title,
        content: this.content,
        company_id: this.company_id,
        link: this.link,
        assigned_users: this.assigned_users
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
      .from('news')
      .delete()
      .eq('id', this.id);

    if (error) throw error;
  }
}