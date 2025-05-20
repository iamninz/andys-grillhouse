# Andy's Grillhouse Restaurant Application

This application is a complete restaurant management system for Andy's Grillhouse, featuring table reservations, floor plan management, and customer engagement functionalities.

## Database Options

This application can work with either PostgreSQL (default) or MySQL databases:

### PostgreSQL (Default)
- The application is configured to use PostgreSQL by default
- PostgreSQL connection details are read from the DATABASE_URL environment variable

### MySQL (cPanel)
- The application can also connect to a MySQL database hosted on cPanel
- To switch to MySQL, follow the instructions below

## Switching to MySQL Database

To use your cPanel MySQL database with this application:

1. Make sure your MySQL credentials are set up as environment variables:
   - MYSQL_HOST
   - MYSQL_USER
   - MYSQL_PASSWORD
   - MYSQL_DATABASE

2. Run the MySQL setup script to create the necessary database tables:
   ```
   npx tsx server/mysql-update.ts
   ```

3. Run the MySQL connection script to set up the environment variables:
   ```
   npx tsx server/mysql-connect.ts
   ```

4. Restart the application:
   ```
   npm run dev
   ```

## Admin Access

After setting up MySQL, you can log in with these admin credentials:
- Username: admin
- Password: admin123

## Switching Back to PostgreSQL

To switch back to PostgreSQL, simply delete the .env file and restart the application.

## Database Export

To export your database for backup or migration:

### PostgreSQL Export
```
npx tsx server/export-pg-database.ts
```

### MySQL Export
```
npx tsx server/export-mysql-database.ts
```

## Troubleshooting

If you encounter database connection issues:

1. Check your environment variables
2. Make sure your database credentials are correct
3. For MySQL users, ensure that your cPanel database allows remote connections
4. Try running the database inspection script to check your connection:
   ```
   npx tsx server/mysql-inspector.ts
   ```