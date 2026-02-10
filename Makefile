.PHONY: help setup demo verify clean test backend frontend mobile

help:
	@echo "Audio App - Makefile Commands"
	@echo "=============================="
	@echo "setup     - Install all dependencies"
	@echo "demo      - Run audio app demos"
	@echo "verify    - Verify setup"
	@echo "test      - Run tests"
	@echo "backend   - Start backend server"
	@echo "frontend  - Start frontend (web)"
	@echo "mobile    - Build mobile app"
	@echo "clean     - Clean generated files"

setup:
	@echo "Setting up Audio App environment..."
	pip install -r requirements.txt
	cd backend && pip install -r requirements.txt
	cd web && npm install
	cd mobile && npm install
	@echo "✓ Setup complete!"

demo:
	@echo "Running Audio App demos..."
	python3 run_demos.py

verify:
	@echo "Verifying Audio App setup..."
	python3 verify_audio.py

test:
	@echo "Running Audio App tests..."
	pytest backend/tests/ -v
	@echo "✓ Tests complete!"

backend:
	@echo "Starting backend server..."
	cd backend && python3 app.py

frontend:
	@echo "Starting web frontend..."
	cd web && npm run dev

mobile:
	@echo "Building mobile app..."
	cd mobile && npm run build

clean:
	@echo "Cleaning Audio App..."
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "node_modules" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	rm -rf backend/uploads/ backend/*.log
	@echo "✓ Cleanup complete!"
