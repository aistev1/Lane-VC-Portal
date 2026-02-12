import { supabase } from '../config/database.js';

export class Investment {
  constructor(data) {
    this.id = data.id;
    this.investorId = data.investor_id;
    this.companyId = data.company_id;
    this.amount = data.amount;
    this.date = data.date;
    this.equity = data.equity;
    this.companyValuationAtInvestment = data.company_valuation_at_investment;
  }

  static async find() {
    const { data, error } = await supabase
      .from('investments')
      .select(`
        *,
        investors (name, email),
        companies (name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => new Investment(item));
  }

  static async findByInvestorId(investorId) {
    const { data, error } = await supabase
      .from('investments')
      .select(`
        *,
        companies (name)
      `)
      .eq('investor_id', investorId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(item => new Investment(item));
  }

  async save() {
    const { data, error } = await supabase
      .from('investments')
      .insert([{
        investor_id: this.investorId,
        company_id: this.companyId,
        amount: this.amount,
        date: this.date,
        equity: this.equity,
        company_valuation_at_investment: this.companyValuationAtInvestment
      }])
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, data);
    return this;
  }

  static async countDocuments() {
    const { count, error } = await supabase
      .from('investments')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return count;
  }

  async update() {
    const { data, error } = await supabase
      .from('investments')
      .update({
        amount: this.amount,
        equity: this.equity,
        date: this.date,
        company_valuation_at_investment: this.companyValuationAtInvestment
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
      .from('investments')
      .delete()
      .eq('id', this.id);

    if (error) throw error;
  }
}