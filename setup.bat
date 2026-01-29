@echo off
echo Setting up Notes & Resource Sharing Platform with Supabase...
echo.

echo Installing root dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Failed to install root dependencies
    pause
    exit /b 1
)

echo.
echo Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo Failed to install server dependencies
    pause
    exit /b 1
)

echo.
echo Installing client dependencies...
cd ../client
call npm install
if %errorlevel% neq 0 (
    echo Failed to install client dependencies
    pause
    exit /b 1
)

cd ..
echo.
echo Setup complete!
echo.
echo IMPORTANT: Before starting the application:
echo 1. Create a Supabase project at https://supabase.com
echo 2. Update server/.env with your Supabase credentials:
echo    - SUPABASE_URL=your-project-url
echo    - SUPABASE_ANON_KEY=your-anon-key
echo    - SUPABASE_SERVICE_KEY=your-service-role-key
echo 3. Run the SQL schema in server/database/schema.sql in your Supabase SQL editor
echo 4. Run: npm run dev
echo 5. Open http://localhost:3000 in your browser
echo.
echo Note: The first registered user can be made admin by updating
echo the is_admin field to true in the Supabase dashboard
echo.
pause