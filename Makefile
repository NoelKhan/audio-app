.PHONY: help setup backend web test

help:
	@echo "setup    install packages and create backend/.env"
	@echo "backend  start the server on http://localhost:5001 (needs MongoDB)"
	@echo "web      start the web app on http://localhost:3000"
	@echo "test     run every check"

setup:
	cd backend && npm ci
	cd web && npm ci
	@test -f backend/.env || sed "s/^JWT_SECRET=.*/JWT_SECRET=$$(openssl rand -hex 32)/" backend/.env.example > backend/.env

backend:
	cd backend && npm run dev

web:
	cd web && npm run dev

test:
	ci/run.sh
