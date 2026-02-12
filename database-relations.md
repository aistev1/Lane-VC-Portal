# Lane VC Portal - Complete Database Relations Documentation

## Entity Relationship Diagram

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│  investors  │         │ investments  │         │ companies   │
│             │         │              │         │             │
│ id (PK)     │◄────────┤ investor_id  │────────►│ id (PK)     │
│ name        │    1    │ company_id   │    1    │ name        │
│ company     │         │ amount       │         │ valuation   │
│ duration    │         │ equity       │         │ logo_url    │
│ gender      │         │ date         │         │ news        │
│ email (UQ)  │         │              │         │             │
└─────────────┘         └──────────────┘         └─────────────┘
                               M                         │
                                                        │ 1
                                                        ▼
                                                ┌─────────────┐
                                                │ documents   │
                                                │             │
                                                │ id (PK)     │
                                                │ description │
                                                │ category    │
                                                │ type        │
                                                │ size        │
                                                │ file_url    │
                                                │ company_id  │
                                                └─────────────┘
                                                       M
```

## Detailed Table Relations

### 1. **investors** Table
**Primary Key:** `id` (UUID)
**Unique Constraints:** `email`

#### Outgoing Relations:
- **To investments:** One-to-Many
  - `investors.id` → `investments.investor_id`
  - **Relationship Type:** 1:M
  - **Delete Action:** CASCADE (deleting investor removes all their investments)
  - **Business Logic:** One investor can make multiple investments

#### Incoming Relations:
- None (investors is a root entity)

---

### 2. **companies** Table
**Primary Key:** `id` (UUID)

#### Outgoing Relations:
- **To documents:** One-to-Many (Optional)
  - `companies.id` → `documents.company_id`
  - **Relationship Type:** 1:M
  - **Delete Action:** SET NULL (deleting company keeps documents but removes association)
  - **Business Logic:** One company can have multiple documents, documents can exist without company

#### Incoming Relations:
- **From investments:** Many-to-One
  - `investments.company_id` → `companies.id`
  - **Relationship Type:** M:1
  - **Delete Action:** CASCADE (deleting company removes all investments in it)
  - **Business Logic:** Multiple investments can be made in one company

---

### 3. **investments** Table (Junction/Bridge Table)
**Primary Key:** `id` (UUID)
**Unique Constraints:** `(investor_id, company_id)` - prevents duplicate investments

#### Outgoing Relations:
- None (investments is a junction table)

#### Incoming Relations:
- **From investors:** Many-to-One
  - `investments.investor_id` → `investors.id`
  - **Relationship Type:** M:1
  - **Delete Action:** CASCADE
  - **Business Logic:** Multiple investments belong to one investor

- **From companies:** Many-to-One
  - `investments.company_id` → `companies.id`
  - **Relationship Type:** M:1
  - **Delete Action:** CASCADE
  - **Business Logic:** Multiple investments can be made in one company

---

### 4. **documents** Table
**Primary Key:** `id` (UUID)

#### Outgoing Relations:
- None (documents is a leaf entity)

#### Incoming Relations:
- **From companies:** Many-to-One (Optional)
  - `documents.company_id` → `companies.id`
  - **Relationship Type:** M:1
  - **Delete Action:** SET NULL
  - **Business Logic:** Multiple documents can belong to one company, or exist independently

---

## Relationship Matrix

| From Table | To Table | Relationship | Foreign Key | Delete Action | Constraint |
|------------|----------|--------------|-------------|---------------|------------|
| investors | investments | 1:M | investor_id | CASCADE | NOT NULL |
| companies | investments | 1:M | company_id | CASCADE | NOT NULL |
| companies | documents | 1:M | company_id | SET NULL | NULLABLE |

## Business Rules & Constraints

### **Referential Integrity Rules:**

1. **Investor-Investment Relationship:**
   - An investor MUST exist before creating an investment
   - Deleting an investor removes ALL their investments
   - An investment CANNOT exist without a valid investor

2. **Company-Investment Relationship:**
   - A company MUST exist before receiving investments
   - Deleting a company removes ALL investments in it
   - An investment CANNOT exist without a valid company

3. **Company-Document Relationship:**
   - Documents CAN exist without being associated to a company
   - Deleting a company does NOT delete its documents (sets company_id to NULL)
   - A document can be reassigned to different companies

4. **Unique Investment Rule:**
   - One investor can only have ONE investment record per company
   - Multiple investments by same investor in same company must be handled at application level

### **Data Integrity Constraints:**

1. **Primary Keys:** All tables use UUID primary keys for global uniqueness
2. **Email Uniqueness:** Each investor must have a unique email address
3. **Investment Uniqueness:** (investor_id, company_id) combination must be unique
4. **Required Fields:** 
   - investors: name, email
   - companies: name
   - investments: investor_id, company_id, amount, date

### **Cascade Effects:**

**When deleting an investor:**
```
DELETE investor → CASCADE DELETE all investments by that investor
```

**When deleting a company:**
```
DELETE company → CASCADE DELETE all investments in that company
              → SET NULL on documents.company_id for that company's documents
```

**When deleting an investment:**
```
DELETE investment → No cascade effects (leaf operation)
```

**When deleting a document:**
```
DELETE document → No cascade effects (leaf operation)
```

## Query Patterns

### **Common Join Queries:**

1. **Get all investments with investor and company details:**
```sql
SELECT i.name as investor_name, c.name as company_name, inv.amount, inv.equity
FROM investments inv
JOIN investors i ON inv.investor_id = i.id
JOIN companies c ON inv.company_id = c.id;
```

2. **Get all documents for a specific company:**
```sql
SELECT d.* FROM documents d
JOIN companies c ON d.company_id = c.id
WHERE c.name = 'Company Name';
```

3. **Get investor portfolio (all companies they invested in):**
```sql
SELECT c.name, inv.amount, inv.equity, inv.date
FROM investments inv
JOIN companies c ON inv.company_id = c.id
WHERE inv.investor_id = 'investor-uuid';
```

## Performance Considerations

### **Indexes Created:**
- `idx_investments_investor_id` - Fast lookup of investments by investor
- `idx_investments_company_id` - Fast lookup of investments by company
- `idx_documents_company_id` - Fast lookup of documents by company
- `idx_investors_email` - Fast lookup/validation of investor emails

### **Query Optimization:**
- Use indexes for JOIN operations
- Consider composite indexes for complex queries
- Monitor query performance on large datasets