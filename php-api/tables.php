<?php
// API endpoint for tables
require_once 'config.php';

$pdo = getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// Get all tables
if ($method === 'GET') {
    if (isset($_GET['id'])) {
        // Get specific table by ID
        $id = (int)$_GET['id'];
        $stmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
        $stmt->execute([$id]);
        $table = $stmt->fetch();
        
        if ($table) {
            jsonResponse($table);
        } else {
            jsonResponse(['error' => 'Table not found'], 404);
        }
    } else {
        // Get all tables
        $stmt = $pdo->query("SELECT * FROM tables ORDER BY zone, name");
        $tables = $stmt->fetchAll();
        jsonResponse($tables);
    }
}

// Create a new table
if ($method === 'POST') {
    // Check for admin authentication (implement this based on your setup)
    // In a production environment, you would check for authentication here
    
    // Get JSON request body
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['name']) || !isset($data['capacity'])) {
        jsonResponse(['error' => 'Invalid data provided'], 400);
    }
    
    try {
        $stmt = $pdo->prepare(
            "INSERT INTO tables (name, capacity, x, y, shape, zone) 
             VALUES (?, ?, ?, ?, ?, ?)"
        );
        
        $stmt->execute([
            $data['name'],
            $data['capacity'],
            $data['x'] ?? 0,
            $data['y'] ?? 0,
            $data['shape'] ?? 'rectangle',
            $data['zone'] ?? 'Front Dining Area'
        ]);
        
        $id = $pdo->lastInsertId();
        
        // Return the newly created table
        $stmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
        $stmt->execute([$id]);
        $table = $stmt->fetch();
        
        jsonResponse($table, 201);
    } catch (PDOException $e) {
        jsonResponse(['error' => 'Failed to create table: ' . $e->getMessage()], 500);
    }
}

// Update an existing table
if ($method === 'PUT') {
    // Check for admin authentication (implement based on your setup)
    
    if (!isset($_GET['id'])) {
        jsonResponse(['error' => 'Table ID is required'], 400);
    }
    
    $id = (int)$_GET['id'];
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        jsonResponse(['error' => 'Invalid data provided'], 400);
    }
    
    // Verify the table exists
    $checkStmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
    $checkStmt->execute([$id]);
    $table = $checkStmt->fetch();
    
    if (!$table) {
        jsonResponse(['error' => 'Table not found'], 404);
    }
    
    try {
        // Build the update query dynamically based on the fields provided
        $updateFields = [];
        $params = [];
        
        // Only update fields that are provided in the request
        if (isset($data['name'])) {
            $updateFields[] = "name = ?";
            $params[] = $data['name'];
        }
        
        if (isset($data['capacity'])) {
            $updateFields[] = "capacity = ?";
            $params[] = $data['capacity'];
        }
        
        if (isset($data['x'])) {
            $updateFields[] = "x = ?";
            $params[] = $data['x'];
        }
        
        if (isset($data['y'])) {
            $updateFields[] = "y = ?";
            $params[] = $data['y'];
        }
        
        if (isset($data['shape'])) {
            $updateFields[] = "shape = ?";
            $params[] = $data['shape'];
        }
        
        if (isset($data['zone'])) {
            $updateFields[] = "zone = ?";
            $params[] = $data['zone'];
        }
        
        if (empty($updateFields)) {
            jsonResponse(['error' => 'No fields to update'], 400);
        }
        
        // Add the table ID to the parameters
        $params[] = $id;
        
        $sql = "UPDATE tables SET " . implode(", ", $updateFields) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        // Return the updated table
        $stmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
        $stmt->execute([$id]);
        $updatedTable = $stmt->fetch();
        
        jsonResponse($updatedTable);
    } catch (PDOException $e) {
        jsonResponse(['error' => 'Failed to update table: ' . $e->getMessage()], 500);
    }
}

// Delete a table
if ($method === 'DELETE') {
    // Check for admin authentication (implement based on your setup)
    
    if (!isset($_GET['id'])) {
        jsonResponse(['error' => 'Table ID is required'], 400);
    }
    
    $id = (int)$_GET['id'];
    
    try {
        // First check if table exists
        $checkStmt = $pdo->prepare("SELECT * FROM tables WHERE id = ?");
        $checkStmt->execute([$id]);
        $table = $checkStmt->fetch();
        
        if (!$table) {
            jsonResponse(['error' => 'Table not found'], 404);
        }
        
        // Check if table has active reservations
        $resStmt = $pdo->prepare(
            "SELECT COUNT(*) AS count FROM reservations 
             WHERE tableId = ? AND status NOT IN ('cancelled', 'completed')"
        );
        $resStmt->execute([$id]);
        $result = $resStmt->fetch();
        
        if ($result['count'] > 0) {
            jsonResponse([
                'error' => 'Cannot delete table with active reservations. Please cancel or complete the reservations first.'
            ], 400);
        }
        
        // Delete the table
        $stmt = $pdo->prepare("DELETE FROM tables WHERE id = ?");
        $stmt->execute([$id]);
        
        jsonResponse(['success' => true, 'message' => 'Table deleted successfully']);
    } catch (PDOException $e) {
        jsonResponse(['error' => 'Failed to delete table: ' . $e->getMessage()], 500);
    }
}

// Method not allowed
jsonResponse(['error' => 'Method not allowed'], 405);
?>