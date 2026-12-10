<?php

header('Content-Type: application/json; charset=utf-8');

try {
    require_once __DIR__ . '/db.php';

    $q = trim($_GET['q'] ?? '');

    if ($q !== '') {
        $stmt = $pdo->prepare('SELECT id, name, price, sku, stock FROM products WHERE name LIKE :q ORDER BY id ASC');
        $stmt->execute([':q' => '%' . $q . '%']);
    } else {
        $stmt = $pdo->query('SELECT id, name, price, sku, stock FROM products ORDER BY id ASC');
    }

    $products = $stmt->fetchAll();
    echo json_encode($products, JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Помилка сервера під час завантаження товарів.'], JSON_UNESCAPED_UNICODE);
}