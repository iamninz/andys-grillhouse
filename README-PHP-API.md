# PHP API Integration Guide for Andy's Grillhouse

This guide explains how to use PHP to access your MySQL database alongside your Node.js application. This hybrid approach gives you flexibility to use both technologies with the same database.

## Overview

You can access your MySQL database in two ways:

1. **Direct PHP Access**: Standalone PHP scripts that connect directly to your MySQL database
2. **Node.js with PHP API Backend**: Your Node.js application can call PHP API endpoints instead of directly accessing the database

## Setup Instructions

### 1. PHP API Configuration

1. Upload the `php-api` folder to your web server
2. Edit `php-api/config.php` and update the database credentials:

```php
$config = [
    'host'     => 'YOUR_MYSQL_HOST', // e.g., example.com or IP
    'database' => 'YOUR_DATABASE_NAME', // e.g., andysgrillhouse_db
    'username' => 'YOUR_MYSQL_USERNAME',
    'password' => 'YOUR_MYSQL_PASSWORD'
];
```

### 2. Node.js Integration (Optional)

If you want your Node.js application to use the PHP API:

1. Set the PHP API URL in your environment variables:

```
PHP_API_URL=https://your-website.com/php-api
```

2. Use the `php-api-service.ts` in your Node.js application

## Available PHP Scripts

### Standalone PHP Examples

These scripts provide a user interface for database operations:

- **`php-examples/index.php`**: Home page with links to all examples
- **`php-examples/get_tables.php`**: View all tables with their details
- **`php-examples/get_reservations.php`**: View reservations with filtering options
- **`php-examples/create_reservation.php`**: Form to create new reservations
- **`php-examples/update_reservation_status.php`**: Update reservation status

### PHP API Endpoints

These API endpoints provide JSON data and can be called from any client:

- **`php-api/tables.php`**: CRUD operations for tables
- **`php-api/reservations.php`**: CRUD operations for reservations

## Example: PHP API from Node.js

```typescript
// server/index.ts example
import express from 'express';
import { setupPhpApiRoutes } from './php-routes';
import { setupAuth } from './auth';

const app = express();
app.use(express.json());

// Set up authentication
setupAuth(app);

// Use PHP API for database access
const server = await setupPhpApiRoutes(app);

server.listen(5000, () => {
  console.log('Server running on port 5000');
});
```

## Example: Direct PHP Access

You can also directly use PHP to access your database. Here's a simple example:

```php
<?php
// Connect to database
$host = 'YOUR_MYSQL_HOST';
$dbname = 'YOUR_MYSQL_DATABASE';
$username = 'YOUR_MYSQL_USER';
$password = 'YOUR_MYSQL_PASSWORD';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Query tables
    $stmt = $pdo->query("SELECT * FROM tables");
    $tables = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Display tables
    foreach ($tables as $table) {
        echo "Table: {$table['name']} - Capacity: {$table['capacity']}<br>";
    }
} catch (PDOException $e) {
    die("Database error: " . $e->getMessage());
}
?>
```

## Benefits of Using PHP with MySQL

1. **Direct Database Access**: PHP has excellent support for MySQL with simpler syntax
2. **Shared Hosting Compatibility**: Works with standard cPanel/shared hosting environments
3. **Easier Integration**: Can be integrated into existing PHP websites or CMSes
4. **Simplified Deployment**: No need for Node.js server configuration on shared hosting

## Security Considerations

- The PHP examples include basic security measures like prepared statements
- For production use, add proper authentication to the PHP API endpoints
- Restrict access to admin functions in PHP API through proper authentication
- Consider using HTTPS to encrypt data between clients and the PHP API

---

For questions or issues, contact support at [andysgrillhouse@yahoo.com](mailto:andysgrillhouse@yahoo.com).