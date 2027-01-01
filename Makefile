EMACS  ?= emacs
PYTHON ?= python3
PORT   ?= 8000

.PHONY: all build check serve clean

all: build

build:
	$(EMACS) --batch -Q -l publish.el --funcall site-publish-all
	@touch public/.nojekyll

check: build
	$(EMACS) --batch -Q -l publish.el --funcall site-check

serve: build
	$(PYTHON) -m http.server $(PORT) --directory public

clean:
	rm -rf public
