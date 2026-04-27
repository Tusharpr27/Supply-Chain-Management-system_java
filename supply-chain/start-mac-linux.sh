#!/bin/bash
echo "============================================================"
echo " Supply Chain Logistics Tracking System - Startup"
echo "============================================================"
echo ""

# Start backend
echo "[1/2] Starting Backend (Spring Boot)..."
cd backend
mvn spring-boot:run &
BACKEND_PID=$!
cd ..

# Wait for backend to start
echo "Waiting for backend to start..."
sleep 10

# Start frontend
echo "[2/2] Installing and starting Frontend (React)..."
cd frontend
npm install
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "============================================================"
echo " System is running!"
echo ""
echo " Backend:  http://localhost:8080"
echo " Frontend: http://localhost:3000"
echo " H2 DB:    http://localhost:8080/h2-console"
echo ""
echo " Login credentials:"
echo "   admin   / admin123   (Admin)"
echo "   manager / manager123 (Manager)"
echo "   driver1 / driver123  (Driver)"
echo "============================================================"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait and cleanup on exit
trap "echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
