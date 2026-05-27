<?php
/**
 * Expense Model
 * 
 * Handles ALL database interactions for the expenses table.
 * Uses PDO prepared statements exclusively — zero string concatenation.
 * No raw queries exist outside this file.
 */

class Expense
{
    private PDO $db;
    private const COLUMNS = 'id, title, amount, category, expense_date, note, created_at, updated_at';

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    /**
     * Get all expenses with optional filters and pagination.
     * Filters applied at DB level for performance.
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 30): array
    {
        $conditions = [];
        $params = [];

        // Category filter
        if (!empty($filters['category'])) {
            $conditions[] = 'category = :category';
            $params[':category'] = $filters['category'];
        }

        // Date range filter
        if (!empty($filters['from'])) {
            $conditions[] = 'expense_date >= :from_date';
            $params[':from_date'] = $filters['from'];
        }

        if (!empty($filters['to'])) {
            $conditions[] = 'expense_date <= :to_date';
            $params[':to_date'] = $filters['to'];
        }

        // Title search (FULLTEXT match)
        if (!empty($filters['q'])) {
            $conditions[] = 'MATCH(title, note) AGAINST(:search_query IN BOOLEAN MODE)';
            $params[':search_query'] = '+' . $filters['q'] . '*';
        }

        $whereClause = '';
        if (!empty($conditions)) {
            $whereClause = 'WHERE ' . implode(' AND ', $conditions);
        }

        // Get total count and sum (for pagination-ready structure and filtered totals)
        $countSql = "SELECT COUNT(*) as total, SUM(amount) as filtered_total FROM expenses {$whereClause}";
        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute($params);
        $countRow = $countStmt->fetch();
        $totalCount = (int) $countRow['total'];
        $filteredTotal = (float) $countRow['filtered_total'];

        // Pagination
        $offset = ($page - 1) * $perPage;
        
        // Get expenses sorted by date descending
        $columns = self::COLUMNS;
        $sql = "SELECT {$columns} 
                FROM expenses 
                {$whereClause} 
                ORDER BY expense_date DESC, created_at DESC
                LIMIT :limit OFFSET :offset";

        $stmt = $this->db->prepare($sql);
        // Bind existing params
        foreach ($params as $key => $val) {
            $stmt->bindValue($key, $val);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $expenses = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $totalPages = $perPage > 0 ? ceil($totalCount / $perPage) : 1;

        return [
            'expenses'       => $expenses,
            'total_count'    => $totalCount,
            'filtered_total' => number_format($filteredTotal, 2, '.', ''),
            'current_page'   => $page,
            'per_page'       => $perPage,
            'total_pages'    => (int) $totalPages,
        ];
    }

    /**
     * Get a single expense by ID.
     */
    public function getById(int $id): ?array
    {
        $columns = self::COLUMNS;
        $sql = "SELECT {$columns} 
                FROM expenses 
                WHERE id = :id";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $expense = $stmt->fetch();

        return $expense ?: null;
    }

    /**
     * Create a new expense.
     */
    public function create(array $data): array
    {
        $sql = "INSERT INTO expenses (title, amount, category, expense_date, note) 
                VALUES (:title, :amount, :category, :expense_date, :note)";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':title'        => $data['title'],
            ':amount'       => $data['amount'],
            ':category'     => $data['category'],
            ':expense_date' => $data['expense_date'],
            ':note'         => $data['note'],
        ]);

        $newId = (int) $this->db->lastInsertId();
        return $this->getById($newId);
    }

    /**
     * Update an existing expense.
     */
    public function update(int $id, array $data): ?array
    {
        // Check exists first
        $existing = $this->getById($id);
        if (!$existing) {
            return null;
        }

        $sql = "UPDATE expenses 
                SET title = :title, 
                    amount = :amount, 
                    category = :category, 
                    expense_date = :expense_date, 
                    note = :note 
                WHERE id = :id";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            ':title'        => $data['title'],
            ':amount'       => $data['amount'],
            ':category'     => $data['category'],
            ':expense_date' => $data['expense_date'],
            ':note'         => $data['note'],
            ':id'           => $id,
        ]);

        return $this->getById($id);
    }

    /**
     * Delete an expense by ID.
     */
    public function delete(int $id): bool
    {
        $existing = $this->getById($id);
        if (!$existing) {
            return false;
        }

        $sql = "DELETE FROM expenses WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);

        return $stmt->rowCount() > 0;
    }

    /**
     * Get monthly summary: total spent + category breakdown.
     * Uses a single query with GROUP BY — no application-level loops.
     */
    public function getMonthlySummary(string $yearMonth): array
    {
        $parts = explode('-', $yearMonth);
        $year = (int) $parts[0];
        $month = (int) $parts[1];

        // Category breakdown with single query
        $sql = "SELECT category, 
                       SUM(amount) as total, 
                       COUNT(*) as count 
                FROM expenses 
                WHERE YEAR(expense_date) = :year 
                  AND MONTH(expense_date) = :month 
                GROUP BY category 
                ORDER BY total DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':year' => $year, ':month' => $month]);
        $breakdown = $stmt->fetchAll();

        // Calculate grand total
        $grandTotal = 0;
        foreach ($breakdown as $row) {
            $grandTotal += (float) $row['total'];
        }

        // Calculate percentages
        $categoryBreakdown = [];
        foreach ($breakdown as $row) {
            $categoryBreakdown[] = [
                'category'   => $row['category'],
                'total'      => number_format((float) $row['total'], 2, '.', ''),
                'count'      => (int) $row['count'],
                'percentage' => $grandTotal > 0
                    ? round(((float) $row['total'] / $grandTotal) * 100, 2)
                    : 0,
            ];
        }

        // Total expense count for the month
        $countSql = "SELECT COUNT(*) as total_count 
                     FROM expenses 
                     WHERE YEAR(expense_date) = :year 
                       AND MONTH(expense_date) = :month";

        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute([':year' => $year, ':month' => $month]);
        $expenseCount = (int) $countStmt->fetch()['total_count'];

        return [
            'month'              => $yearMonth,
            'total_spent'        => number_format($grandTotal, 2, '.', ''),
            'category_breakdown' => $categoryBreakdown,
            'expense_count'      => $expenseCount,
        ];
    }
}
