import { supabase } from '../config/database.js';

export class Document {
  constructor(data) {
    this.id = data.id;
    this.description = data.description;
    this.category = data.category;
    this.type = data.type;
    this.size = data.size;
    this.date_uploaded = data.date_uploaded || data.date;
    this.time_uploaded = data.time_uploaded || data.time;
    this.file_url = data.file_url || data.file;
    this.tab = data.tab;
    this.user_id = data.user_id;
  }

  static async find() {
    const { data, error } = await supabase
      .from('documents')
      .select('*');

    if (error) throw error;
    return data.map(item => new Document(item));
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data ? new Document(data) : null;
  }

  async save() {
    const { data, error } = await supabase
      .from('documents')
      .insert([{
        description: this.description,
        category: this.category,
        type: this.type,
        size: this.size,
        date_uploaded: this.date_uploaded,
        time_uploaded: this.time_uploaded,
        file_url: this.file_url,
        tab: this.tab,
        user_id: this.user_id
      }])
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, new Document(data));
    return this;
  }

  async update() {
    const { data, error } = await supabase
      .from('documents')
      .update({
        description: this.description,
        category: this.category,
        type: this.type,
        size: this.size,
        date: this.date,
        time: this.time,
        file_url: this.fileUrl,
        tab: this.tab,
        company_id: this.company_id
      })
      .eq('id', this.id)
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, data);
    return this;
  }

  async deleteOne() {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', this.id);

    if (error) throw error;
  }
}
