SHELL := /bin/sh
PYTHON ?= python3
DOCKER ?= docker
IMAGE ?= yedit:local
PORT ?= 8080

.PHONY: help serve check docker-build docker-run clean

help:
	@printf '%s\n' 'YEdit development commands:' '  make serve        Run the local development server' '  make check        Validate project folders and local asset paths' '  make docker-build Build the Docker image' '  make docker-run   Run YEdit on http://localhost:$(PORT)' '  make clean        Remove local build/cache artifacts'

serve:
	$(PYTHON) tools/serve.py --host 0.0.0.0 --port $(PORT)

check:
	$(PYTHON) tools/check_project.py

docker-build:
	$(DOCKER) build -t $(IMAGE) .

docker-run:
	$(DOCKER) run --rm -p $(PORT):80 $(IMAGE)

clean:
	find . -type d -name __pycache__ -prune -exec rm -rf {} +
