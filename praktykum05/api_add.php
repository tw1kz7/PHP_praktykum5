<?php

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Метод не підтримується.'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    require_once __DIR__ . '/db.php';

    $input = $_POST;
    if (empty($input)) {
        $rawBody = file_get_contents('php://input');
        $decoded = json_decode($rawBody, true);
        if (is_array($decoded)) {
            $input = $decoded;
        }
    }

    $name = trim((string)($input['name'] ?? ''));
    $price = trim((string)($input['price'] ?? ''));
    $sku = trim((string)($input['sku'] ?? ''));
    $stock = trim((string)($input['stock'] ?? ''));

    if (
        $name === '' ||
        !is_numeric($price) || (float)$price <= 0 ||
        !preg_match('/^[A-Za-z]+-\d+$/', $sku) ||
        filter_var($stock, FILTER_VALIDATE_INT) === false || (int)$stock < 0
    ) {
        http_response_code(400);
        echo json_encode(['error' => 'Некоректні дані товару.'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO products (name, price, sku, stock) VALUES (:name, :price, :sku, :stock)'
    );
    $stmt->execute([
        ':name' => $name,
        ':price' => (float)$price,
        ':sku' => $sku,
        ':stock' => (int)$stock,
    ]);

    $newId = (int)$pdo->lastInsertId();

    $selectStmt = $pdo->prepare('SELECT id, name, price, sku, stock FROM products WHERE id = :id');
    $selectStmt->execute([':id' => $newId]);
    $createdProduct = $selectStmt->fetch();

    http_response_code(201);
    echo json_encode($createdProduct, JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Помилка сервера під час додавання товару.'], JSON_UNESCAPED_UNICODE);
}