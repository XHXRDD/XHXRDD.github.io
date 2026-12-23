# -*- coding: utf-8 -*-
"""扫描站点根目录 *.html 自动生成 sitemap.xml。

用法（在站点根目录执行）：
    python tools/gen-sitemap.py

排除：404.html（错误页不应被收录）。
lastmod 取文件最后修改日期；新增页面后重跑本脚本即可。
"""
import os
import re
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://zettathings.top"
# 排除错误页与搜索引擎验证文件（baidu_verify_*.html、google*.html 等）
EXCLUDE_RE = re.compile(r"^(404\.html|baidu_verify.*\.html|google[0-9a-z]+\.html|sogou.*\.html)$", re.I)

# 首页优先级最高，其余按需调整
PRIORITY = {"index.html": ("1.0", "daily")}
DEFAULT = ("0.7", "weekly")


def collect():
    pages = []
    for name in sorted(os.listdir(ROOT)):
        if not name.lower().endswith(".html") or EXCLUDE_RE.match(name):
            continue
        path = os.path.join(ROOT, name)
        if not os.path.isfile(path):
            continue
        mtime = date.fromtimestamp(os.path.getmtime(path)).isoformat()
        pages.append((name, mtime))
    return pages


def build(pages):
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for name, mtime in pages:
        loc = SITE + "/" if name == "index.html" else SITE + "/" + name
        priority, changefreq = PRIORITY.get(name, DEFAULT)
        lines += ['  <url>',
                  '    <loc>%s</loc>' % loc,
                  '    <lastmod>%s</lastmod>' % mtime,
                  '    <changefreq>%s</changefreq>' % changefreq,
                  '    <priority>%s</priority>' % priority,
                  '  </url>']
    lines.append('</urlset>')
    return "\n".join(lines) + "\n"


def main():
    pages = collect()
    out = os.path.join(ROOT, "sitemap.xml")
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(build(pages))
    print("生成 %s：%d 个页面" % (out, len(pages)))
    for name, _ in pages:
        print("  -", name)


if __name__ == "__main__":
    main()
