@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
set "MAVEN_CMD=%SCRIPT_DIR%tools\apache-maven-3.9.9\bin\mvn.cmd"

if not exist "%MAVEN_CMD%" (
	echo [ERROR] Maven not found at:
	echo         %MAVEN_CMD%
	echo.
	pause
	exit /b 1
)

if not defined JAVA_HOME (
	if exist "C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot\bin\java.exe" (
		set "JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot"
	)
)

if not defined JAVA_HOME (
	echo [ERROR] JAVA_HOME is not set.
	echo         Please set JAVA_HOME to your JDK root, e.g.
	echo         C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot
	echo.
	pause
	exit /b 1
)

if not exist "%JAVA_HOME%\bin\java.exe" (
	echo [ERROR] JAVA_HOME is invalid: %JAVA_HOME%
	echo         Expected java.exe at: %JAVA_HOME%\bin\java.exe
	echo.
	pause
	exit /b 1
)

echo ============================================================
echo  Supply Chain Logistics Tracking System - Startup
echo ============================================================
echo.

echo [1/2] Starting Backend (Spring Boot)...
cd backend
start "Backend" cmd /k "set JAVA_HOME=%JAVA_HOME% && "%MAVEN_CMD%" spring-boot:run"
cd ..

echo [2/2] Installing and starting Frontend (React)...
cd frontend
echo Installing npm dependencies (first time only)...
call npm install
start "Frontend" cmd /k "npm run dev"
cd ..

echo.
echo ============================================================
echo  System starting up...
echo.
echo  Backend:  http://localhost:8080
echo  Frontend: http://localhost:3000
echo  H2 DB:    http://localhost:8080/h2-console
echo.
echo  Login credentials:
echo    admin   / admin123   (Admin)
echo    manager / manager123 (Manager)
echo    driver1 / driver123  (Driver)
echo ============================================================
echo.
pause
