;;; publish.el --- Static site builder for button -*- lexical-binding: t; -*-

(require 'cl-lib)
(require 'subr-x)

(prefer-coding-system 'utf-8)
(set-default-coding-systems 'utf-8)
(setq make-backup-files nil
      auto-save-default nil
      vc-handled-backends nil
      org-confirm-babel-evaluate nil
      python-indent-guess-indent-offset-verbose nil)

(let ((dirs (append
             (when-let ((d (getenv "EMACS_HTMLIZE_DIR"))) (list d))
             (file-expand-wildcards "/usr/share/emacs/site-lisp/elpa-src/htmlize-*")
             (file-expand-wildcards "/usr/share/emacs/site-lisp/elpa/htmlize-*")
             (file-expand-wildcards "~/.config/emacs/.local/straight/build*/htmlize")
             (file-expand-wildcards "~/.config/emacs/.local/straight/repos/htmlize")
             (file-expand-wildcards "~/.emacs.d/elpa/htmlize-*")
             (file-expand-wildcards "~/.config/emacs/elpa/htmlize-*"))))
  (dolist (d dirs)
    (when (file-directory-p d)
      (add-to-list 'load-path d))))
(unless (require 'htmlize nil t)
  (error "htmlize not found; install elpa-htmlize or set EMACS_HTMLIZE_DIR"))

(require 'org)
(require 'ox)
(require 'ox-html)
(require 'ox-publish)
(require 'org-element)
(require 'xml)

(defconst site-root
  (file-name-directory (expand-file-name (or load-file-name buffer-file-name))))
(defconst site-org-dir (expand-file-name "org/" site-root))
(defconst site-public-dir (expand-file-name "public/" site-root))
(defconst site-url "https://ibutton.site")
(defconst site-title "Ruoyu Wu")
(defconst site-default-description
  "Ruoyu Wu — public policy at the University of Virginia, health policy, and federal oversight.")

(defun site-esc (s)
  (xml-escape-string (or s "")))

(defun site-relative-to-org (filename)
  (replace-regexp-in-string
   "\\\\" "/"
   (file-relative-name (expand-file-name filename) site-org-dir)))

(defun site-relative-root (rel-org-path)
  "Return relative path prefix (\".\" or \"..\") from REL-ORG-PATH to site root."
  (let* ((dir (file-name-directory rel-org-path))
         (parts (and dir (cl-remove-if #'string-empty-p (split-string dir "/")))))
    (if (null parts)
        "."
      (mapconcat (lambda (_) "..") parts "/"))))

(defun site-canonical-url (rel-org-path)
  (let ((html-rel (concat (file-name-sans-extension rel-org-path) ".html")))
    (cond
     ((string= html-rel "index.html") (concat site-url "/"))
     ((string-suffix-p "/index.html" html-rel)
      (concat site-url "/" (string-remove-suffix "index.html" html-rel)))
     (t (concat site-url "/" html-rel)))))

(defun site-active-section (rel-org-path)
  (cond
   ((string= rel-org-path "index.org") "home")
   ((string-prefix-p "experience" rel-org-path) "experience")
   ((string-prefix-p "internships" rel-org-path) "internships")
   ((string-prefix-p "about" rel-org-path) "about")
   ((string-prefix-p "cv" rel-org-path) "cv")
   (t "")))

(defun site-read-org-metadata (file)
  (with-temp-buffer
    (setq default-directory (file-name-directory (expand-file-name file)))
    (insert-file-contents file)
    (org-mode)
    (let ((ast (org-element-parse-buffer))
          (kw nil))
      (org-element-map ast 'keyword
        (lambda (k)
          (push (cons (upcase (org-element-property :key k))
                      (string-trim (or (org-element-property :value k) "")))
                kw)))
      (setq kw (nreverse kw))
      (let ((title (or (cdr (assoc "TITLE" kw)) (file-name-base file)))
            (description (or (cdr (assoc "DESCRIPTION" kw)) site-default-description)))
        (list :file file :title title :description description)))))

(defun site-build-nav-html (root active)
  (let ((items `(("internships" "Internships" ,(concat root "/internships.html") "Healthcare policy and research internships")
                 ("experience"  "Experience"  ,(concat root "/experience.html")  "Research, teaching, and leadership")
                 ("about"       "About"       ,(concat root "/about.html")       "About, dogs, and contact"))))
    (concat
     "<a class=\"skip-link\" href=\"#content\">Skip to content</a>\n"
     "<nav id=\"main\" aria-label=\"Primary\">\n"
     (format "  <a class=\"logo-link\" href=\"%s/index.html\" aria-label=\"%s, home\"%s><span class=\"logo\"><img src=\"%s/favicon.svg\" alt=\"\" />%s</span></a>\n"
             root (site-esc site-title) (if (string= active "home") " aria-current=\"page\"" "") root (site-esc site-title))
     "  <div id=\"site-links\">\n"
     (mapconcat (lambda (it)
                  (cl-destructuring-bind (k label href title) it
                    (format "  <a href=\"%s\" title=\"%s\"%s>%s</a>"
                            href (site-esc title)
                            (if (string= k active) " aria-current=\"page\" class=\"active\"" "")
                            label)))
                items "\n")
     "\n  </div>\n</nav>\n")))

(defun site-build-postamble-html (root)
  (concat
   "<div class=\"footer-row\">\n"
   (format "<p class=\"author\">© 2027 %s</p>\n" (site-esc site-title))
   "<nav class=\"footer-links\" aria-label=\"Contact\">"
   "<a href=\"mailto:llucywuu@gmail.com\">Email</a>"
   "<a href=\"https://www.linkedin.com/in/lucyruoyuwu/\">LinkedIn</a>"
   (format "<a href=\"%s/Ruoyu_Wu_CV.pdf\">CV</a>" root)
   "</nav>\n</div>"))

(defun site-asset-version (path)
  "Return a content fingerprint for an asset at PATH relative to the site."
  (with-temp-buffer
    (insert-file-contents-literally (expand-file-name path site-root))
    (substring (secure-hash 'sha256 (current-buffer)) 0 12)))

(defun site-version-image-urls (root)
  "Version root image links and sources in the current HTML buffer."
  (goto-char (point-min))
  (while (re-search-forward "\\b\\(href\\|src\\)=\"\\([^\"]+\\)\"" nil t)
    (let ((attribute (match-string 1))
          (url (match-string 2))
          (begin (match-beginning 0))
          (end (match-end 0)))
      (when (and (string-prefix-p (concat root "/") url)
                 (string-match-p "\\.\\(?:gif\\|ico\\|jpe?g\\|png\\|svg\\|webp\\)\\'" url))
        (let* ((relative (string-remove-prefix (concat root "/") url))
               (source (concat "static/" relative)))
          (when (and (not (string-match-p "/" relative))
                     (file-regular-p (expand-file-name source site-root)))
            (goto-char begin)
            (delete-region begin end)
            (insert (format "%s=\"%s?v=%s\""
                            attribute url (site-asset-version source)))))))))

(defun site-build-html-head (meta rel-org-path)
  (let* ((root (site-relative-root rel-org-path))
         (home (string= rel-org-path "index.org"))
         (full-title (if home
                         (plist-get meta :title)
                       (format "%s | %s" (plist-get meta :title) site-title)))
         (desc (or (plist-get meta :description) site-default-description))
         (canonical (site-canonical-url rel-org-path)))
    (mapconcat
     #'identity
     (delq nil
           (list
            "<meta name=\"color-scheme\" content=\"light dark\" />"
            "<meta name=\"theme-color\" content=\"#3f596a\" media=\"(prefers-color-scheme: light)\" />"
            "<meta name=\"theme-color\" content=\"#141413\" media=\"(prefers-color-scheme: dark)\" />"
            (format "<link rel=\"canonical\" href=\"%s\" />" (site-esc canonical))
            (format "<meta property=\"og:site_name\" content=\"%s\" />" (site-esc site-title))
            (format "<meta property=\"og:title\" content=\"%s\" />" (site-esc full-title))
            "<meta property=\"og:type\" content=\"website\" />"
            (format "<meta property=\"og:url\" content=\"%s\" />" (site-esc canonical))
            (format "<meta property=\"og:description\" content=\"%s\" />" (site-esc desc))
            (when home
              "<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"name\":\"Ruoyu Wu\",\"alternateName\":[\"Ruoyu (Lucy) Wu\",\"ibutton.site\"],\"url\":\"https://ibutton.site/\"},{\"@type\":\"Person\",\"name\":\"Ruoyu Wu\",\"alternateName\":\"Lucy Wu\",\"url\":\"https://ibutton.site/\",\"sameAs\":[\"https://www.linkedin.com/in/lucyruoyuwu/\"]}]}</script>")
            (format "<link rel=\"icon\" type=\"image/svg+xml\" href=\"%s/favicon.svg\" />" root)
            (format "<link rel=\"stylesheet\" href=\"%s/resources/style/org.css?v=%s\" type=\"text/css\" />"
                    root (site-asset-version "resources/style/org.css"))
            (when home
              (format "<link rel=\"stylesheet\" href=\"%s/resources/style/index.css?v=%s\" type=\"text/css\" />"
                      root (site-asset-version "resources/style/index.css")))
            (when (or home (string= rel-org-path "about.org"))
              (format "<script defer src=\"%s/resources/js/photos.js?v=%s\"></script>"
                      root (site-asset-version "resources/js/photos.js")))
            (when home
              (format "<script defer src=\"%s/resources/js/dogs.js?v=%s\"></script>"
                      root (site-asset-version "resources/js/dogs.js")))))
     "\n")))

(defun site-org-html-publish-to-html (plist filename pub-dir)
  (let* ((rel (site-relative-to-org filename))
         (root (site-relative-root rel))
         (meta (site-read-org-metadata filename))
         (merged (org-combine-plists
                  plist
                  (list :html-head (site-build-html-head meta rel)
                        :with-title (not (string= rel "index.org"))
                        :html-preamble (site-build-nav-html root (site-active-section rel))
                        :html-postamble (site-build-postamble-html root))))
         (out (org-html-publish-to-html merged filename pub-dir)))
    (when (and out (file-exists-p out))
      (with-temp-buffer
        (insert-file-contents out)
        (goto-char (point-min))
        (when (and (re-search-forward "<body\\([^>]*\\)>" nil t)
                   (not (string-match-p "id=" (match-string 1))))
          (replace-match (format "<body id=\"top\"%s>" (match-string 1)) t t))
        (site-version-image-urls root)
        (write-region (point-min) (point-max) out nil 'silent)))
    out))

(defun site-generate-sitemap ()
  (let* ((files (sort (directory-files-recursively site-public-dir "\\.html$") #'string<))
         (urls nil))
    (dolist (f files)
      (let ((rel (replace-regexp-in-string "\\\\" "/" (file-relative-name f site-public-dir))))
        (unless (string= rel "404.html")
          (push (cons (if (string= rel "index.html") (concat site-url "/") (concat site-url "/" rel))
                      (format-time-string "%Y-%m-%d"
                                          (file-attribute-modification-time (file-attributes f))))
                urls))))
    (with-temp-file (expand-file-name "sitemap.xml" site-public-dir)
      (insert "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
              "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n")
      (dolist (u (nreverse urls))
        (insert (format "  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n"
                        (site-esc (car u)) (cdr u))))
      (insert "</urlset>\n"))))

(setq org-html-doctype "html5"
      org-html-html5-fancy t
      org-html-divs '((preamble "div" "preamble")
                      (content "main" "content")
                      (postamble "footer" "postamble"))
      org-html-style-default ""
      org-html-scripts ""
      org-html-head-include-default-style nil
      org-html-head-include-scripts nil
      org-html-htmlize-output-type 'css
      org-html-validation-link nil
      org-html-metadata-timestamp-format "%Y-%m-%d"
      org-publish-use-timestamps-flag nil)

(setq org-publish-project-alist
      `(("site-org"
         :base-directory ,site-org-dir
         :base-extension "org"
         :publishing-directory ,site-public-dir
         :recursive t
         :exclude "\\(?:^setup\\.org$\\|\\.inc\\.org$\\)"
         :publishing-function site-org-html-publish-to-html
         :headline-levels 4
         :section-numbers nil
         :with-toc nil
         :with-author nil
         :with-creator nil
         :with-date nil
         :with-latex nil
         :with-sub-superscript nil
         :with-smart-quotes t)
        ("site-resources"
         :base-directory ,(expand-file-name "resources/" site-root)
         :base-extension "css\\|woff2\\|svg\\|png\\|jpg\\|jpeg\\|webp\\|gif\\|ico\\|js\\|txt\\|webmanifest"
         :publishing-directory ,(expand-file-name "resources/" site-public-dir)
         :recursive t
         :publishing-function org-publish-attachment)
        ("site-static"
         :base-directory ,(expand-file-name "static/" site-root)
         :base-extension "pdf\\|png\\|jpg\\|jpeg\\|JPG\\|webp\\|gif\\|svg\\|ico\\|txt\\|xml"
         :publishing-directory ,site-public-dir
         :recursive nil
         :publishing-function org-publish-attachment)
        ("site" :components ("site-org" "site-resources" "site-static"))))

(defun site-publish-all ()
  (org-publish "site" t)
  (copy-file (expand-file-name "static/CNAME" site-root)
             (expand-file-name "CNAME" site-public-dir) t)
  (site-generate-sitemap))

(defun site-collect-ids (html-file)
  (let ((ids (make-hash-table :test #'equal)))
    (with-temp-buffer
      (insert-file-contents html-file)
      (while (re-search-forward "\\bid=\"\\([^\"]+\\)\"" nil t)
        (puthash (match-string 1) t ids)))
    ids))

(defun site-check ()
  (let ((errs nil)
        (id-cache (make-hash-table :test #'equal))
        (html-files (directory-files-recursively site-public-dir "\\.html$")))
    (cl-flet ((fail (fmt &rest args) (push (apply #'format fmt args) errs)))
      (dolist (rel '(".nojekyll" "index.html" "experience.html" "internships.html"
                     "about.html" "404.html" "sitemap.xml" "robots.txt" "CNAME"
                     "Ruoyu_Wu_CV.pdf"
                     "favicon.svg" "resources/js/dogs.js" "resources/js/photos.js"
                     "resources/style/org.css" "resources/style/index.css"
                     "resources/fonts/droid-serif.woff2"
                     "resources/fonts/droid-serif-italic.woff2"
                     "resources/fonts/droid-sans.woff2"
                     "resources/fonts/droid-sans-mono.woff2"
                     "profile.jpg" "portrait.jpg" "lucy-button.jpg"
                     "shiba-smile.jpg" "button-smile.jpg"
                     "dogs-stairs.jpg" "dogs-pose.jpg"))
        (unless (file-exists-p (expand-file-name rel site-public-dir))
          (fail "missing file: %s" rel)))

      (let ((idx (expand-file-name "index.html" site-public-dir)))
        (when (file-exists-p idx)
          (let ((ids (site-collect-ids idx)))
            (dolist (id '("top" "content" "about" "experience" "internships" "dogs"
                          "about-heading" "experience-heading" "internships-heading" "dogs-heading"))
              (unless (gethash id ids)
                (fail "missing anchor #%s in index.html" id))))))

      (dolist (f html-files)
        (puthash f (site-collect-ids f) id-cache))
      (dolist (f html-files)
        (let ((rel-src (file-relative-name f site-public-dir))
              (base (file-name-directory f)))
          (with-temp-buffer
            (insert-file-contents f)
            (while (re-search-forward "\\b\\(?:href\\|src\\)=\"\\([^\"]+\\)\"" nil t)
              (let ((url (xml-substitute-special (match-string 1))))
                (unless (or (string-empty-p url)
                            (string-match-p "\\`\\(?:https?\\|mailto\\|tel\\|data\\|javascript\\):" url))
                  (let* ((parts (split-string url "#"))
                         (p (car (split-string (car parts) "[?]")))
                         (frag (cadr parts))
                         (target (cond ((string-empty-p p) f)
                                       ((string-prefix-p "/" p)
                                        (expand-file-name (substring p 1) site-public-dir))
                                       (t (expand-file-name p base)))))
                    (when (file-directory-p target)
                      (setq target (expand-file-name "index.html" target)))
                    (if (not (file-exists-p target))
                        (fail "broken link in %s: %s" rel-src url)
                      (when (and frag (not (string-empty-p frag)) (string-suffix-p ".html" target))
                        (let ((ids (or (gethash target id-cache)
                                       (puthash target (site-collect-ids target) id-cache))))
                          (unless (gethash frag ids)
                            (fail "broken anchor in %s: %s" rel-src url))))))))))))

      (let ((sm (expand-file-name "sitemap.xml" site-public-dir)))
        (when (file-exists-p sm)
          (condition-case err
              (unless (xml-parse-file sm) (fail "empty xml: sitemap.xml"))
            (error (fail "invalid xml in sitemap.xml: %s" (error-message-string err)))))))

    (when errs
      (dolist (e (nreverse errs))
        (message "check failed: %s" e))
      (kill-emacs 1))))

(provide 'publish)
;;; publish.el ends here
