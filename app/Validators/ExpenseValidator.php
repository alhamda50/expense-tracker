<?php
/**
 * Expense Validator
 * 
 * Server-side validation rules for expense fields.
 * Returns structured error arrays matching the API error format.
 * Mirrors client-side validation — both must agree.
 */

require_once __DIR__ . '/../Helpers/DateHelper.php';

class ExpenseValidator
{
    private array $errors = [];
    private array $warnings = [];

    /**
     * Validate all expense fields. Returns true if valid.
     */
    public function validate(array $data): bool
    {
        $this->errors = [];
        $this->warnings = [];

        $this->validateTitle($data['title'] ?? null);
        $this->validateAmount($data['amount'] ?? null);
        $this->validateCategory($data['category'] ?? null);
        $this->validateDate($data['expense_date'] ?? null);
        $this->validateNote($data['note'] ?? null);

        return empty($this->errors);
    }

    /**
     * Validate filter parameters.
     */
    public function validateFilters(array $params): bool
    {
        $this->errors = [];

        // Category filter
        if (!empty($params['category'])) {
            if (!in_array($params['category'], VALID_CATEGORIES, true)) {
                $this->errors[] = [
                    'field'   => 'category',
                    'message' => 'Invalid category. Must be one of: ' . implode(', ', VALID_CATEGORIES),
                ];
            }
        }

        // Date range filter
        if (!empty($params['from']) && !DateHelper::isValid($params['from'])) {
            $this->errors[] = [
                'field'   => 'from',
                'message' => 'Invalid start date format. Use YYYY-MM-DD.',
            ];
        }

        if (!empty($params['to']) && !DateHelper::isValid($params['to'])) {
            $this->errors[] = [
                'field'   => 'to',
                'message' => 'Invalid end date format. Use YYYY-MM-DD.',
            ];
        }

        if (
            !empty($params['from']) && !empty($params['to']) &&
            DateHelper::isValid($params['from']) && DateHelper::isValid($params['to'])
        ) {
            if (!DateHelper::isValidRange($params['from'], $params['to'])) {
                $this->errors[] = [
                    'field'   => 'from',
                    'message' => 'Start date must not be after end date.',
                ];
            }
        }

        return empty($this->errors);
    }

    /**
     * Get validation errors.
     */
    public function getErrors(): array
    {
        return $this->errors;
    }

    /**
     * Get validation warnings (non-blocking).
     */
    public function getWarnings(): array
    {
        return $this->warnings;
    }

    /**
     * Title: required, 2-100 chars, trimmed.
     */
    private function validateTitle(?string $title): void
    {
        if (empty($title)) {
            $this->errors[] = [
                'field'   => 'title',
                'message' => 'Title is required.',
            ];
            return;
        }

        $length = mb_strlen($title);

        if ($length < TITLE_MIN_LENGTH) {
            $this->errors[] = [
                'field'   => 'title',
                'message' => 'Title must be at least ' . TITLE_MIN_LENGTH . ' characters.',
            ];
        }

        if ($length > TITLE_MAX_LENGTH) {
            $this->errors[] = [
                'field'   => 'title',
                'message' => 'Title must not exceed ' . TITLE_MAX_LENGTH . ' characters.',
            ];
        }
    }

    /**
     * Amount: required, positive, max 2 decimal places, not zero.
     */
    private function validateAmount(mixed $amount): void
    {
        if ($amount === null || $amount === '') {
            $this->errors[] = [
                'field'   => 'amount',
                'message' => 'Amount is required.',
            ];
            return;
        }

        if (!is_numeric($amount)) {
            $this->errors[] = [
                'field'   => 'amount',
                'message' => 'Amount must be a valid number.',
            ];
            return;
        }

        $floatAmount = (float) $amount;

        if ($floatAmount <= 0) {
            $this->errors[] = [
                'field'   => 'amount',
                'message' => 'Amount must be a positive number greater than zero.',
            ];
            return;
        }

        if ($floatAmount > AMOUNT_MAX) {
            $this->errors[] = [
                'field'   => 'amount',
                'message' => 'Amount exceeds maximum allowed value.',
            ];
            return;
        }

        // Check decimal places
        $parts = explode('.', (string) $amount);
        if (isset($parts[1]) && strlen($parts[1]) > AMOUNT_DECIMAL_PLACES) {
            $this->errors[] = [
                'field'   => 'amount',
                'message' => 'Amount must have at most ' . AMOUNT_DECIMAL_PLACES . ' decimal places.',
            ];
        }
    }

    /**
     * Category: required, must be one of 6 valid values.
     */
    private function validateCategory(?string $category): void
    {
        if (empty($category)) {
            $this->errors[] = [
                'field'   => 'category',
                'message' => 'Category is required.',
            ];
            return;
        }

        if (!in_array($category, VALID_CATEGORIES, true)) {
            $this->errors[] = [
                'field'   => 'category',
                'message' => 'Invalid category. Must be one of: ' . implode(', ', VALID_CATEGORIES),
            ];
        }
    }

    /**
     * Date: required, valid format, not >5 years past, warn if future.
     */
    private function validateDate(?string $date): void
    {
        if (empty($date)) {
            $this->errors[] = [
                'field'   => 'expense_date',
                'message' => 'Date is required.',
            ];
            return;
        }

        if (!DateHelper::isValid($date)) {
            $this->errors[] = [
                'field'   => 'expense_date',
                'message' => 'Invalid date format. Use YYYY-MM-DD.',
            ];
            return;
        }

        if (!DateHelper::isWithinPastLimit($date)) {
            $this->errors[] = [
                'field'   => 'expense_date',
                'message' => 'Date cannot be more than ' . DATE_MAX_PAST_YEARS . ' years in the past.',
            ];
        }

        // Future date: warning, not error (allowed but flagged)
        if (DateHelper::isFuture($date)) {
            $this->warnings[] = [
                'field'   => 'expense_date',
                'message' => 'This date is in the future.',
            ];
        }
    }

    /**
     * Note: optional, max 500 chars.
     */
    private function validateNote(?string $note): void
    {
        if ($note === null) {
            return;
        }

        if (mb_strlen($note) > NOTE_MAX_LENGTH) {
            $this->errors[] = [
                'field'   => 'note',
                'message' => 'Note must not exceed ' . NOTE_MAX_LENGTH . ' characters.',
            ];
        }
    }
}
