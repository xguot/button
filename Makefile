EMACS  ?= emacs
PYTHON ?= python3
PORT   ?= 8000

.PHONY: all build check serve cv clean

all: build

build:
	$(EMACS) --batch -Q -l publish.el --funcall site-publish-all
	@touch public/.nojekyll

check: build
	$(EMACS) --batch -Q -l publish.el --funcall site-check

serve: build
	$(PYTHON) -m http.server $(PORT) --directory public

cv:
	cd docs && pdflatex -interaction=nonstopmode cv.tex && pdflatex -interaction=nonstopmode cv.tex
	cp docs/cv.pdf static/Ruoyu_Wu_CV.pdf

clean:
	rm -rf public
