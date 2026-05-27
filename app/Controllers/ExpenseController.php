<?php
/**
 * Expense Controller
 * 
 * Orchestrates the request→validation→model→response flow.
 * No business logic here — delegates to Validator and Model.
 * No direct DB interaction — all through Model.
 */

require_once __DIR__ . '/../Models/Expense.php';
require_once __DIR__ . '/../Validators/ExpenseValidator.php';
require_once __DIR__ . '/../Helpers/Response.php';
require_once __DIR__ . '/../Helpers/Sanitizer.php';
require_once __DIR__ . '/../Helpers/DateHelper.php';

class ExpenseController
{
    private Expense $model;
    private ExpenseValidator $validator;

    public function __construct(PDO $db)
    {
        $this->model = new Expense($db);
        $this->validator = new ExpenseValidator();
    }

    /**
     * GET /api/expenses — List all expenses with optional filters.
     */
    public function index(): void
    {
        $filters = [
            'category' => Sanitizer::string($_GET['category'] ?? ''),
            'from'     => Sanitizer::date($_GET['from'] ?? ''),
            'to'       => Sanitizer::date($_GET['to'] ?? ''),
            'q'        => trim($_GET['q'] ?? ''),
        ];

        // Pagination params
        $page = max(1, (int)($_GET['page'] ?? 1));
        $perPage = max(1, (int)($_GET['per_page'] ?? 30));

        // Remove empty filters
        $filters = array_filter($filters, fn($value) => $value !== '' && $value !== null);

        // Validate filter params
        if (!empty($filters) && !$this->validator->validateFilters($filters)) {
            Response::validationError($this->validator->getErrors());
        }

        try {
            $result = $this->model->getAll($filters, $page, $perPage);
            Response::success(
                $result['expenses'],
                HTTP_OK,
                [
                    'total_count'    => $result['total_count'],
                    'filtered_total' => $result['filtered_total'],
                    'current_page'   => $result['current_page'],
                    'per_page'       => $result['per_page'],
                    'total_pages'    => $result['total_pages'],
                ]
            );
        } catch (\Exception $e) {
            error_log("ExpenseController::index error: " . $e->getMessage());
            Response::serverError('Failed to retrieve expenses.');
        }
    }

    /**
     * GET /api/expenses/{id} — Get a single expense.
     */
    public function show(int $id): void
    {
        try {
            $expense = $this->model->getById($id);

            if (!$expense) {
                Response::notFound('Expense not found.');
            }

            Response::success($expense);
        } catch (\Exception $e) {
            error_log("ExpenseController::show error: " . $e->getMessage());
            Response::serverError('Failed to retrieve expense.');
        }
    }

    /**
     * POST /api/expenses — Create a new expense.
     */
    public function store(): void
    {
        $rawInput = $this->getJsonInput();
        $data = Sanitizer::expenseInput($rawInput);

        // Validate
        if (!$this->validator->validate($data)) {
            Response::validationError($this->validator->getErrors());
        }

        try {
            $expense = $this->model->create($data);
            $response = $expense;
            $warnings = $this->validator->getWarnings();
            if (!empty($warnings)) {
                $response = ['expense' => $expense, 'warnings' => $warnings];
            }
            Response::success($response, HTTP_CREATED);
        } catch (\Exception $e) {
            error_log("ExpenseController::store error: " . $e->getMessage());
            Response::serverError('Failed to create expense.');
        }
    }

    /**
     * PUT /api/expenses/{id} — Update an existing expense.
     */
    public function update(int $id): void
    {
        $rawInput = $this->getJsonInput();
        $data = Sanitizer::expenseInput($rawInput);

        // Validate
        if (!$this->validator->validate($data)) {
            Response::validationError($this->validator->getErrors());
        }

        try {
            $expense = $this->model->update($id, $data);

            if (!$expense) {
                Response::notFound('Expense not found.');
            }

            $response = $expense;
            $warnings = $this->validator->getWarnings();
            if (!empty($warnings)) {
                $response = ['expense' => $expense, 'warnings' => $warnings];
            }
            Response::success($response);
        } catch (\Exception $e) {
            error_log("ExpenseController::update error: " . $e->getMessage());
            Response::serverError('Failed to update expense.');
        }
    }

    /**
     * DELETE /api/expenses/{id} — Delete an expense.
     */
    public function destroy(int $id): void
    {
        try {
            $deleted = $this->model->delete($id);

            if (!$deleted) {
                Response::notFound('Expense not found.');
            }

            Response::success(['message' => 'Expense deleted successfully.']);
        } catch (\Exception $e) {
            error_log("ExpenseController::destroy error: " . $e->getMessage());
            Response::serverError('Failed to delete expense.');
        }
    }

    /**
     * GET /api/expenses/summary — Monthly summary.
     */
    public function summary(): void
    {
        $month = trim($_GET['month'] ?? '');

        if (empty($month)) {
            $month = DateHelper::getCurrentMonth();
        }

        // Validate month format (YYYY-MM)
        if (!preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month)) {
            Response::error(
                'Invalid month format. Use YYYY-MM.',
                HTTP_BAD_REQUEST
            );
        }

        try {
            $summary = $this->model->getMonthlySummary($month);
            Response::success($summary);
        } catch (\Exception $e) {
            error_log("ExpenseController::summary error: " . $e->getMessage());
            Response::serverError('Failed to calculate summary.');
        }
    }

    /**
     * Parse JSON request body.
     */
    private function getJsonInput(): array
    {
        $rawBody = file_get_contents('php://input');
        $data = json_decode($rawBody, true);

        if (!is_array($data)) {
            Response::error(
                'Invalid JSON in request body.',
                HTTP_BAD_REQUEST
            );
        }

        return $data;
    }
}
