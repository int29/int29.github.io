#!/usr/bin/env python3
"""Check a built site without third-party Python dependencies."""

import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.titles = 0
        self.language = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.language = attrs.get("lang")
        if tag == "title":
            self.titles += 1
        for attr in ("href", "src", "data-src"):
            if attrs.get(attr):
                self.links.append(attrs[attr])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--baseurl", default="")
    args = parser.parse_args()
    root = args.directory.resolve()
    baseurl = args.baseurl.rstrip("/")
    errors = []
    pages = list(root.rglob("*.html"))
    if not pages:
        errors.append("No HTML pages were generated")

    def check_link(link, source):
        url = urlsplit(link)
        if link.startswith("//"):
            errors.append(f"{source}: protocol-relative URL {link}")
            return
        if url.scheme or url.netloc or not url.path:
            return
        path = unquote(url.path)
        if path.startswith("/"):
            if baseurl:
                if path != baseurl and not path.startswith(baseurl + "/"):
                    errors.append(f"{source}: URL missing baseurl: {link}")
                    return
                path = path[len(baseurl):]
            target = root / path.lstrip("/")
        else:
            target = source.parent / path
        # Jekyll's /ML permalink writes ML.html; Pages serves it at /ML.
        candidates = [target, target / "index.html", Path(str(target) + ".html")]
        if not any(candidate.is_file() for candidate in candidates):
            errors.append(f"{source.relative_to(root)}: missing target {link}")

    for source in pages:
        page = Page()
        page.feed(source.read_text(encoding="utf-8"))
        if page.titles != 1:
            errors.append(f"{source.relative_to(root)}: expected one title, got {page.titles}")
        if page.language != "ko-KR":
            errors.append(f"{source.relative_to(root)}: expected ko-KR language")
        for link in page.links:
            check_link(link, source)

    if (root / 'assets/search.json').exists() or (root / 'assets/js/search.js').exists():
        errors.append('Obsolete global search assets were published')

    atom = {"atom": "http://www.w3.org/2005/Atom"}
    feed = ET.parse(root / "feed.xml")
    if not feed.findtext("atom:title", namespaces=atom):
        errors.append("Feed has no title")
    sitemap = ET.parse(root / "sitemap.xml")
    generated_urls = [link.get("href", "") for link in feed.findall(".//atom:link", atom)]
    generated_urls += [loc.text or "" for loc in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    if any(urlsplit(url).hostname in ("localhost", "127.0.0.1") for url in generated_urls):
        errors.append("Localhost URL in feed or sitemap metadata")

    for unwanted in ("aboutodaje.html", "docker-compose.yml", "Dockerfile", "Gemfile.lock", "scripts", "tests"):
        if (root / unwanted).exists():
            errors.append(f"Unexpected published file: {unwanted}")
    if list(root.rglob("*.pptx")):
        errors.append("Presentation file was copied into the site")

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {len(pages)} HTML pages, feed and sitemap.")


if __name__ == "__main__":
    main()
