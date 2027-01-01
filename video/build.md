# Build both stores from an empty folder

Made by `node video/tools/guide.ts` from the real store files. Don't edit it by hand.

After the last step, your files are exactly the ones in this repo. `node video/tools/follow.ts <empty folder>` follows all steps, builds every one that runs, and compares the result.

**You need:** a Mac with an Apple chip, Blood 0.0.28 (`curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.28`), Node.js 26, and `wasm-ld` (it comes with Rust, or `brew install lld`). Put the Tailwind program in `.tools/`, as [the README](../README.md#what-you-need) says.

**How to read the code:** a new file is shown in full. In a changed file, lines with `+` are new, lines with `-` go away, and the others help you find the place.

1. [An empty folder, the tools and the design](#step-1)
2. [Blood: the workspace and its packages](#step-2)
3. [Blood: the database, the home page and the server](#step-3)
4. [Blood: the wall, in the browser](#step-4)
5. [Blood: selling a pair](#step-5)
6. [Blood: live in every window](#step-6)
7. [Blood: every pair, and how it works](#step-7)
8. [Blood: hot reload](#step-8)
9. [Next.js: the project](#step-9)
10. [Next.js: the database, the layout and the home page](#step-10)
11. [Next.js: the wall, in the browser](#step-11)
12. [Next.js: selling a pair](#step-12)
13. [Next.js: live in every window](#step-13)
14. [Next.js: every pair, and how it works](#step-14)

<a id="step-1"></a>

## Step 1. An empty folder, the tools and the design

Copy these from the repo, as they are:

- [`shared/theme.css`](../shared/theme.css)
- [`shared/fonts/archivo.woff2`](../shared/fonts/archivo.woff2)
- [`shared/fonts/archivo-narrow.woff2`](../shared/fonts/archivo-narrow.woff2)
- [`sneaker-drop/shared/schema.sql`](../sneaker-drop/shared/schema.sql)
- [`sneaker-drop/shared/seed.sql`](../sneaker-drop/shared/seed.sql)
- [`sneaker-drop/shared/store.css`](../sneaker-drop/shared/store.css)
- [`sneaker-drop/shared/shoes/switchback.svg`](../sneaker-drop/shared/shoes/switchback.svg)
- [`sneaker-drop/shared/shoes/paperboy.svg`](../sneaker-drop/shared/shoes/paperboy.svg)
- [`sneaker-drop/shared/shoes/nightbus.svg`](../sneaker-drop/shared/shoes/nightbus.svg)
- [`sneaker-drop/shared/shoes/lowtide.svg`](../sneaker-drop/shared/shoes/lowtide.svg)

**Now:** Two folders with the design and the data. Both stores use them, so they can't drift apart.

<a id="step-2"></a>

## Step 2. Blood: the workspace and its packages

**New: `sneaker-drop/blood/workspace.blood`**

```rust
// Pinned: Blood 0.0.28, blood-web d911f71ef4308dad524a250ea89bcdeea77603f5.
Workspace {
    toolchain: "0.0.28"
    members: ["contract", "server"]
    grants: [
        Grant { source: .Blood, via: ["http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["http", "tls"], caps: [.Fs] }
        Grant { source: .Blood, via: ["http", "tls.io"], caps: [.Fs, .Net] }
        Grant { source: .Blood, via: ["sql.sqlite", "bsqlite"], caps: [.Clock, .Fs, .Random, .Stdio] }
    ]
}
```

**New: `sneaker-drop/blood/contract/package.blood`**

```rust
/// Types and text used by both the server and the browser.
Package {
    name: "hundred"
    src: "."
    caps: []
    deps: [
        Dep { name: "web", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web" } }
    ]
}
```

**New: `sneaker-drop/blood/contract/types.blood`**

```rust
/// What the live connection sends, and words used in more than one place. See shared/API.md.
namespace hundred

@derive(Eq, Show, std.Json, web.Wire)
pub struct Stock {
    pub version: i64
    /// Pairs left per size, smallest size first.
    pub unsold: Vec<i64>
    pub here: i64
}

pub fn drop_path(slug: str) -> str { "/drops/${slug}" }
pub fn pair_path(slug: str, pair: i64) -> str { "/drops/${slug}/pairs/${pair}" }
pub fn record_path(slug: str) -> str { "/drops/${slug}/record" }
pub fn buy_path(slug: str) -> str { "/api/drops/${slug}/buy" }
pub fn live_path(slug: str) -> str { "/api/drops/${slug}/live" }

/// "1 pair", "63 pairs"
pub fn pairs(n: i64) -> str { if n == 1i64 { "1 pair" } else { "${n} pairs" } }

/// 1234567 -> "1,234,567"
pub fn thousands(n: i64) -> str {
    let digits = "${n}"
    let out: str = ""
    for i in 0..digits.len() {
        if i > 0u64 && (digits.len() - i) % 3u64 == 0u64 { out.push(",") }
        out.push(digits[i..(i + 1u64)])
    }
    out
}

/// 140 -> "$140". In Blood text, `$$` is one dollar sign.
pub fn dollars(n: i64) -> str { "$$${n}" }
```

**New: `sneaker-drop/blood/server/package.blood`**

```rust
/// Pages, API, SQLite and live updates in one program.
Package {
    name: "hundred.server"
    src: "."
    entry: "hundred.server.main"
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
    deps: [
        Dep { name: "web", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web" } }
        Dep { name: "web.http", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web/http" }, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "web.runtime", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web/runtime" } }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "sql", source: .Blood, caps: [.Clock] }
        Dep { name: "sql.sqlite", source: .Blood, caps: [.Clock, .Fs, .Random, .Stdio] }
        Dep { name: "hundred" }
    ]
}
```

**Run** in `sneaker-drop/blood`:

```sh
blood pkg lock
```

**Now:** Blood knows our packages, and what each one is allowed to do.

<a id="step-3"></a>

## Step 3. Blood: the database, the home page and the server

**New: `sneaker-drop/blood/server/db.blood`**

```rust
/// All database work. Tables are in shared/schema.sql.
namespace hundred.server

@derive(sql.Row)
pub struct DropRow {
    pub id: i64
    pub slug: str
    pub name: str
    pub alt: str
    pub price: i64
    pub opens: str
    pub story: str
    pub upper: str
    pub sole: str
    pub fit: str
    pub version: i64
    pub unsold: i64
}

priv const DROPS: str = "SELECT d.id AS id, d.slug AS slug, d.name AS name, d.alt AS alt, d.price AS price, d.opens AS opens, d.story AS story, d.upper AS upper, d.sole AS sole, d.fit AS fit, d.version AS version, sum(s.unsold) AS unsold FROM drops d JOIN stock s ON s.drop_id = d.id"

/// Creates and fills a new database. An existing one is left alone.
pub fn init_db(root: str) needs { sql.Db, std.sys.Fs } fails { sql.Error, std.sys.IoError, std.Malformed } {
    let tables = sql.scalar<i64>("SELECT count(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'drops'", [])?
    if tables > 0i64 { return }
    sql.exec_script(std.sys.Fs.read_text("${root}/schema.sql")?)?
    sql.exec_script(std.sys.Fs.read_text("${root}/seed.sql")?)?
}

pub fn list_drops() -> Vec<DropRow> needs { sql.Db } fails { sql.Error } {
    sql.query_as<DropRow>("${DROPS} GROUP BY d.id ORDER BY d.id", [])?
}
```

**New: `sneaker-drop/blood/server/pages.blood`**

```rust
/// Server-rendered pages. The reference markup is design/render.mjs.
namespace hundred.server

pub struct Look {
    /// "dark", "light" or "" to follow the system.
    pub theme: str
    pub gzip: bool
}

priv const LINK: str = "inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline"

/// The stage shows both stores inside one page, so it is the one place allowed to frame them.
/// The second header gives each store its own browser thread there, so neither can hold up the other.
priv fn framed(move r: http.Response, tier: web.http.Tier) -> http.Response {
    let csp = web.http.csp_for(tier).replace("frame-ancestors 'none'", "frame-ancestors 'self' http://127.0.0.1:4400")
    r.with_header("Content-Security-Policy", csp).with_header("Origin-Agent-Cluster", "?1")
}

priv fn head(title: str, island: str) -> web.Head needs { Site } {
    let h = web.Head {
        title,
        viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
        styles: [Site.asset("app.css")],
        preload_fonts: ["/fonts/archivo-narrow.woff2"],
    }
    if !island.is_empty() {
        h.preload = island
        h.more.push(web.Head.Tag.script(web.runtime.boot_url("/assets", !Site.dev())))
        if Site.dev() { h.more.push(web.Head.Tag.script("/__bw_dev/blood-dev.js", true)) }
    }
    h
}

priv fn theme_button(value: str, label: str, class: str, paths: str, mut v: web.View<()>) {
    v.el("button", class: class, label: label) { v =>
        v.attr("type", "submit")
        v.attr("name", "theme")
        v.attr("value", value)
        v.el("svg", class: "size-6", decorative: true) { v =>
            v.attr("viewBox", "0 0 24 24")
            v.attr("fill", "none")
            v.attr("stroke", "currentColor")
            v.attr("stroke-width", "2")
            v.attr("stroke-linecap", "round")
            v.attr("stroke-linejoin", "round")
            v.el("path") { v => v.attr("d", paths) }
        }
    }
}

/// Skip link, theme wrapper and header around every page.
priv fn shell(look: Look, mut v: web.View<()>, body: (mut web.View<()>) -> ()) {
    v.link("#content", class: "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-text focus:px-4 focus:py-3 focus:text-page") { v => v.text("Skip to content") }
    v.div { v =>
        if !look.theme.is_empty() { v.attr("data-theme", look.theme) }
        v.header(class: "flex w-full items-center gap-5 px-gutter md:gap-8 md:py-2") { v =>
            v.link("/", class: "mr-auto inline-flex min-h-tap items-center font-display text-title font-bold tracking-tight") { v => v.text("Hundred") }
            v.nav(class: "flex items-center gap-5 md:gap-8", label: "Main") { v =>
                v.link("/", class: LINK) { v => v.text("Drops") }
                v.link("/about", class: LINK) { v => v.text("How it works") }
            }
            v.el("form", class: "-mr-3 flex") { v =>
                v.attr("method", "post")
                v.attr("action", "/theme")
                theme_button("light", "Use light theme", "hidden size-tap items-center justify-center rounded-control hover:bg-hover dark:inline-flex", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4", mut v)
                theme_button("dark", "Use dark theme", "inline-flex size-tap items-center justify-center rounded-control hover:bg-hover dark:hidden", "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z", mut v)
            }
        }
        body(mut v)
        v.footer(class: "flex flex-wrap items-center justify-between gap-x-8 border-t border-rule px-gutter py-2 text-sm text-muted") { v =>
            v.p(class: "py-2") { v => v.text("Hundred is a demo. No payment is taken and nothing ships.") }
            v.link("/about", class: "inline-flex min-h-tap items-center font-medium text-text underline-offset-4 hover:underline") { v => v.text("How a drop works") }
        }
    }
}

/// Whole class names, so Tailwind finds them.
priv fn backdrop(slug: str) -> str {
    if slug == "switchback" { return "bg-switchback" }
    if slug == "paperboy" { return "bg-paperboy" }
    if slug == "nightbus" { return "bg-nightbus" }
    "bg-lowtide"
}

priv fn shoe(d: DropRow, class: str, first: bool, mut v: web.View<()>) {
    v.el("img", class: class) { v =>
        v.attr("src", "/shoes/${d.slug}.svg")
        v.attr("alt", d.alt)
        v.attr("width", "660")
        v.attr("height", "330")
        if first { v.attr("fetchpriority", "high") }
    }
}

priv fn state_of(d: DropRow) -> str {
    if !d.opens.is_empty() { return d.opens.clone() }
    if d.unsold == 0i64 { "Sold out" } else { "${hundred.pairs(d.unsold)} left" }
}

pub fn home_page(look: Look, drops: Vec<DropRow>) -> http.Response needs { Site } {
    framed(web.http.page(head("Hundred", ""), .Static, look.gzip) { v =>
        shell(look, mut v) { v =>
            v.main(id: "content", tab: .Skip, class: "first-screen flex flex-col outline-none") { v =>
                v.div(class: "flex flex-col gap-3 px-gutter pt-3 pb-6 md:pt-4 md:pb-8") { v =>
                    v.h1(class: "font-display text-question-md font-bold text-balance") { v => v.text("100 pairs of each shoe. No second run.") }
                    v.p(class: "max-w-prose text-lg text-balance text-muted") { v => v.text("One pair each, first come, first served. Open a drop and watch the boxes go.") }
                }
                v.ul(class: "grid flex-1 grid-cols-1 md:grid-cols-3") { v =>
                    for i in 0..drops.len() { list_item(drops[i], i == 0u64, mut v) }
                }
            }
        }
    }, .Static)
}

priv fn list_item(d: DropRow, first: bool, mut v: web.View<()>) {
    let block = if first { "flex text-ink md:col-span-3 lg:col-span-2 lg:row-span-3 ${backdrop(d.slug)}" } else { "flex text-ink ${backdrop(d.slug)}" }
    v.li(class: block) { v =>
        v.link(hundred.drop_path(d.slug), class: if first { "group flex flex-1 flex-col px-gutter py-5 focus-visible:-outline-offset-8 focus-visible:outline-ink md:py-gutter" } else { "group flex flex-1 flex-col px-gutter py-5 focus-visible:-outline-offset-8 focus-visible:outline-ink" }) { v =>
            v.span(class: "flex items-baseline justify-between gap-4") { v =>
                v.span(class: if first { "font-display text-name font-bold group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8" } else { "font-display text-title font-bold group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8" }) { v => v.text(d.name) }
                v.span(class: "font-display text-title font-bold") { v => v.text(hundred.dollars(d.price)) }
            }
            v.span(class: "flex flex-1 items-center justify-center py-2") { v => shoe(d, if first { "w-full max-w-3xl" } else { "w-full max-w-56" }, first, mut v) }
            if first {
                v.span(class: "flex items-baseline justify-between gap-4") { v =>
                    v.span(class: "font-display text-title font-bold") { v => v.text(state_of(d)) }
                    v.span(class: "text-lg font-semibold underline underline-offset-4") { v => v.text("Choose your size") }
                }
            } else {
                v.span(class: "font-semibold") { v => v.text(state_of(d)) }
            }
        }
    }
}

pub fn missing_page(look: Look) -> http.Response needs { Site } {
    let markup = web.page_bytes(head("Not found | Hundred", "")) { v =>
        shell(look, mut v) { v =>
            v.main(id: "content", tab: .Skip, class: "first-screen flex flex-col items-start gap-8 px-gutter pt-3 pb-gutter outline-none md:pt-4") { v =>
                v.h1(class: "font-display text-question-md font-bold text-balance") { v => v.text("This page doesn't exist.") }
                v.link("/", class: "inline-flex min-h-14 items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press") { v => v.text("See all drops") }
            }
        }
    }
    framed(web.http.html_bytes_response(404u16, move markup, .Static, look.gzip), .Static)
}
```

**New: `sneaker-drop/blood/server/main.blood`**

```rust
/// Hundred server: pages, orders, live stock and files.
namespace hundred.server

priv const R_HOME: u32 = 1u32
priv const R_THEME: u32 = 5u32
priv const R_ASSET: u32 = 9u32
priv const R_FONT: u32 = 10u32
priv const R_SHOE: u32 = 11u32
priv const R_HEALTH: u32 = 12u32
priv const YEAR: str = "Path=/; Max-Age=31536000; SameSite=Lax"

@derive(cli.Command)
pub struct Args {
    @cli.Command(long: "root", help: "Folder made by build.sh", default: "dist")
    pub root: str
    // The rest is how the framework's hot reload (dev.sh) starts the server.
    @cli.Command(long: "dev", help: "Hot reload")
    pub dev: bool
    @cli.Command(long: "port", help: "Port (instead of PORT)", default: "")
    pub port: str
    @cli.Command(long: "port-file", help: "File to write the port to", default: "")
    pub port_file: str
    @cli.Command(long: "db", help: "Database (instead of HUNDRED_DB)", default: "")
    pub db: str
    @cli.Command(long: "wasm", help: "Not used", default: "")
    pub wasm: str
    @cli.Command(long: "release-wasm", help: "Not used", default: "")
    pub release_wasm: str
}

/// The built files, and their addresses with a content hash so browsers can cache them for good.
pub shareable service Site {
    fn root() -> str
    fn asset(name: str) -> str
    fn dev() -> bool
    /// Turns restocking on. Empty when the server was started without one.
    fn key() -> str
}

/// While developing, the WebAssembly file is made by the framework's supervisor.
pub layer Site.At(path: str, hashes: Map<str, str>, dev_mode: bool, owner_key: str): Site {
    fn root() -> str { path.clone() }
    fn asset(name: str) -> str {
        if !dev_mode { return "/assets/${name}?v=${hashes.lookup(name) ?? "0"}" }
        if name.ends_with(".wasm") { "/__bw_dev/todo.wasm" } else { "/assets/${name}" }
    }
    fn dev() -> bool { dev_mode }
    fn key() -> str { owner_key.clone() }
}

priv fn cookie(req: http.Request, name: str) -> str {
    let pairs = (req.header("Cookie") ?? "").split(";")
    for i in 0..pairs.len() {
        let pair = pairs[i].trim()
        if pair.starts_with("${name}=") { return pair[(name.len() + 1u64)..pair.len()].clone() }
    }
    ""
}

priv fn is_theme(s: str) -> bool { s == "dark" || s == "light" }

priv fn look_of(req: http.Request) -> Look {
    let theme = cookie(req, "theme")
    .{ theme: if is_theme(theme) { theme } else { "" }, gzip: web.http.accepts_gzip(req) }
}

priv fn problem(status: u16, code: str) -> http.Response {
    web.http.json_response(status, "{\"error\":\"${code}\"}").with_header("Cache-Control", "no-store")
}

/// Logs a database failure and answers 500.
priv fn failed(e: sql.Error) -> http.Response needs { std.sys.Stdio } {
    std.sys.Stdio.eprintln("database error: ${std.text.show(e)}")
    problem(500u16, "server")
}

priv fn body_text(req: http.Request) -> str { std.text.from_utf8_lossy(req.body_bytes()) }

/// Saves the theme cookie and goes back. Works with no script on the page.
priv fn theme(req: http.Request) -> http.Response {
    if !web.http.check_csrf(req) { return problem(403u16, "forbidden") }
    let pairs = http.Form.parse(body_text(req))
    let value = http.Form.get_cloned(pairs, "theme") ?? ""
    if !is_theme(value) { return problem(400u16, "bad_request") }
    let from = req.header("Referer") ?? ""
    let host = "http://${req.header("Host") ?? ""}"
    let back = if from.starts_with("${host}/") { from[host.len()..from.len()].clone() } else { "/" }
    web.http.see_other(back).with_header("Set-Cookie", "theme=${value}; ${YEAR}")
}

pub layer Hundred: http.Exchange needs { sql.Db, Site, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
    fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
        b.add(.Get, "/", R_HOME)?
        b.add(.Post, "/theme", R_THEME)?
        b.add(.Get, "/assets/{name}", R_ASSET)?
        b.add(.Get, "/fonts/{name}", R_FONT)?
        b.add(.Get, "/shoes/{name}", R_SHOE)?
        if Site.dev() { b.add(.Get, "/__health", R_HEALTH)? }
    }

    fn handle(meta: http.RequestMeta, mut req: http.Request, _body: http.CompletedBody) -> http.Outcome {
        if http.unmatched_response(req) is .Some(r) {
            if r.status == 404u16 && req.method() is .Get { return .Reply(missing_page(look_of(req))) }
            return .Reply(move r)
        }
        let rid = meta.route_id
        .Reply(reply(rid, req))
    }

    fn on_close(_meta: http.RequestMeta, _reason: http.StreamCloseReason) {}
}

priv fn reply(rid: u32, req: http.Request) -> http.Response needs { sql.Db, Site, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
    if rid == R_HOME {
        let drops = list_drops() catch { e => return failed(e) }
        return home_page(look_of(req), drops)
    }
    if rid == R_THEME { return theme(req) }
    if rid == R_HEALTH { return http.Response.text(200u16, "ok") }
    if web.http.serve_runtime_prefix(req) is .Some(r) { return r }
    let name = req.param(0u64) ?? ""
    if !web.http.is_safe_asset_name(name) { return http.Response.status(404u16) }
    let folder = if rid == R_FONT { "fonts" } else if rid == R_SHOE { "shoes" } else { "assets" }
    web.http.serve_file_request(req, "${Site.root()}/${folder}/${name}", Site.dev())
}

pub fn main() -> u8 fails { std.sys.IoError, sql.Error, http.RouteConflict, std.Malformed } {
    provide { std.sys.Host } {
        std.sys.Process.ignore_sigpipe()
        let args = cli.parse_self<Args>() catch { u => return cli.report(move u) }
        let port = std.num.parse_u64(pick(args.port, "PORT", "4101")) ?? 4101u64
        let db = pick(args.db, "HUNDRED_DB", "hundred.db")
        // The supervisor passes the project folder as root.
        let root = if args.dev { "${args.root}/dist-dev" } else { args.root.clone() }
        let hashes = Map.new<str, str>()
        if !args.dev {
            for name in ["app.css"] {
                let path = "${root}/assets/${name}"
                let data = std.sys.Fs.read(path)?
                hashes.insert(name.clone(), std.enc.hex_str(std.crypto.sha256(data)[0u64..6u64]))
                let _ = web.http.precompress_file(path)
            }
            for name in ["switchback", "paperboy", "nightbus", "lowtide"] { let _ = web.http.precompress_file("${root}/shoes/${name}.svg") }
        }
        provide {
            Site.At(root.clone(), hashes, args.dev, std.sys.Env.var("HUNDRED_KEY") ?? ""),
            sql.sqlite.Open(db, readers: 2u64, busy_ms: 5000u64),
            http.SseHub.Memory(.{}),
            http.Ticker.None,
            http.WorkerLane.None,
            http.PipeLane.None,
            Hundred,
        } {
            init_db(root)?
            let (srv, handle) = http.BoundServer.bind(.{ addr: http.LOOPBACK, port: port.to_u16() })?
            defer handle.release()
            if !args.port_file.is_empty() {
                std.sys.write_text(args.port_file, "${srv.port()}") catch { e => std.sys.Stdio.eprintln("port file: ${std.text.show(e)}") }
            }
            std.sys.Stdio.eprintln("Hundred (Blood) on http://127.0.0.1:${srv.port()}")
            srv.run()?
        }
        0u8
    }
}

/// The flag if given, else the environment variable, else the default.
priv fn pick(flag: str, name: str, fallback: str) -> str needs { std.sys.Env } {
    if flag.is_empty() { std.sys.Env.var(name) ?? fallback.clone() } else { flag.clone() }
}
```

**New: `sneaker-drop/blood/styles.css`**

```css
/* Tailwind looks for class names only in the .blood files. */
@import "tailwindcss" source(none);
@import "../../shared/theme.css";
@import "../shared/store.css";
@source "./server/**/*.blood";
```

**New: `sneaker-drop/blood/env.sh`**

```sh
# Finds Blood, Tailwind and the WebAssembly linker. Used by build.sh and dev.sh.
export PATH="$HOME/.blood/bin:$PATH"
TAILWIND="${TAILWIND:-../../.tools/tailwindcss}"
if [ -z "${BLOOD_WASM_LD:-}" ] && ! command -v wasm-ld >/dev/null; then
  BLOOD_WASM_LD="$(rustc --print sysroot)/lib/rustlib/aarch64-apple-darwin/bin/gcc-ld/wasm-ld"
  export BLOOD_WASM_LD
fi
```

**New: `sneaker-drop/blood/build.sh`**

```sh
#!/bin/sh
# Production build. Everything the store needs ends up in dist/.
set -eu
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist/assets dist/fonts dist/shoes
cp ../../shared/fonts/*.woff2 dist/fonts/
cp ../shared/shoes/*.svg dist/shoes/
cp ../shared/schema.sql ../shared/seed.sql dist/
"$TAILWIND" -i styles.css -o dist/assets/app.css --minify
blood --frozen build hundred.server.main -o dist/hundred
```

**Run** in `sneaker-drop/blood`:

```sh
./build.sh
./dist/hundred
```

**Now:** The home page shows four shoes from the database, in both themes, with no JavaScript at all. Open http://127.0.0.1:4101/

<a id="step-4"></a>

## Step 4. Blood: the wall, in the browser

**Change: `sneaker-drop/blood/workspace.blood`**

```diff
 Workspace {
     toolchain: "0.0.28"
-    members: ["contract", "server"]
+    members: ["contract", "ui", "wasm/wall", "server"]
     grants: [
         Grant { source: .Blood, via: ["http", "schedule"], caps: [.Clock] }
```

**Change: `sneaker-drop/blood/server/package.blood`**

```diff
         Dep { name: "sql.sqlite", source: .Blood, caps: [.Clock, .Fs, .Random, .Stdio] }
         Dep { name: "hundred" }
+        Dep { name: "hundred.ui" }
     ]
 }
```

**Change: `sneaker-drop/blood/server/db.blood`**

```diff
 }
 
+@derive(sql.Row)
+pub struct SizeRow {
+    pub size: i64
+    pub made: i64
+    pub unsold: i64
+}
+
+/// A drop as one browser sees it.
+pub struct Seen {
+    pub drop: DropRow
+    pub sizes: Vec<hundred.ui.wall.Size>
+    /// This browser's pair and its size, or 0.
+    pub pair: i64
+    pub size: i64
+}
+
 priv const DROPS: str = "SELECT d.id AS id, d.slug AS slug, d.name AS name, d.alt AS alt, d.price AS price, d.opens AS opens, d.story AS story, d.upper AS upper, d.sole AS sole, d.fit AS fit, d.version AS version, sum(s.unsold) AS unsold FROM drops d JOIN stock s ON s.drop_id = d.id"
 
+/// Builds a query for use inside a transaction from text with `?` placeholders.
+priv fn query(text: str, params: [sql.Val]) -> sql.Query {
+    let b = sql.begin(params.len(), text.len())
+    let parts = text.split("?")
+    for i in 0..parts.len() {
+        b.lit(parts[i].clone())
+        if i < params.len() { b.push_val(params[i].clone()) }
+    }
+    b.finish()
+}
+
 /// Creates and fills a new database. An existing one is left alone.
 pub fn init_db(root: str) needs { sql.Db, std.sys.Fs } fails { sql.Error, std.sys.IoError, std.Malformed } {
@@
     sql.query_as<DropRow>("${DROPS} GROUP BY d.id ORDER BY d.id", [])?
 }
+
+/// Everything a drop's pages need, read in one transaction so the numbers agree.
+pub fn load_drop(slug: str, shopper: str) -> Option<Seen> needs { sql.Db } fails { sql.Error } {
+    sql.tx { mut tx =>
+        let found = tx.query_opt<DropRow>(query("${DROPS} WHERE d.slug = ? GROUP BY d.id", [sql.text(slug)]))?
+        let .Some(drop) = found else { return .None }
+        let rows = tx.query_as<SizeRow>(query("SELECT size, made, unsold FROM stock WHERE drop_id = ? ORDER BY size", [sql.int(drop.id)]))?
+        let sizes: Vec<hundred.ui.wall.Size> = []
+        for r in move rows { sizes.push(.{ size: r.size, made: r.made, unsold: r.unsold }) }
+        let pair = tx.scalar_opt<i64>(query("SELECT pair FROM orders WHERE drop_id = ? AND shopper = ?", [sql.int(drop.id), sql.text(shopper)]))? ?? 0i64
+        let size = tx.scalar_opt<i64>(query("SELECT size FROM orders WHERE drop_id = ? AND shopper = ?", [sql.int(drop.id), sql.text(shopper)]))? ?? 0i64
+        .Some(Seen { drop, sizes, pair, size })
+    }?
+}
```

**Change: `sneaker-drop/blood/server/pages.blood`**

```diff
 }
 
+priv const LINE: str = "inline-flex min-h-tap items-center font-semibold underline underline-offset-4"
 priv const LINK: str = "inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline"
 
@@
 }
 
+/// `late` is the size that sold out before this browser's order arrived, or 0.
+pub fn drop_page(look: Look, move s: Seen, late: i64, here: i64) -> http.Response needs { Site } {
+    let wasm = Site.asset("wall.wasm")
+    let d = s.drop
+    let props = hundred.ui.wall.Props {
+        slug: d.slug.clone(),
+        price: d.price,
+        open: d.opens.is_empty(),
+        version: d.version,
+        sizes: s.sizes.clone(),
+        here,
+        pair: s.pair,
+        late,
+    }
+    framed(web.http.page(head("${d.name} | Hundred", wasm), .Island, look.gzip) { v =>
+        shell(look, mut v) { v =>
+            v.main(id: "content", tab: .Skip, class: "first-screen grid grid-cols-1 grid-rows-[auto_1fr] outline-none sm:grid-cols-2 sm:grid-rows-1") { v =>
+                let side = "flex flex-col px-gutter pt-4 pb-3 text-ink sm:py-gutter ${backdrop(d.slug)}"
+                v.div(class: side) { v =>
+                    v.div(class: "flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-3") { v =>
+                        v.h1(class: "font-display text-name font-bold") { v => v.text(d.name) }
+                        v.p(class: "font-display text-title font-bold tabular-nums") { v => v.text(hundred.dollars(d.price)) }
+                    }
+                    v.div(class: "flex flex-1 items-center justify-center") { v => shoe(d, "w-full max-w-shoe sm:max-w-none", true, mut v) }
+                }
+                v.mount(hundred.ui.wall.app().with(props.clone()), src: wasm, class: "flex min-w-0 flex-col")
+            }
+            details(d, mut v)
+        }
+    }, .Island)
+}
+
+priv fn fact(name: str, value: str, mut v: web.View<()>) {
+    v.dt(class: "text-muted") { v => v.text(name) }
+    v.dd(class: "font-medium") { v => v.text(value) }
+}
+
+/// The shoe's story and the size guide, below the fold. Never part of the browser's code.
+priv fn details(d: DropRow, mut v: web.View<()>) {
+    // Foot length in cm for sizes 38 to 47
+    let foot = ["23.8", "24.5", "25.2", "25.8", "26.5", "27.2", "27.8", "28.5", "29.2", "29.8"]
+    let title = "About ${d.name}"
+    v.el("aside", class: "grid gap-x-gutter gap-y-10 border-t border-rule px-gutter py-gutter md:grid-cols-2", label: title) { v =>
+        v.section(class: "flex flex-col gap-5") { v =>
+            v.h2(class: "font-display text-question-sm font-bold text-balance") { v => v.text(title) }
+            v.p(class: "max-w-prose text-lg") { v => v.text(d.story) }
+            v.dl(class: "grid max-w-prose grid-cols-[auto_1fr] gap-x-6 gap-y-2") { v =>
+                fact("Upper", d.upper, mut v)
+                fact("Sole", d.sole, mut v)
+                fact("Made", "100 pairs, and never again", mut v)
+            }
+            v.p { v => v.link(hundred.record_path(d.slug), class: LINE) { v => v.text("See every pair, in the order they sold") } }
+        }
+        v.section(class: "flex flex-col gap-5") { v =>
+            v.h2(class: "font-display text-question-sm font-bold text-balance") { v => v.text("Find your size") }
+            v.p(class: "max-w-prose text-lg") { v => v.text("${d.fit}. Measure your foot from heel to toe, and pick the size above that length.") }
+            v.dl(class: "grid grid-cols-5 gap-x-2 gap-y-4 tabular-nums") { v =>
+                for i in 0..foot.len() {
+                    v.div(class: "border-t border-rule pt-2") { v =>
+                        v.dt(class: "font-display text-title font-bold") { v => v.text("${38u64 + i}") }
+                        v.dd(class: "text-sm text-muted") { v => v.text("${foot[i]} cm") }
+                    }
+                }
+            }
+        }
+    }
+}
+
 pub fn missing_page(look: Look) -> http.Response needs { Site } {
     let markup = web.page_bytes(head("Not found | Hundred", "")) { v =>
```

**Change: `sneaker-drop/blood/server/main.blood`**

```diff
 
 priv const R_HOME: u32 = 1u32
+priv const R_DROP: u32 = 3u32
 priv const R_THEME: u32 = 5u32
 priv const R_ASSET: u32 = 9u32
@@
 }
 
+/// The shopper id from the cookie, or "" if there is none we could have made.
+priv fn shopper_of(req: http.Request) -> str {
+    let id = cookie(req, "shopper")
+    if id.len() != 32u64 { return "" }
+    for i in 0..id.len() {
+        let b = id.byte(i)
+        if !((b >= '0' && b <= '9') || (b >= 'a' && b <= 'f')) { return "" }
+    }
+    id
+}
+
 priv fn is_theme(s: str) -> bool { s == "dark" || s == "light" }
 
@@
 }
 
+priv fn slug_of(req: http.Request) -> str { req.param(0u64) ?? "" }
+
+priv fn number(text: str) -> i64 {
+    if text.is_empty() || text.len() > 9u64 { return 0i64 }
+    for i in 0..text.len() {
+        if text.byte(i) < '0' || text.byte(i) > '9' { return 0i64 }
+    }
+    std.num.parse_i64(text) ?? 0i64
+}
+
 priv fn problem(status: u16, code: str) -> http.Response {
     web.http.json_response(status, "{\"error\":\"${code}\"}").with_header("Cache-Control", "no-store")
@@
     fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
         b.add(.Get, "/", R_HOME)?
+        b.add(.Get, "/drops/{slug}", R_DROP)?
         b.add(.Post, "/theme", R_THEME)?
         b.add(.Get, "/assets/{name}", R_ASSET)?
@@
         return home_page(look_of(req), drops)
     }
+    if rid == R_DROP {
+        let found = load_drop(slug_of(req), shopper_of(req)) catch { e => return failed(e) }
+        let .Some(seen) = found else { return missing_page(look_of(req)) }
+        let late = number(web.query(std.text.from_utf8_lossy(req.query()), "late") ?? "")
+        let real = false
+        for i in 0..seen.sizes.len() { if seen.sizes[i].size == late { real = true } }
+        let watching = 1i64
+        return drop_page(look_of(req), move seen, if real { late } else { 0i64 }, watching)
+    }
     if rid == R_THEME { return theme(req) }
     if rid == R_HEALTH { return http.Response.text(200u16, "ok") }
@@
         let hashes = Map.new<str, str>()
         if !args.dev {
-            for name in ["app.css"] {
+            for name in ["app.css", "wall.wasm"] {
                 let path = "${root}/assets/${name}"
                 let data = std.sys.Fs.read(path)?
```

**Change: `sneaker-drop/blood/styles.css`**

```diff
 @import "../../shared/theme.css";
 @import "../shared/store.css";
+@source "./ui/**/*.blood";
 @source "./server/**/*.blood";
```

**Change: `sneaker-drop/blood/build.sh`**

```diff
 cp ../shared/schema.sql ../shared/seed.sql dist/
 "$TAILWIND" -i styles.css -o dist/assets/app.css --minify
-blood --frozen build hundred.server.main -o dist/hundred
+blood --frozen build hundred.wasm.wall.bw_call -o dist/assets/wall.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full & A=$!
+blood --frozen build hundred.server.main -o dist/hundred & B=$!
+wait $A; wait $B
```

**New: `sneaker-drop/blood/ui/package.blood`**

```rust
/// The live stock wall. It runs on the server first, then in the browser as WebAssembly.
Package {
    name: "hundred.ui"
    src: "."
    caps: []
    deps: [
        Dep { name: "web", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web" } }
        Dep { name: "hundred" }
    ]
}
```

**New: `sneaker-drop/blood/ui/wall.blood`**

```rust
/// The stock wall: pairs left, 100 boxes that are also the size picker, and the Buy button.
/// Buying is a plain form, so it works before this code runs. The code keeps the stock live.
namespace hundred.ui.wall

@derive(Eq, Show, Default, web.Wire)
pub struct Props {
    pub slug: str = ""
    pub price: i64 = 0i64
    pub open: bool = false
    pub version: i64 = 0i64
    pub sizes: Vec<Size> = []
    pub here: i64 = 0i64
    /// This browser's pair number. 0 means none.
    pub pair: i64 = 0i64
    /// The size that sold out before this browser's order arrived, or 0.
    pub late: i64 = 0i64
}

@derive(Copy, Eq, Show, web.Wire)
pub struct Size {
    pub size: i64
    pub made: i64
    pub unsold: i64
}

@derive(Eq, Show, web.Wire)
pub struct State {
    pub drop: Props
    /// The picked size, or 0.
    pub picked: i64
}

pub enum Msg {
    Pick(str)
}

pub fn init(move p: Props) -> State {
    State { drop: p, picked: 0i64 }
}

priv fn total(p: Props) -> i64 {
    let n: i64 = 0i64
    for i in 0..p.sizes.len() { n += p.sizes[i].unsold }
    n
}

priv fn unsold_in(p: Props, size: i64) -> i64 {
    for i in 0..p.sizes.len() {
        if p.sizes[i].size == size { return p.sizes[i].unsold }
    }
    0i64
}

pub fn on(mut s: State, move msg: Msg, mut _c: web.Cmds<Msg>) {
    match move msg {
        .Pick(value) => {
            s.picked = std.num.parse_i64(value) ?? 0i64
            s.drop.late = 0i64
        },
    }
}

priv fn people(s: State) -> str {
    if s.drop.here == 1i64 { "1 person here" } else { "${hundred.thousands(s.drop.here)} people here" }
}

priv fn draw_size(s: State, z: Size, mut v: web.View<Msg>) {
    let empty = z.unsold == 0i64
    let stock = if empty { "sold out" } else { "${hundred.pairs(z.unsold)} left" }
    let label = "Size ${z.size}, ${stock}"
    v.el("label", class: "size flex cursor-pointer flex-col justify-end gap-1 rounded-control") { v =>
        v.el("input", class: "sr-only", label: label, disabled: empty || !s.drop.open || s.drop.pair > 0i64) { v =>
            v.attr("type", "radio")
            v.attr("name", "size")
            v.attr("value", "${z.size}")
            v.attr("required", "")
        }
        v.span(class: "stack", decorative: true) { v =>
            for i in 0i64..z.made {
                v.span(class: "box") { v => if i >= z.unsold { v.attr("data-sold", "") } }
            }
        }
        v.span(class: if empty { "flex min-h-9 items-center justify-center font-display text-lg font-bold tabular-nums text-muted line-through" } else { "flex min-h-9 items-center justify-center font-display text-lg font-bold tabular-nums" }, decorative: true) { v => v.text("${z.size}") }
    }
}

priv const DONE: str = "flex min-h-14 items-center justify-between gap-3 rounded-control border-2 border-text px-4 font-medium"
priv const GO: str = "inline-flex min-h-tap items-center font-bold underline underline-offset-4"

priv fn draw_action(s: State, all: i64, gone: bool, mut v: web.View<Msg>) {
    if s.drop.pair > 0i64 {
        v.p(class: DONE) { v =>
            v.span { v => v.text("Pair ${s.drop.pair} is yours.") }
            v.link(hundred.pair_path(s.drop.slug, s.drop.pair), class: GO) { v => v.text("See your order") }
        }
        return
    }
    if !s.drop.open {
        v.p(class: DONE) { v => v.text("This drop hasn't opened yet.") }
        return
    }
    if all == 0i64 {
        v.p(class: DONE) { v =>
            v.span { v => v.text("All 100 are gone.") }
            v.link(hundred.record_path(s.drop.slug), class: GO) { v => v.text("See every pair") }
        }
        return
    }
    v.el("button", class: "inline-flex min-h-14 w-full items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press disabled:bg-slab disabled:text-on-slab", disabled: gone) { v =>
        v.attr("type", "submit")
        v.text(if gone { "Size ${s.picked} just sold out" } else if s.picked > 0i64 { "Buy size ${s.picked} for ${hundred.dollars(s.drop.price)}" } else { "Buy for ${hundred.dollars(s.drop.price)}" })
    }
}

pub fn draw(s: State, mut v: web.View<Msg>) {
    let all = total(s.drop)
    let mine = unsold_in(s.drop, s.picked)
    let can_buy = s.drop.open && s.drop.pair == 0i64 && all > 0i64
    let gone = can_buy && s.picked > 0i64 && mine == 0i64
    let late = can_buy && s.drop.late > 0i64
    v.el("form", class: "flex flex-1 flex-col justify-between gap-3 px-gutter pt-4 sm:gap-5 sm:pt-gutter sm:pb-gutter") { v =>
        v.attr("method", "post")
        v.attr("action", hundred.buy_path(s.drop.slug))
        v.div(class: "flex items-end justify-between gap-4") { v =>
            v.p(class: "flex items-end gap-3 font-display font-bold") { v =>
                v.span(class: "text-count tabular-nums") { v => v.text("${all}") }
                v.span(class: "text-title") { v =>
                    v.text(if all == 1i64 { "pair" } else { "pairs" })
                    v.br()
                    v.text("left")
                }
            }
            v.p(class: "text-right text-sm text-muted tabular-nums") { v => v.text(people(s)) }
        }
        v.el("fieldset", class: "min-w-0") { v =>
            v.on_change { move value => .Pick(move value) }
            v.el("legend", class: "mb-2 flex w-full flex-wrap justify-between gap-x-4 sm:mb-3") { v =>
                v.span(class: "font-semibold") { v => v.text("EU size") }
                if gone || late {
                    v.span(key: "alert", class: "font-semibold", role: "alert") { v =>
                        v.text(if late { "Too late for ${s.drop.late}. Pick another." } else { "Pick another size." })
                    }
                } else if can_buy {
                    v.span(key: "hint", class: "text-muted") { v =>
                        v.text(if s.picked > 0i64 { "Size ${s.picked}: ${hundred.pairs(mine)} left." } else { "Pick one. Each box is one pair." })
                    }
                }
            }
            v.div(class: "grid grid-cols-10 gap-1 sm:gap-1.5") { v =>
                for i in 0..s.drop.sizes.len() { draw_size(s, s.drop.sizes[i], mut v) }
            }
        }
        v.div(class: "sticky bottom-0 -mx-gutter flex flex-col gap-2 bg-page px-gutter pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:p-0") { v =>
            draw_action(s, all, gone, mut v)
            v.p(class: "text-sm text-muted") { v => v.text("One pair each. Demo: nothing is charged.") }
        }
    }
}

pub fn app() -> web.App<State, Msg, Props> {
    web.App.from("wall", init, draw, on)
}
```

**New: `sneaker-drop/blood/wasm/wall/package.blood`**

```rust
/// Browser build of the live stock wall.
Package {
    name: "hundred.wasm.wall"
    src: "."
    caps: []
    ffi: Ffi { symbols: ["bw_call"] }
    deps: [
        Dep { name: "web", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web" } }
        Dep { name: "hundred.ui" }
    ]
}
```

**New: `sneaker-drop/blood/wasm/wall/entry.blood`**

```rust
namespace hundred.wasm.wall

@export("bw_call")
pub fn bw_call(op: u32, h: u64, arg: u32, input: [u8], mut out: [u8]) -> u64 {
    web.host.dispatch_prod(hundred.ui.wall.app(), op, h, arg, input, mut out)
}
```

**Run** in `sneaker-drop/blood`:

```sh
blood pkg lock
./build.sh
./dist/hundred
```

**Now:** The product page shows 100 boxes. Picking a size turns its column lime. Buy has no address yet. Open http://127.0.0.1:4101/drops/switchback

<a id="step-5"></a>

## Step 5. Blood: selling a pair

**Change: `sneaker-drop/blood/server/db.blood`**

```diff
 }
 
+pub enum Bought {
+    Sold(i64)
+    Already(i64)
+    TooLate
+    NotOpen
+    BadSize
+    NoDrop
+}
+
 priv const DROPS: str = "SELECT d.id AS id, d.slug AS slug, d.name AS name, d.alt AS alt, d.price AS price, d.opens AS opens, d.story AS story, d.upper AS upper, d.sole AS sole, d.fit AS fit, d.version AS version, sum(s.unsold) AS unsold FROM drops d JOIN stock s ON s.drop_id = d.id"
 
@@
 }
 
+/// 0 when there is no such drop.
+pub fn drop_id(slug: str) -> i64 needs { sql.Db } fails { sql.Error } {
+    sql.scalar<i64>("SELECT coalesce(max(id), 0) AS id FROM drops WHERE slug = ?", [sql.text(slug)])?
+}
+
 /// Everything a drop's pages need, read in one transaction so the numbers agree.
 pub fn load_drop(slug: str, shopper: str) -> Option<Seen> needs { sql.Db } fails { sql.Error } {
@@
     }?
 }
+
+/// Takes a pair and saves the order in one write transaction, so pair 101 can't be sold.
+pub fn buy(id: i64, size: i64, shopper: str, now: i64) -> Bought needs { sql.Db } fails { sql.Error } {
+    sql.tx_write { mut tx =>
+        let opens = tx.scalar_opt<str>(query("SELECT opens FROM drops WHERE id = ?", [sql.int(id)]))?
+        let .Some(when) = opens else { return .NoDrop }
+        let ours = tx.scalar<i64>(query("SELECT count(*) AS n FROM stock WHERE drop_id = ? AND size = ?", [sql.int(id), sql.int(size)]))?
+        if ours == 0i64 { return .BadSize }
+        if !when.is_empty() { return .NotOpen }
+        let had = tx.scalar_opt<i64>(query("SELECT pair FROM orders WHERE drop_id = ? AND shopper = ?", [sql.int(id), sql.text(shopper)]))?
+        if had is .Some(pair) { return .Already(pair) }
+        let taken = tx.scalar_opt<i64>(query("UPDATE stock SET unsold = unsold - 1 WHERE drop_id = ? AND size = ? AND unsold > 0 RETURNING unsold", [sql.int(id), sql.int(size)]))?
+        if taken is .None { return .TooLate }
+        let pair = tx.scalar<i64>(query("SELECT sum(made) - sum(unsold) AS pair FROM stock WHERE drop_id = ?", [sql.int(id)]))?
+        let _ = tx.exec(query("INSERT INTO orders (drop_id, pair, size, shopper, placed_at) VALUES (?, ?, ?, ?, ?)", [sql.int(id), sql.int(pair), sql.int(size), sql.text(shopper), sql.int(now)]))?
+        let _ = tx.exec(query("UPDATE drops SET version = version + 1 WHERE id = ?", [sql.int(id)]))?
+        .Sold(pair)
+    }?
+}
```

**Change: `sneaker-drop/blood/server/pages.blood`**

```diff
 }
 
+priv fn label_cell(name: str, value: str, mut v: web.View<()>) {
+    v.div(class: "flex flex-col gap-1") { v =>
+        v.dt(class: "font-medium") { v => v.text(name) }
+        v.dd(class: "font-display text-question-sm font-bold tabular-nums") { v => v.text(value) }
+    }
+}
+
+pub fn pair_page(look: Look, move s: Seen) -> http.Response needs { Site } {
+    let d = s.drop
+    framed(web.http.page(head("Pair ${s.pair} | Hundred", ""), .Static, look.gzip) { v =>
+        shell(look, mut v) { v =>
+            v.main(id: "content", tab: .Skip, class: "first-screen grid grid-cols-1 outline-none sm:grid-cols-2") { v =>
+                let side = "flex items-center justify-center px-gutter py-6 ${backdrop(d.slug)}"
+                v.div(class: side) { v => shoe(d, "w-full max-w-shoe sm:max-w-none", true, mut v) }
+                v.div(class: "flex flex-col justify-center gap-8 px-gutter py-8") { v =>
+                    v.h1(class: "font-display text-question-md font-bold text-balance") { v => v.text("Pair ${s.pair} of 100 is yours") }
+                    v.dl(class: "grid grid-cols-2 gap-x-4 gap-y-6 bg-lime p-6 text-ink sm:p-8") { v =>
+                        v.div(class: "col-span-2") { v => label_cell("Shoe", d.name, mut v) }
+                        label_cell("EU size", "${s.size}", mut v)
+                        label_cell("Price", hundred.dollars(d.price), mut v)
+                    }
+                    v.div { v =>
+                        v.p(class: "max-w-prose text-muted") { v => v.text("This is a demo store: no payment was taken and nothing ships.") }
+                        v.p(class: "flex flex-wrap gap-x-8") { v =>
+                            v.link(hundred.drop_path(d.slug), class: LINE) { v => v.text("Watch the rest sell") }
+                            v.link(hundred.record_path(d.slug), class: LINE) { v => v.text("See every pair") }
+                        }
+                    }
+                }
+            }
+        }
+    }, .Static)
+}
+
 pub fn missing_page(look: Look) -> http.Response needs { Site } {
     let markup = web.page_bytes(head("Not found | Hundred", "")) { v =>
```

**Change: `sneaker-drop/blood/server/main.blood`**

```diff
 priv const R_HOME: u32 = 1u32
 priv const R_DROP: u32 = 3u32
+priv const R_PAIR: u32 = 4u32
 priv const R_THEME: u32 = 5u32
+priv const R_BUY: u32 = 6u32
 priv const R_ASSET: u32 = 9u32
 priv const R_FONT: u32 = 10u32
@@
 }
 
+priv fn now() -> i64 needs { std.sys.Clock } { std.sys.Clock.wall().ns / 1_000_000_000i64 }
+
 priv fn problem(status: u16, code: str) -> http.Response {
     web.http.json_response(status, "{\"error\":\"${code}\"}").with_header("Cache-Control", "no-store")
@@
 priv fn body_text(req: http.Request) -> str { std.text.from_utf8_lossy(req.body_bytes()) }
 
+/// A normal form post, answered with where to go next. Works with no script on the page.
+priv fn order(req: http.Request) -> http.Response needs { sql.Db, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
+    if !web.http.check_csrf(req) { return problem(403u16, "forbidden") }
+    let slug = slug_of(req)
+    let id = drop_id(slug) catch { e => return failed(e) }
+    let size = number(http.Form.get_cloned(http.Form.parse(body_text(req)), "size") ?? "")
+    let shopper = shopper_of(req)
+    let is_new = shopper.is_empty()
+    if is_new {
+        let bytes = std.sys.Random.bytes(16u64) catch { _ => return problem(500u16, "random") }
+        shopper = std.enc.hex_str(bytes)
+    }
+    let result = buy(id, size, shopper, now()) catch { e => return failed(e) }
+    let next = match result {
+        .Sold(pair) => {
+            hundred.pair_path(slug, pair)
+        },
+        .Already(pair) => hundred.pair_path(slug, pair),
+        .TooLate => "${hundred.drop_path(slug)}?late=${size}",
+        .NotOpen => hundred.drop_path(slug),
+        .BadSize => return problem(400u16, "bad_size"),
+        .NoDrop => return problem(404u16, "not_found"),
+    }
+    let r = web.http.see_other(next)
+    if is_new { r.with_header("Set-Cookie", "shopper=${shopper}; HttpOnly; ${YEAR}") } else { r }
+}
+
 /// Saves the theme cookie and goes back. Works with no script on the page.
 priv fn theme(req: http.Request) -> http.Response {
@@
         b.add(.Get, "/", R_HOME)?
         b.add(.Get, "/drops/{slug}", R_DROP)?
+        b.add(.Get, "/drops/{slug}/pairs/{pair}", R_PAIR)?
         b.add(.Post, "/theme", R_THEME)?
+        b.add(.Post, "/api/drops/{slug}/buy", R_BUY)?
         b.add(.Get, "/assets/{name}", R_ASSET)?
         b.add(.Get, "/fonts/{name}", R_FONT)?
@@
         return home_page(look_of(req), drops)
     }
-    if rid == R_DROP {
+    if rid == R_DROP || rid == R_PAIR {
         let found = load_drop(slug_of(req), shopper_of(req)) catch { e => return failed(e) }
         let .Some(seen) = found else { return missing_page(look_of(req)) }
+        if rid == R_PAIR {
+            if seen.pair == 0i64 || number(req.param(1u64) ?? "") != seen.pair { return missing_page(look_of(req)) }
+            return pair_page(look_of(req), move seen)
+        }
         let late = number(web.query(std.text.from_utf8_lossy(req.query()), "late") ?? "")
         let real = false
@@
         return drop_page(look_of(req), move seen, if real { late } else { 0i64 }, watching)
     }
+    if rid == R_BUY { return order(req) }
     if rid == R_THEME { return theme(req) }
     if rid == R_HEALTH { return http.Response.text(200u16, "ok") }
```

**Run** in `sneaker-drop/blood`:

```sh
./build.sh
./dist/hundred
```

**Now:** Buying works, also with JavaScript switched off. Other windows see it after a reload. Open http://127.0.0.1:4101/drops/switchback

<a id="step-6"></a>

## Step 6. Blood: live in every window

**Change: `sneaker-drop/blood/server/db.blood`**

```diff
 }
 
+pub fn load_stock(id: i64, here: i64) -> hundred.Stock needs { sql.Db } fails { sql.Error } {
+    sql.tx { mut tx =>
+        let version = tx.scalar<i64>(query("SELECT version FROM drops WHERE id = ?", [sql.int(id)]))?
+        let rows = tx.query_as<SizeRow>(query("SELECT size, made, unsold FROM stock WHERE drop_id = ? ORDER BY size", [sql.int(id)]))?
+        let unsold: Vec<i64> = []
+        for r in move rows { unsold.push(r.unsold) }
+        hundred.Stock { version, unsold, here }
+    }?
+}
+
 /// Takes a pair and saves the order in one write transaction, so pair 101 can't be sold.
 pub fn buy(id: i64, size: i64, shopper: str, now: i64) -> Bought needs { sql.Db } fails { sql.Error } {
@@
     }?
 }
+
+pub fn restock(id: i64) needs { sql.Db } fails { sql.Error } {
+    sql.tx_write { mut tx =>
+        let _ = tx.exec(query("DELETE FROM orders WHERE drop_id = ?", [sql.int(id)]))?
+        let _ = tx.exec(query("UPDATE stock SET unsold = made WHERE drop_id = ?", [sql.int(id)]))?
+        let _ = tx.exec(query("UPDATE drops SET version = version + 1 WHERE id = ?", [sql.int(id)]))?
+    }?
+}
```

**Change: `sneaker-drop/blood/server/main.blood`**

```diff
 priv const R_THEME: u32 = 5u32
 priv const R_BUY: u32 = 6u32
+priv const R_RESTOCK: u32 = 7u32
+priv const R_LIVE: u32 = 8u32
 priv const R_ASSET: u32 = 9u32
 priv const R_FONT: u32 = 10u32
@@
 
 /// A normal form post, answered with where to go next. Works with no script on the page.
-priv fn order(req: http.Request) -> http.Response needs { sql.Db, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
+priv fn order(req: http.Request) -> http.Response needs { sql.Db, Pulse, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
     if !web.http.check_csrf(req) { return problem(403u16, "forbidden") }
     let slug = slug_of(req)
@@
     let next = match result {
         .Sold(pair) => {
+            Pulse.changed(id)
             hundred.pair_path(slug, pair)
         },
@@
 }
 
+priv fn refill(req: http.Request) -> http.Response needs { sql.Db, Site, Pulse, std.sys.Stdio } {
+    let key = Site.key()
+    let id = drop_id(slug_of(req)) catch { e => return failed(e) }
+    if key.is_empty() || id == 0i64 { return problem(404u16, "not_found") }
+    if (req.bearer() ?? "") != key { return problem(401u16, "unauthorized") }
+    restock(id) catch { e => return failed(e) }
+    Pulse.changed(id)
+    http.Response.no_content()
+}
+
 /// Saves the theme cookie and goes back. Works with no script on the page.
 priv fn theme(req: http.Request) -> http.Response {
@@
 }
 
-pub layer Hundred: http.Exchange needs { sql.Db, Site, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
+pub layer Hundred: http.Exchange needs { sql.Db, http.SseHub, Site, Pulse, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
     fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
         b.add(.Get, "/", R_HOME)?
@@
         b.add(.Post, "/theme", R_THEME)?
         b.add(.Post, "/api/drops/{slug}/buy", R_BUY)?
+        b.add(.Post, "/api/drops/{slug}/restock", R_RESTOCK)?
+        b.add_stream(.Get, "/api/drops/{slug}/live", R_LIVE)?
         b.add(.Get, "/assets/{name}", R_ASSET)?
         b.add(.Get, "/fonts/{name}", R_FONT)?
@@
         }
         let rid = meta.route_id
+        if rid == R_LIVE { return live(meta, req) }
         .Reply(reply(rid, req))
     }
 
-    fn on_close(_meta: http.RequestMeta, _reason: http.StreamCloseReason) {}
+    fn on_close(meta: http.RequestMeta, _reason: http.StreamCloseReason) {
+        http.SseHub.unsubscribe_all(meta.conn_id)
+    }
 }
 
-priv fn reply(rid: u32, req: http.Request) -> http.Response needs { sql.Db, Site, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
+priv fn reply(rid: u32, req: http.Request) -> http.Response needs { sql.Db, http.SseHub, Site, Pulse, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {
     if rid == R_HOME {
         let drops = list_drops() catch { e => return failed(e) }
@@
         let real = false
         for i in 0..seen.sizes.len() { if seen.sizes[i].size == late { real = true } }
-        let watching = 1i64
+        let watching = here(seen.drop.id) + 1i64
         return drop_page(look_of(req), move seen, if real { late } else { 0i64 }, watching)
     }
     if rid == R_BUY { return order(req) }
+    if rid == R_RESTOCK { return refill(req) }
     if rid == R_THEME { return theme(req) }
     if rid == R_HEALTH { return http.Response.text(200u16, "ok") }
@@
 }
 
+/// Opens a live stream. The current stock is sent first, so a returning window catches up.
+priv fn live(meta: http.RequestMeta, req: http.Request) -> http.Outcome needs { sql.Db, http.SseHub, Pulse, std.sys.Stdio } {
+    let id = drop_id(slug_of(req)) catch { e => return .Reply(failed(e)) }
+    if id == 0i64 { return .Reply(problem(404u16, "not_found")) }
+    let out = web.http.sse_subscribe(meta.conn_id, topic(id), 15_000u64)
+    if out is .Sse { .. } {
+        Pulse.watch(id)
+        let stock = load_stock(id, here(id)) catch { e => return .Reply(failed(e)) }
+        let _ = http.SseHub.push_to(meta.conn_id, frame(stock))
+    }
+    out
+}
+
 pub fn main() -> u8 fails { std.sys.IoError, sql.Error, http.RouteConflict, std.Malformed } {
     provide { std.sys.Host } {
@@
             sql.sqlite.Open(db, readers: 2u64, busy_ms: 5000u64),
             http.SseHub.Memory(.{}),
-            http.Ticker.None,
+            Pulse.Memory,
+            Beat,
             http.WorkerLane.None,
             http.PipeLane.None,
@@
         } {
             init_db(root)?
-            let (srv, handle) = http.BoundServer.bind(.{ addr: http.LOOPBACK, port: port.to_u16() })?
+            let (srv, handle) = http.BoundServer.bind(.{ addr: http.LOOPBACK, port: port.to_u16(), tick_ms: .Some(TICK_MS) })?
             defer handle.release()
             if !args.port_file.is_empty() {
```

**Change: `sneaker-drop/blood/ui/wall.blood`**

```diff
     /// The picked size, or 0.
     pub picked: i64
+    pub offline: bool
+    pub said: str
+    /// Stock changed since the last announcement.
+    pub unsaid: bool
 }
 
 pub enum Msg {
     Pick(str)
+    Live(web.StreamEvent)
+    Say
 }
 
 pub fn init(move p: Props) -> State {
-    State { drop: p, picked: 0i64 }
+    State { drop: p, picked: 0i64, offline: false, said: "", unsaid: false }
 }
 
@@
 }
 
+/// Takes the stock from the server unless we already show newer stock.
+priv fn apply(mut s: State, stock: hundred.Stock) {
+    s.drop.here = stock.here
+    if stock.version < s.drop.version || stock.unsold.len() != s.drop.sizes.len() { return }
+    if stock.version > s.drop.version { s.unsaid = true }
+    s.drop.version = stock.version
+    for i in 0..stock.unsold.len() { s.drop.sizes[i].unsold = stock.unsold[i] }
+}
+
 pub fn on(mut s: State, move msg: Msg, mut _c: web.Cmds<Msg>) {
     match move msg {
@@
             s.drop.late = 0i64
         },
+        .Live(ev) => match ev {
+            .Open => s.offline = false,
+            .Event { data, .. } => {
+                s.offline = false
+                if (try { std.json.decode<hundred.Stock>(data)? }) is .Ok(stock) { apply(mut s, stock) }
+            },
+            .Retrying(_) => s.offline = true,
+            .Stopped(_) => s.offline = true,
+        },
+        .Say => {
+            s.unsaid = false
+            s.said = "${hundred.pairs(total(s.drop))} left."
+        },
     }
 }
 
+pub fn listen(s: State, mut sub: web.Subs<Msg>) {
+    sub.events("live", hundred.live_path(s.drop.slug), events: ["stock"]) { move ev => .Live(move ev) }
+    if s.unsaid { sub.after("say", std.time.seconds(10i64), .Say) }
+}
+
 priv fn people(s: State) -> str {
+    if s.offline { return "Reconnecting. Stock may be out of date." }
     if s.drop.here == 1i64 { "1 person here" } else { "${hundred.thousands(s.drop.here)} people here" }
 }
@@
             v.p(class: "text-sm text-muted") { v => v.text("One pair each. Demo: nothing is charged.") }
         }
+        v.p(class: "sr-only", role: "status") { v => v.text(s.said) }
     }
 }
 
 pub fn app() -> web.App<State, Msg, Props> {
-    web.App.from("wall", init, draw, on)
+    web.App.from("wall", init, draw, on).listen(listen)
 }
```

**New: `sneaker-drop/blood/server/pulse.blood`**

```rust
/// Live updates. Sales only leave a mark; every 50 ms the marks become one message per drop for everybody.
namespace hundred.server

pub const TICK_MS: u64 = 50u64

priv struct Mark {
    pub id: i64
    pub changed: bool
    /// People watching at the last message.
    pub here: i64
}

pub shareable service Pulse {
    fn watch(id: i64)
    fn changed(id: i64)
    /// Drops somebody has watched: id, changed since the last call, people at the last message.
    fn take() -> Vec<(i64, bool, i64)>
    fn told(id: i64, here: i64)
}

pub layer Pulse.Memory: Pulse {
    let state: std.sync.Mutex<Vec<Mark>> = std.sync.Mutex.new(no_marks())
    defer drop_marks(move state)

    fn watch(id: i64) {
        state.with { mut marks: Vec<Mark> =>
            for i in 0..marks.len() { if marks[i].id == id { return } }
            marks.push(.{ id, changed: false, here: 0i64 })
        }
    }
    fn changed(id: i64) {
        state.with { mut marks: Vec<Mark> =>
            for i in 0..marks.len() { if marks[i].id == id { marks[i].changed = true } }
        }
    }
    fn take() -> Vec<(i64, bool, i64)> {
        state.with { mut marks: Vec<Mark> =>
            let out: Vec<(i64, bool, i64)> = []
            for i in 0..marks.len() {
                out.push((marks[i].id, marks[i].changed, marks[i].here))
                marks[i].changed = false
            }
            out
        }
    }
    fn told(id: i64, here: i64) {
        state.with { mut marks: Vec<Mark> =>
            for i in 0..marks.len() { if marks[i].id == id { marks[i].here = here } }
        }
    }
}

priv fn no_marks() -> Vec<Mark> { [] }
priv fn drop_marks(move state: std.sync.Mutex<Vec<Mark>>) { let _ = std.sync.Mutex.into_inner<Vec<Mark>>(move state) }

pub fn topic(id: i64) -> str { "drop-${id}" }
pub fn here(id: i64) -> i64 needs { http.SseHub } { http.SseHub.subscriber_count(topic(id)).to_i64() }
pub fn frame(stock: hundred.Stock) -> http.SseFrame { .{ event: "stock", data: std.json.encode(stock) } }

pub layer Beat: http.Ticker needs { sql.Db, http.SseHub, Pulse, std.sys.Stdio } {
    fn on_tick(_now_ms: u64) -> http.TickAction {
        let marks = Pulse.take()
        for i in 0..marks.len() {
            let (id, changed, before) = marks[i]
            let now = here(id)
            if !changed && now == before { continue }
            Pulse.told(id, now)
            if now == 0i64 { continue }
            let stock = load_stock(id, now) catch {
                e => {
                    std.sys.Stdio.eprintln("database error: ${std.text.show(e)}")
                    Pulse.changed(id)
                    continue
                },
            }
            let _ = http.SseHub.publish(topic(id), frame(stock))
        }
        .Continue
    }
}
```

**Run** in `sneaker-drop/blood`:

```sh
./build.sh
HUNDRED_KEY=demo ./dist/hundred
```

**Now:** A sale takes a box away in every open window. Restocking brings all 100 back. Open http://127.0.0.1:4101/drops/switchback

<a id="step-7"></a>

## Step 7. Blood: every pair, and how it works

**Change: `sneaker-drop/blood/server/db.blood`**

```diff
 }
 
+@derive(sql.Row)
+pub struct OrderRow {
+    pub size: i64
+    pub placed_at: i64
+}
+
 /// A drop as one browser sees it.
 pub struct Seen {
@@
 }
 
+/// Orders by pair number. Pairs are numbered without gaps, so the first row is pair 1.
+pub fn load_orders(id: i64) -> Vec<OrderRow> needs { sql.Db } fails { sql.Error } {
+    sql.query_as<OrderRow>("SELECT size, placed_at FROM orders WHERE drop_id = ? ORDER BY pair", [sql.int(id)])?
+}
+
 pub fn load_stock(id: i64, here: i64) -> hundred.Stock needs { sql.Db } fails { sql.Error } {
     sql.tx { mut tx =>
```

**Change: `sneaker-drop/blood/server/pages.blood`**

```diff
         }
     }
+}
+
+priv fn time_span(n: i64) -> str {
+    if n == 1i64 { return "1 second" }
+    if n < 120i64 { return "${n} seconds" }
+    if n < 7200i64 { "${n / 60i64} minutes" } else { "${n / 3600i64} hours" }
+}
+
+priv fn summary(d: DropRow, orders: Vec<OrderRow>) -> str {
+    let n = orders.len()
+    if !d.opens.is_empty() { return "This drop hasn't opened yet. All 100 pairs are waiting." }
+    if n == 0u64 { return "Nobody has bought a pair yet. All 100 are waiting." }
+    if n == 1u64 { return "1 sold, 99 left." }
+    let took = time_span(orders[n - 1u64].placed_at - orders[0].placed_at)
+    if n == 100u64 { "All 100 sold in ${took}." } else { "${n} sold, ${100u64 - n} left. The newest sold ${took} after the first." }
+}
+
+/// All 100 pairs of a drop, in the order they sold.
+pub fn record_page(look: Look, move s: Seen, orders: Vec<OrderRow>) -> http.Response needs { Site } {
+    let d = s.drop
+    framed(web.http.page(head("Every pair of ${d.name} | Hundred", ""), .Static, look.gzip) { v =>
+        shell(look, mut v) { v =>
+            v.main(id: "content", tab: .Skip, class: "first-screen flex flex-col gap-6 px-gutter pt-3 pb-gutter outline-none md:pt-4") { v =>
+                v.h1(class: "font-display text-question-md font-bold text-balance") { v => v.text("Every pair of ${d.name}") }
+                v.div(class: "flex flex-wrap items-end justify-between gap-x-8 gap-y-2") { v =>
+                    v.div(class: "max-w-prose") { v =>
+                        v.p(class: "text-lg font-semibold") { v => v.text(summary(d, orders)) }
+                        v.p(class: "text-muted") { v => v.text("The large number is the pair, in the order they sold. Below it is the EU size. Lime is yours.") }
+                    }
+                    v.link(hundred.drop_path(d.slug), class: LINE) { v => v.text("Back to ${d.name}") }
+                }
+                v.ol(class: "grid grid-cols-5 gap-1 tabular-nums sm:grid-cols-10 sm:gap-1.5") { v =>
+                    for i in 0u64..100u64 {
+                        let pair = i + 1u64
+                        let sold = i < orders.len()
+                        let look = if !sold { "flex min-h-16 flex-col justify-between p-2 border border-rule text-muted" } else if pair.to_i64() == s.pair { "flex min-h-16 flex-col justify-between p-2 bg-lime text-ink" } else { "flex min-h-16 flex-col justify-between p-2 bg-text text-page" }
+                        v.li(class: look) { v =>
+                            v.span(class: "font-display text-title font-bold") { v => v.text("${pair}") }
+                            if sold { v.span(class: "text-sm") { v => v.text("${orders[i].size}") } } else { v.span(class: "sr-only") { v => v.text("not sold") } }
+                        }
+                    }
+                }
+            }
+        }
+    }, .Static)
 }
 
@@
                             v.link(hundred.record_path(d.slug), class: LINE) { v => v.text("See every pair") }
                         }
+                    }
+                }
+            }
+        }
+    }, .Static)
+}
+
+/// A small wall of five sizes, drawn on the server. `mine` is the lime column.
+priv fn small_wall(left: [i64], mine: i64, mut v: web.View<()>) {
+    let made: [i64] = [4, 6, 7, 5, 3]
+    v.div(class: "flex items-end gap-1.5", decorative: true) { v =>
+        for c in 0..made.len() {
+            v.span(class: if c.to_i64() == mine { "stack flex-1 mine" } else { "stack flex-1" }) { v =>
+                for b in 0i64..made[c] { v.span(class: "box") { v => if b >= left[c] { v.attr("data-sold", "") } } }
+            }
+        }
+    }
+}
+
+priv fn step(title: str, body: str, left: [i64], mine: i64, mut v: web.View<()>) {
+    v.li(class: "flex flex-col gap-4") { v =>
+        small_wall(left, mine, mut v)
+        v.div { v =>
+            v.h2(class: "mb-2 font-display text-title font-bold") { v => v.text(title) }
+            v.p { v => v.text(body) }
+        }
+    }
+}
+
+priv fn question(ask: str, answer: str, mut v: web.View<()>) {
+    v.div(class: "max-w-prose") { v =>
+        v.dt(class: "mb-1 text-lg font-semibold") { v => v.text(ask) }
+        v.dd { v => v.text(answer) }
+    }
+}
+
+priv fn part(name: str, value: str, mut v: web.View<()>) {
+    v.div { v =>
+        v.dt(class: "text-muted") { v => v.text(name) }
+        v.dd(class: "text-lg font-semibold") { v => v.text(value) }
+    }
+}
+
+pub fn about_page(look: Look) -> http.Response needs { Site } {
+    framed(web.http.page(head("How it works | Hundred", ""), .Static, look.gzip) { v =>
+        shell(look, mut v) { v =>
+            v.main(id: "content", tab: .Skip, class: "first-screen flex flex-col gap-gutter px-gutter pt-3 pb-gutter outline-none md:pt-4") { v =>
+                v.h1(class: "font-display text-question-md font-bold text-balance") { v => v.text("How a drop works") }
+                v.ol(class: "grid max-w-page gap-x-gutter gap-y-10 sm:grid-cols-2 lg:grid-cols-4") { v =>
+                    step("1. The drop opens", "We make 100 pairs of each shoe. Every box on the wall is one real pair in stock.", [4, 6, 7, 5, 3], -1, mut v)
+                    step("2. You pick a size", "Each column is one size. The one you pick turns lime. Lime always means yours.", [4, 6, 7, 5, 3], 2, mut v)
+                    step("3. The boxes go", "When somebody buys a pair, its box disappears for everybody, in every open window.", [2, 3, 4, 2, 1], 2, mut v)
+                    step("4. One pair is left", "Two people press Buy at the same moment. The first order gets it. The other is told at once.", [0, 0, 1, 0, 0], 2, mut v)
+                }
+                v.section(class: "flex max-w-page flex-col gap-6 border-t border-rule pt-gutter") { v =>
+                    v.h2(class: "font-display text-question-sm font-bold") { v => v.text("Good to know") }
+                    v.dl(class: "grid gap-x-gutter gap-y-8 md:grid-cols-2") { v =>
+                        question("Can a pair be sold twice?", "No. Taking the pair and saving the order are one step in the database. Either both happen or neither does.", mut v)
+                        question("What if my connection drops?", "The page tells you, and connects again by itself. You can still buy while you wait.", mut v)
+                        question("Does it work without JavaScript?", "Yes. Buying is a plain form. Only the live stock needs code in your browser.", mut v)
+                        question("Can I buy two?", "No. It is one pair per browser for each drop. If you try again, you see the pair you already have.", mut v)
                     }
                 }
+                v.section(class: "flex max-w-page flex-col gap-6 border-t border-rule pt-gutter") { v =>
+                    v.h2(class: "font-display text-question-sm font-bold") { v => v.text("Built twice") }
+                    v.p(class: "max-w-prose text-lg") { v => v.text("This store exists in two versions that look and behave the same. This one is built with Blood.") }
+                    v.dl(class: "grid gap-x-gutter gap-y-6 sm:grid-cols-2 lg:grid-cols-4") { v =>
+                        part("Server", "One program, written in Blood", mut v)
+                        part("Live wall", "Blood, running as WebAssembly", mut v)
+                        part("Live stock", "Server-Sent Events", mut v)
+                        part("Database", "SQLite", mut v)
+                    }
+                }
             }
         }
```

**Change: `sneaker-drop/blood/server/main.blood`**

```diff
 
 priv const R_HOME: u32 = 1u32
+priv const R_ABOUT: u32 = 2u32
 priv const R_DROP: u32 = 3u32
 priv const R_PAIR: u32 = 4u32
@@
 priv const R_SHOE: u32 = 11u32
 priv const R_HEALTH: u32 = 12u32
+priv const R_RECORD: u32 = 13u32
 priv const YEAR: str = "Path=/; Max-Age=31536000; SameSite=Lax"
 
@@
     fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
         b.add(.Get, "/", R_HOME)?
+        b.add(.Get, "/about", R_ABOUT)?
         b.add(.Get, "/drops/{slug}", R_DROP)?
         b.add(.Get, "/drops/{slug}/pairs/{pair}", R_PAIR)?
+        b.add(.Get, "/drops/{slug}/record", R_RECORD)?
         b.add(.Post, "/theme", R_THEME)?
         b.add(.Post, "/api/drops/{slug}/buy", R_BUY)?
@@
         return home_page(look_of(req), drops)
     }
-    if rid == R_DROP || rid == R_PAIR {
+    if rid == R_DROP || rid == R_PAIR || rid == R_RECORD {
         let found = load_drop(slug_of(req), shopper_of(req)) catch { e => return failed(e) }
         let .Some(seen) = found else { return missing_page(look_of(req)) }
+        if rid == R_RECORD {
+            let orders = load_orders(seen.drop.id) catch { e => return failed(e) }
+            return record_page(look_of(req), move seen, orders)
+        }
         if rid == R_PAIR {
             if seen.pair == 0i64 || number(req.param(1u64) ?? "") != seen.pair { return missing_page(look_of(req)) }
@@
         return drop_page(look_of(req), move seen, if real { late } else { 0i64 }, watching)
     }
+    if rid == R_ABOUT { return about_page(look_of(req)) }
     if rid == R_BUY { return order(req) }
     if rid == R_RESTOCK { return refill(req) }
@@
     if flag.is_empty() { std.sys.Env.var(name) ?? fallback.clone() } else { flag.clone() }
 }
+
```

**Run** in `sneaker-drop/blood`:

```sh
./build.sh
HUNDRED_KEY=demo ./dist/hundred
```

**Now:** All pages are there. Two of them never change in the browser, and send 0 kB of JavaScript. Open http://127.0.0.1:4101/about

<a id="step-8"></a>

## Step 8. Blood: hot reload

Copy these from the repo, as they are:

- [`sneaker-drop/blood/dev/vendor/blood-dev.js`](../sneaker-drop/blood/dev/vendor/blood-dev.js)
- [`sneaker-drop/blood/dev/vendor/LICENSE`](../sneaker-drop/blood/dev/vendor/LICENSE)
- [`sneaker-drop/blood/dev/vendor/README.md`](../sneaker-drop/blood/dev/vendor/README.md)

**Change: `sneaker-drop/blood/workspace.blood`**

```diff
 Workspace {
     toolchain: "0.0.28"
-    members: ["contract", "ui", "wasm/wall", "server"]
+    members: ["contract", "ui", "wasm/wall", "wasm/dev", "server", "dev"]
     grants: [
         Grant { source: .Blood, via: ["http", "schedule"], caps: [.Clock] }
@@
         Grant { source: .Blood, via: ["http", "tls.io"], caps: [.Fs, .Net] }
         Grant { source: .Blood, via: ["sql.sqlite", "bsqlite"], caps: [.Clock, .Fs, .Random, .Stdio] }
+        // Hot reload only (dev/)
+        Grant { source: .Blood, via: ["web.dev", "watch"], caps: [.Clock, .Env, .Fs], allow_ffi: true }
+        Grant { source: .Blood, via: ["web.dev", "watch", "walk"], caps: [.Env, .Fs], allow_ffi: true }
     ]
 }
```

**New: `sneaker-drop/blood/wasm/dev/package.blood`**

```rust
/// Both islands in one file, with hot reload. Development only.
Package {
    name: "hundred.wasm.dev"
    src: "."
    caps: []
    ffi: Ffi { symbols: ["bw_call"] }
    deps: [
        Dep { name: "web", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web" } }
        Dep { name: "hundred.ui" }
    ]
}
```

**New: `sneaker-drop/blood/wasm/dev/entry.blood`**

```rust
/// The same wall for development. This entry can hand its state to a newer build, which the small one leaves out.
namespace hundred.wasm.dev

@export("bw_call")
pub fn bw_call(op: u32, h: u64, arg: u32, input: [u8], mut out: [u8]) -> u64 {
    web.host.dispatch(hundred.ui.wall.app(), op, h, arg, input, mut out)
}
```

**New: `sneaker-drop/blood/dev/package.blood`**

```rust
/// Hot reload while developing. Started by dev.sh.
Package {
    name: "hundred.dev"
    src: "."
    entry: "hundred.dev.main"
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
    ffi: Ffi {}
    deps: [
        Dep { name: "web.dev", source: .Git { url: "https://github.com/anomalyco/blood-web.git", rev: "d911f71ef4308dad524a250ea89bcdeea77603f5", path: "pkg/web/dev" }, caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio], allow_ffi: true }
    ]
}
```

**New: `sneaker-drop/blood/dev/main.blood`**

```rust
/// Watches the source, rebuilds, and swaps the new code into open pages.
/// The framework's supervisor expects its own names: one WebAssembly file, and a server that takes these flags.
namespace hundred.dev

pub fn main() -> u8 {
    provide { std.sys.Host, std.os.Libc, std.tasks.PoolTasks } {
        let root = std.sys.Env.var("PWD") ?? "."
        let out = "${root}/dist-dev"
        let cache = "${std.sys.Env.var("HOME") ?? "/tmp"}/.cache/hundred-dev${root.replace("/", "-")}" // One per folder. Blood refuses a cache inside the project
        let config = web.dev.Config {
            port: (std.num.parse_u64(std.sys.Env.var("PORT") ?? "4101") ?? 4101u64).to_u16(),
            root_dir: root.clone(),
            blood_bin: "blood",
            wasm_entry: "hundred.wasm.dev.bw_call",
            wasm_out: "${out}/app.wasm",
            release_wasm_out: "",
            server_entry: "hundred.server.main",
            server_out_dir: "${out}/bin",
            db_path: std.sys.Env.var("HUNDRED_DB") ?? "hundred.db",
            client_db: "${cache}/db-client",
            server_db: "${cache}/db-server",
            obj_cache: "${cache}/obj-cache",
            js_dir: "${root}/dev/vendor",
            watch_dirs: ["${root}/contract", "${root}/ui", "${root}/server", "${out}/assets"],
            demo_edits_enabled: false,
            demo_edits: [],
            use_x64_backend: false,
        }
        let r: Option<()> = try { web.dev.run(config)? }
        if r is .Some(_) { 0u8 } else { 1u8 }
    }
}
```

**New: `sneaker-drop/blood/dev.sh`**

```sh
#!/bin/sh
# Development server with hot reload. PORT (4101) and HUNDRED_DB work as in production.
set -eu
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist-dev/assets dist-dev/fonts dist-dev/shoes "$HOME/.cache/hundred-dev$(echo "$PWD" | tr / -)"
cp ../../shared/fonts/*.woff2 dist-dev/fonts/
cp ../shared/shoes/*.svg dist-dev/shoes/
cp ../shared/schema.sql ../shared/seed.sql dist-dev/
"$TAILWIND" -i styles.css -o dist-dev/assets/app.css
blood --frozen build hundred.dev.main -o dist-dev/dev
"$TAILWIND" -i styles.css -o dist-dev/assets/app.css --watch=always &
TW=$!
./dist-dev/dev &
DEV=$!
trap 'kill $TW $DEV 2>/dev/null' INT TERM
wait $DEV || true
kill $TW 2>/dev/null || true
```

**Run** in `sneaker-drop/blood`:

```sh
blood pkg lock
./dev.sh
```

**Now:** Saving a file changes the open page. The Blood store is finished. Open http://127.0.0.1:4101/

<a id="step-9"></a>

## Step 9. Next.js: the project

Copy these from the repo, as they are:

- [`sneaker-drop/next/package-lock.json`](../sneaker-drop/next/package-lock.json)

**New: `sneaker-drop/next/package.json`**

```json
{
  "name": "hundred-next",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "shared": "mkdir -p public/fonts public/shoes data && cp ../../shared/fonts/*.woff2 public/fonts/ && cp ../shared/shoes/*.svg public/shoes/ && cp ../shared/schema.sql ../shared/seed.sql data/",
    "dev": "npm run shared && next dev --port ${PORT:-4201} --hostname 127.0.0.1",
    "build": "npm run shared && next build && cp -R public .next/standalone/sneaker-drop/next/ && cp -R .next/static .next/standalone/sneaker-drop/next/.next/",
    "start": "HUNDRED_DB=${HUNDRED_DB:-$PWD/hundred.db} PORT=${PORT:-4201} HOSTNAME=127.0.0.1 node .next/standalone/sneaker-drop/next/server.js",
    "typecheck": "next typegen && tsc --noEmit"
  },
  "dependencies": {
    "next": "16.5.3",
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "4.3.5",
    "@types/node": "26.6.12",
    "@types/react": "19.3.4",
    "@types/react-dom": "19.3.0",
    "tailwindcss": "4.3.5",
    "typescript": "7.1.2"
  }
}
```

**New: `sneaker-drop/next/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "allowJs": false,
    "incremental": true,
    "types": ["node", "react", "react-dom"],
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

**New: `sneaker-drop/next/next.config.ts`**

```ts
import { join } from "node:path";
import type { NextConfig } from "next";

// The repo folder, because globals.css imports files from both shared folders.
const root = join(import.meta.dirname, "../..");

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Without these two, "next dev" writes an AGENTS.md here.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root },
  outputFileTracingRoot: root,
  outputFileTracingIncludes: { "/*": ["./data/*.sql"] },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        // The stage shows both stores inside one page, so it is the one place allowed to frame them.
        { key: "Content-Security-Policy", value: "frame-ancestors 'self' http://127.0.0.1:4400" },
        // Each store gets its own browser thread there, so neither can hold up the other.
        { key: "Origin-Agent-Cluster", value: "?1" },
      ],
    },
    ...["/fonts/:file", "/shoes/:file"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    })),
  ],
};

export default config;
```

**New: `sneaker-drop/next/postcss.config.mjs`**

```js
export default { plugins: { "@tailwindcss/postcss": {} } };
```

**New: `sneaker-drop/next/.gitignore`**

```
next-env.d.ts
*.tsbuildinfo
# Copied from the shared folders by "npm run shared"
public/fonts/
public/shoes/
data/
```

**Run** in `sneaker-drop/next`:

```sh
npm ci
```

**Now:** The packages are installed in the same versions.

<a id="step-10"></a>

## Step 10. Next.js: the database, the layout and the home page

**New: `sneaker-drop/next/lib/db.ts`**

```ts
// All database work. Tables are in shared/schema.sql.
import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

/** `opens` is empty when the drop is open. */
export type Drop = { id: number; slug: string; name: string; alt: string; price: number; opens: string; story: string; upper: string; sole: string; fit: string; version: number; unsold: number };

const DROPS = `
  SELECT d.id, d.slug, d.name, d.alt, d.price, d.opens, d.story, d.upper, d.sole, d.fit, d.version, sum(s.unsold) AS unsold
  FROM drops d JOIN stock s ON s.drop_id = d.id`;

function open() {
  const db = new DatabaseSync(process.env.HUNDRED_DB ?? "hundred.db", { timeout: 5000 });
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON");
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'drops'").get()) {
    for (const file of ["schema.sql", "seed.sql"]) db.exec(readFileSync(join(process.cwd(), "data", file), "utf8"));
  }
  return {
    db,
    list: db.prepare(`${DROPS} GROUP BY d.id ORDER BY d.id`),
  };
}

// Opened on first use, and kept across hot reloads.
const store = globalThis as typeof globalThis & { hundredDb?: ReturnType<typeof open> };
const sql = () => (store.hundredDb ??= open());

export const listDrops = () => sql().list.all() as Drop[];
```

**New: `sneaker-drop/next/lib/stock.ts`**

```ts
// Shapes, addresses and words shared by the server and the browser. See shared/API.md.

export type Size = { size: number; made: number; unsold: number };

/** What the live connection sends. `unsold` has one number per size, smallest size first. */
export type Stock = { version: number; unsold: number[]; here: number };

export const dropPath = (slug: string) => `/drops/${slug}`;
export const recordPath = (slug: string) => `/drops/${slug}/record`;
export const pairPath = (slug: string, pair: number) => `/drops/${slug}/pairs/${pair}`;

const number = new Intl.NumberFormat("en-US");

export const pairsText = (n: number) => (n === 1 ? "1 pair" : `${n} pairs`);
export const peopleText = (n: number) => (n === 1 ? "1 person here" : `${number.format(n)} people here`);
```

**New: `sneaker-drop/next/app/globals.css`**

```css
/* Tailwind looks for class names only in the .tsx files. */
@import "tailwindcss" source(none);
@import "../../../shared/theme.css";
@import "../../shared/store.css";
@source "../app/**/*.tsx";
@source "../components/**/*.tsx";
```

**New: `sneaker-drop/next/components/shoe.tsx`**

```tsx
import type { Drop } from "@/lib/db";

/** Whole class names, so Tailwind finds them. */
export const BACKDROP: Record<string, string> = {
  switchback: "bg-switchback",
  paperboy: "bg-paperboy",
  nightbus: "bg-nightbus",
  lowtide: "bg-lowtide",
};

// A plain <img>: the shoes are small SVG drawings, which next/image passes through unchanged.
export function Shoe({ drop, className, first = false }: { drop: Drop; className: string; first?: boolean }) {
  return <img src={`/shoes/${drop.slug}.svg`} alt={drop.alt} width={660} height={330} fetchPriority={first ? "high" : undefined} className={className} />;
}
```

**New: `sneaker-drop/next/components/theme-button.tsx`**

```tsx
"use client";

import type { MouseEvent } from "react";

const THEMES = [
  {
    value: "light",
    label: "Use light theme",
    className: "hidden size-tap items-center justify-center rounded-control hover:bg-hover dark:inline-flex",
    path: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4",
  },
  {
    value: "dark",
    label: "Use dark theme",
    className: "inline-flex size-tap items-center justify-center rounded-control hover:bg-hover dark:hidden",
    path: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  },
];

/** CSS shows the button that fits the current theme, so the server never needs to know it. */
export function ThemeButton() {
  function choose(event: MouseEvent<HTMLButtonElement>, theme: string) {
    document.documentElement.dataset.theme = theme;
    document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const { nextElementSibling, previousElementSibling } = event.currentTarget;
    ((nextElementSibling ?? previousElementSibling) as HTMLElement).focus();
  }

  return (
    <div className="-mr-3 flex">
      {THEMES.map(({ value, label, className, path }) => (
        <button key={value} type="button" aria-label={label} className={className} onClick={(e) => choose(e, value)}>
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={path} />
          </svg>
        </button>
      ))}
    </div>
  );
}
```

**New: `sneaker-drop/next/app/layout.tsx`**

```tsx
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ThemeButton } from "@/components/theme-button";
import "./globals.css";

export const metadata: Metadata = { title: { default: "Hundred", template: "%s | Hundred" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// Runs before the first paint. Reading the cookie here and not on the server keeps /about static.
const THEME_SCRIPT = `{let t=document.cookie.match(/(?:^|; )theme=(dark|light)(?:;|$)/);if(t)document.documentElement.dataset.theme=t[1]}`;

const LINK = "inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" as="font" type="font/woff2" href="/fonts/archivo-narrow.woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-text focus:px-4 focus:py-3 focus:text-page"
        >
          Skip to content
        </a>
        <div>
          <header className="flex w-full items-center gap-5 px-gutter md:gap-8 md:py-2">
            <Link href="/" className="mr-auto inline-flex min-h-tap items-center font-display text-title font-bold tracking-tight">
              Hundred
            </Link>
            <nav aria-label="Main" className="flex items-center gap-5 md:gap-8">
              <Link href="/" className={LINK}>
                Drops
              </Link>
              <Link href="/about" className={LINK}>
                How it works
              </Link>
            </nav>
            <ThemeButton />
          </header>
          {children}
          <footer className="flex flex-wrap items-center justify-between gap-x-8 border-t border-rule px-gutter py-2 text-sm text-muted">
            <p className="py-2">Hundred is a demo. No payment is taken and nothing ships.</p>
            <Link href="/about" className="inline-flex min-h-tap items-center font-medium text-text underline-offset-4 hover:underline">
              How a drop works
            </Link>
          </footer>
        </div>
      </body>
    </html>
  );
}
```

**New: `sneaker-drop/next/app/page.tsx`**

```tsx
import Link from "next/link";
import { connection } from "next/server";
import { BACKDROP, Shoe } from "@/components/shoe";
import { type Drop, listDrops } from "@/lib/db";
import { dropPath, pairsText } from "@/lib/stock";

export default async function HomePage() {
  await connection(); // read the database on every request, not at build time
  const [first, ...others] = listDrops();
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col outline-none">
      <div className="flex flex-col gap-3 px-gutter pt-3 pb-6 md:pt-4 md:pb-8">
        <h1 className="font-display text-question-md font-bold text-balance">100 pairs of each shoe. No second run.</h1>
        <p className="max-w-prose text-lg text-balance text-muted">One pair each, first come, first served. Open a drop and watch the boxes go.</p>
      </div>
      <ul className="grid flex-1 grid-cols-1 md:grid-cols-3">
        {first && <DropItem drop={first} large />}
        {others.map((drop) => (
          <DropItem key={drop.id} drop={drop} />
        ))}
      </ul>
    </main>
  );
}

function stateOf({ opens, unsold }: Drop) {
  if (opens) return opens;
  return unsold === 0 ? "Sold out" : `${pairsText(unsold)} left`;
}

function DropItem({ drop, large = false }: { drop: Drop; large?: boolean }) {
  return (
    <li className={`flex text-ink ${BACKDROP[drop.slug]} ${large ? "md:col-span-3 lg:col-span-2 lg:row-span-3" : ""}`}>
      <Link
        href={dropPath(drop.slug)}
        className={`group flex flex-1 flex-col px-gutter py-5 focus-visible:-outline-offset-8 focus-visible:outline-ink ${large ? "md:py-gutter" : ""}`}
      >
        <span className="flex items-baseline justify-between gap-4">
          <span
            className={`font-display font-bold group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8 ${large ? "text-name" : "text-title"}`}
          >
            {drop.name}
          </span>
          <span className="font-display text-title font-bold">{`$${drop.price}`}</span>
        </span>
        <span className="flex flex-1 items-center justify-center py-2">
          <Shoe drop={drop} className={large ? "w-full max-w-3xl" : "w-full max-w-56"} first={large} />
        </span>
        {large ? (
          <span className="flex items-baseline justify-between gap-4">
            <span className="font-display text-title font-bold">{stateOf(drop)}</span>
            <span className="text-lg font-semibold underline underline-offset-4">Choose your size</span>
          </span>
        ) : (
          <span className="font-semibold">{stateOf(drop)}</span>
        )}
      </Link>
    </li>
  );
}
```

**New: `sneaker-drop/next/app/not-found.tsx`**

```tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col items-start gap-8 px-gutter pt-3 pb-gutter outline-none md:pt-4">
      <h1 className="font-display text-question-md font-bold text-balance">This page doesn&apos;t exist.</h1>
      <Link href="/" className="inline-flex min-h-14 items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press">
        See all drops
      </Link>
    </main>
  );
}
```

**Run** in `sneaker-drop/next`:

```sh
npm run dev
```

**Now:** The same home page. Hot reload is there from the first minute. Open http://127.0.0.1:4201/

<a id="step-11"></a>

## Step 11. Next.js: the wall, in the browser

**Change: `sneaker-drop/next/lib/db.ts`**

```diff
 import { join } from "node:path";
 import { DatabaseSync } from "node:sqlite";
+import type { Size } from "./stock";
 
 /** `opens` is empty when the drop is open. */
 export type Drop = { id: number; slug: string; name: string; alt: string; price: number; opens: string; story: string; upper: string; sole: string; fit: string; version: number; unsold: number };
+type Order = { pair: number; size: number };
 
 const DROPS = `
@@
     db,
     list: db.prepare(`${DROPS} GROUP BY d.id ORDER BY d.id`),
+    drop: db.prepare(`${DROPS} WHERE d.slug = ? GROUP BY d.id`),
+    sizes: db.prepare("SELECT size, made, unsold FROM stock WHERE drop_id = ? ORDER BY size"),
+    order: db.prepare("SELECT pair, size FROM orders WHERE drop_id = ? AND shopper = ?"),
   };
 }
@@
 const sql = () => (store.hundredDb ??= open());
 
+function transaction<T>(kind: "DEFERRED" | "IMMEDIATE", work: () => T): T {
+  const { db } = sql();
+  db.exec(`BEGIN ${kind}`);
+  try {
+    const result = work();
+    db.exec("COMMIT");
+    return result;
+  } catch (error) {
+    db.exec("ROLLBACK");
+    throw error;
+  }
+}
+
+const findOrder = (id: number, shopper: string) => sql().order.get(id, shopper) as Order | undefined;
+const findSizes = (id: number) => sql().sizes.all(id) as Size[];
+
 export const listDrops = () => sql().list.all() as Drop[];
+
+export const findDrop = (slug: string) => sql().drop.get(slug) as Drop | undefined;
+
+/** A drop as one browser sees it, read in one transaction so the numbers agree. */
+export function loadDrop(slug: string, shopper: string | null) {
+  return transaction("DEFERRED", () => {
+    const drop = findDrop(slug);
+    if (!drop) return null;
+    const sizes = findSizes(drop.id).map((s) => ({ ...s })); // plain objects can be sent to the browser
+    return { drop, sizes, order: (shopper && findOrder(drop.id, shopper)) || null };
+  });
+}
```

**New: `sneaker-drop/next/lib/http.ts`**

```ts
import "server-only";

export const problem = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** False when the request was started by another site. */
export function isSameSite({ headers }: Request) {
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = headers.get("origin");
  if (!origin) return site !== null;
  return URL.canParse(origin) && new URL(origin).host === headers.get("host");
}

/** The shopper id from the cookie, or null if there is none we could have made. */
export const validShopper = (value: string | undefined) => (value && /^[0-9a-f]{32}$/.test(value) ? value : null);

/** A whole number from an address or a form, or null. */
export const parseNumber = (raw: unknown) => (typeof raw === "string" && /^\d{1,9}$/.test(raw) ? Number(raw) : null);
```

**New: `sneaker-drop/next/lib/visit.ts`**

```ts
import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { loadDrop } from "./db";
import { validShopper } from "./http";

/** The drop as this browser sees it, or the 404 page. Read once per request, for both the title and the page. */
export const getDrop = cache(async (slug: string) => {
  const shopper = validShopper((await cookies()).get("shopper")?.value);
  return loadDrop(slug, shopper) ?? notFound();
});
```

**New: `sneaker-drop/next/app/drops/[slug]/use-stock.ts`**

```ts
"use client";

import type { Size } from "@/lib/stock";

export type Shelf = { version: number; sizes: Size[]; here: number };

export const countLeft = (sizes: Size[]) => sizes.reduce((sum, s) => sum + s.unsold, 0);
```

**New: `sneaker-drop/next/app/drops/[slug]/wall.tsx`**

```tsx
"use client";

import Link from "next/link";
import { useState } from "react";
import { dropPath, pairPath, pairsText, peopleText, recordPath, type Size } from "@/lib/stock";
import { countLeft, type Shelf } from "./use-stock";

type WallProps = {
  slug: string;
  price: number;
  open: boolean;
  /** This browser's pair number. */
  pair: number | null;
  /** The size that sold out before this browser's order arrived. */
  late: number | null;
  initial: Shelf;
};

/**
 * Pairs left, 100 boxes that are also the size picker, and the Buy button.
 * Buying is a plain form, so it works before this code runs. The code keeps the stock live.
 */
export function Wall({ slug, price, open, pair, late, initial }: WallProps) {
  const { sizes, here } = initial;
  const [picked, setPicked] = useState<number | null>(null);

  const total = countLeft(sizes);
  const mine = sizes.find((s) => s.size === picked)?.unsold ?? 0;
  const canBuy = open && pair === null && total > 0;
  const gone = canBuy && picked !== null && mine === 0;
  const tooLate = canBuy && late !== null && picked === null;

  return (
    <form
      method="post"
      action={`/api${dropPath(slug)}/buy`}
      className="flex min-w-0 flex-col justify-between gap-3 px-gutter pt-4 sm:gap-5 sm:pt-gutter sm:pb-gutter"
    >
      <div className="flex items-end justify-between gap-4">
        <p className="flex items-end gap-3 font-display font-bold">
          <span className="text-count tabular-nums">{total}</span>
          <span className="text-title">
            {total === 1 ? "pair" : "pairs"}
            <br />
            left
          </span>
        </p>
        <p className="text-right text-sm text-muted tabular-nums">{peopleText(here)}</p>
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-2 flex w-full flex-wrap justify-between gap-x-4 sm:mb-3">
          <span className="font-semibold">EU size</span>
          {gone || tooLate ? (
            <span key="alert" role="alert" className="font-semibold">
              {tooLate ? `Too late for ${late}. Pick another.` : "Pick another size."}
            </span>
          ) : (
            canBuy && (
              <span key="hint" className="text-muted">
                {picked === null ? "Pick one. Each box is one pair." : `Size ${picked}: ${pairsText(mine)} left.`}
              </span>
            )
          )}
        </legend>
        <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
          {sizes.map((s) => (
            <SizeColumn key={s.size} {...s} disabled={s.unsold === 0 || !open || pair !== null} onPick={setPicked} />
          ))}
        </div>
      </fieldset>
      <div className="sticky bottom-0 -mx-gutter flex flex-col gap-2 bg-page px-gutter pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:p-0">
        {pair !== null ? (
          <Done text={`Pair ${pair} is yours.`} href={pairPath(slug, pair)} link="See your order" />
        ) : !open ? (
          <Done text="This drop hasn't opened yet." />
        ) : total === 0 ? (
          <Done text="All 100 are gone." href={recordPath(slug)} link="See every pair" />
        ) : (
          <button
            type="submit"
            disabled={gone}
            className="inline-flex min-h-14 w-full items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press disabled:bg-slab disabled:text-on-slab"
          >
            {gone ? `Size ${picked} just sold out` : picked === null ? `Buy for $${price}` : `Buy size ${picked} for $${price}`}
          </button>
        )}
        <p className="text-sm text-muted">One pair each. Demo: nothing is charged.</p>
      </div>
    </form>
  );
}

/** One size: a radio button, and a stack with one box per pair. Boxes sell from the top. */
function SizeColumn({ size, made, unsold, disabled, onPick }: Size & { disabled: boolean; onPick: (size: number) => void }) {
  const empty = unsold === 0;
  return (
    <label className="size flex cursor-pointer flex-col justify-end gap-1 rounded-control">
      <input
        type="radio"
        name="size"
        value={size}
        required
        disabled={disabled}
        onChange={() => onPick(size)}
        aria-label={`Size ${size}, ${empty ? "sold out" : `${pairsText(unsold)} left`}`}
        className="sr-only"
      />
      <span className="stack" aria-hidden="true">
        {Array.from({ length: made }, (_, i) => (
          <span key={i} className="box" data-sold={i >= unsold ? "" : undefined} />
        ))}
      </span>
      <span
        aria-hidden="true"
        className={`flex min-h-9 items-center justify-center font-display text-lg font-bold tabular-nums ${empty ? "text-muted line-through" : ""}`}
      >
        {size}
      </span>
    </label>
  );
}

/** Takes the place of the Buy button when there is nothing to buy. */
function Done({ text, href, link }: { text: string; href?: string; link?: string }) {
  return (
    <p className="flex min-h-14 items-center justify-between gap-3 rounded-control border-2 border-text px-4 font-medium">
      <span>{text}</span>
      {href && (
        <Link href={href} className="inline-flex min-h-tap items-center font-bold underline underline-offset-4">
          {link}
        </Link>
      )}
    </p>
  );
}
```

**New: `sneaker-drop/next/app/drops/[slug]/page.tsx`**

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { BACKDROP, Shoe } from "@/components/shoe";
import type { Drop } from "@/lib/db";
import { parseNumber } from "@/lib/http";
import { recordPath } from "@/lib/stock";
import { getDrop } from "@/lib/visit";
import { Wall } from "./wall";

export async function generateMetadata({ params }: PageProps<"/drops/[slug]">): Promise<Metadata> {
  return { title: (await getDrop((await params).slug)).drop.name };
}

export default async function DropPage({ params, searchParams }: PageProps<"/drops/[slug]">) {
  const { drop, sizes, order } = await getDrop((await params).slug);
  const late = parseNumber((await searchParams).late);
  return (
    <>
      <main id="content" tabIndex={-1} className="first-screen grid grid-cols-1 grid-rows-[auto_1fr] outline-none sm:grid-cols-2 sm:grid-rows-1">
        <div className={`flex flex-col px-gutter pt-4 pb-3 text-ink sm:py-gutter ${BACKDROP[drop.slug]}`}>
          <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-3">
            <h1 className="font-display text-name font-bold">{drop.name}</h1>
            <p className="font-display text-title font-bold tabular-nums">{`$${drop.price}`}</p>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Shoe drop={drop} className="w-full max-w-shoe sm:max-w-none" first />
          </div>
        </div>
        <Wall
          key={drop.id}
          slug={drop.slug}
          price={drop.price}
          open={!drop.opens}
          pair={order?.pair ?? null}
          late={sizes.some((s) => s.size === late) ? late : null}
          initial={{ version: drop.version, sizes, here: 1 }}
        />
      </main>
      <Details drop={drop} />
    </>
  );
}

/** Foot length in cm for sizes 38 to 47. */
const FOOT = ["23.8", "24.5", "25.2", "25.8", "26.5", "27.2", "27.8", "28.5", "29.2", "29.8"];

/** The shoe's story and the size guide, below the fold. A Server Component, so none of it is sent as code. */
function Details({ drop }: { drop: Drop }) {
  const facts = { Upper: drop.upper, Sole: drop.sole, Made: "100 pairs, and never again" };
  return (
    <aside aria-label={`About ${drop.name}`} className="grid gap-x-gutter gap-y-10 border-t border-rule px-gutter py-gutter md:grid-cols-2">
      <section className="flex flex-col gap-5">
        <h2 className="font-display text-question-sm font-bold text-balance">{`About ${drop.name}`}</h2>
        <p className="max-w-prose text-lg">{drop.story}</p>
        <dl className="grid max-w-prose grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {Object.entries(facts).map(([name, value]) => (
            <Fragment key={name}>
              <dt className="text-muted">{name}</dt>
              <dd className="font-medium">{value}</dd>
            </Fragment>
          ))}
        </dl>
        <p>
          <Link href={recordPath(drop.slug)} className="inline-flex min-h-tap items-center font-semibold underline underline-offset-4">
            See every pair, in the order they sold
          </Link>
        </p>
      </section>
      <section className="flex flex-col gap-5">
        <h2 className="font-display text-question-sm font-bold text-balance">Find your size</h2>
        <p className="max-w-prose text-lg">{`${drop.fit}. Measure your foot from heel to toe, and pick the size above that length.`}</p>
        <dl className="grid grid-cols-5 gap-x-2 gap-y-4 tabular-nums">
          {FOOT.map((cm, i) => (
            <div key={cm} className="border-t border-rule pt-2">
              <dt className="font-display text-title font-bold">{38 + i}</dt>
              <dd className="text-sm text-muted">{`${cm} cm`}</dd>
            </div>
          ))}
        </dl>
      </section>
    </aside>
  );
}
```

**Run** in `sneaker-drop/next`:

```sh
npm run dev
```

**Now:** The product page shows 100 boxes, and a picked size turns lime. Open http://127.0.0.1:4201/drops/switchback

<a id="step-12"></a>

## Step 12. Next.js: selling a pair

**Change: `sneaker-drop/next/lib/db.ts`**

```diff
     sizes: db.prepare("SELECT size, made, unsold FROM stock WHERE drop_id = ? ORDER BY size"),
     order: db.prepare("SELECT pair, size FROM orders WHERE drop_id = ? AND shopper = ?"),
+    take: db.prepare("UPDATE stock SET unsold = unsold - 1 WHERE drop_id = ? AND size = ? AND unsold > 0"),
+    sold: db.prepare("SELECT sum(made) - sum(unsold) AS pair FROM stock WHERE drop_id = ?"),
+    addOrder: db.prepare("INSERT INTO orders (drop_id, pair, size, shopper, placed_at) VALUES (?, ?, ?, ?, ?)"),
+    bump: db.prepare("UPDATE drops SET version = version + 1 WHERE id = ?"),
   };
 }
@@
   });
 }
+
+type Bought = { id: number; pair: number; isNew: boolean } | { error: "no_drop" | "bad_size" | "not_open" | "too_late" };
+
+/** Takes a pair and saves the order in one write transaction, so pair 101 can't be sold. */
+export function buyPair(slug: string, size: number | null, shopper: string): Bought {
+  return transaction("IMMEDIATE", (): Bought => {
+    const drop = findDrop(slug);
+    if (!drop) return { error: "no_drop" };
+    if (size === null || !findSizes(drop.id).some((s) => s.size === size)) return { error: "bad_size" };
+    if (drop.opens) return { error: "not_open" };
+    const order = findOrder(drop.id, shopper);
+    if (order) return { id: drop.id, pair: order.pair, isNew: false };
+    if (sql().take.run(drop.id, size).changes === 0) return { error: "too_late" };
+    const { pair } = sql().sold.get(drop.id) as { pair: number };
+    sql().addOrder.run(drop.id, pair, size, shopper, Math.floor(Date.now() / 1000));
+    sql().bump.run(drop.id);
+    return { id: drop.id, pair, isNew: true };
+  });
+}
```

**New: `sneaker-drop/next/app/api/drops/[slug]/buy/route.ts`**

```ts
import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { buyPair } from "@/lib/db";
import { isSameSite, parseNumber, problem, validShopper } from "@/lib/http";
import { dropPath, pairPath } from "@/lib/stock";

// A plain form post and not a Server Action, so it works the same with and without JavaScript in both stores.
export async function POST(request: NextRequest, { params }: RouteContext<"/api/drops/[slug]/buy">) {
  if (!isSameSite(request)) return problem(403, "forbidden");
  const { slug } = await params;
  const form = await request.formData().catch(() => null);
  const size = parseNumber(form?.get("size"));
  const known = validShopper(request.cookies.get("shopper")?.value);
  const shopper = known ?? randomBytes(16).toString("hex");

  const result = buyPair(slug, size, shopper);
  let next: string;
  if ("pair" in result) next = pairPath(slug, result.pair);
  else if (result.error === "too_late") next = `${dropPath(slug)}?late=${size}`;
  else if (result.error === "not_open") next = dropPath(slug);
  else if (result.error === "bad_size") return problem(400, "bad_size");
  else return problem(404, "not_found");

  const headers = new Headers({ Location: next, "Cache-Control": "no-store" });
  if (!known) headers.set("Set-Cookie", `shopper=${shopper}; HttpOnly; Path=/; Max-Age=31536000; SameSite=Lax`);
  return new Response(null, { status: 303, headers });
}
```

**New: `sneaker-drop/next/app/drops/[slug]/pairs/[pair]/page.tsx`**

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BACKDROP, Shoe } from "@/components/shoe";
import { parseNumber } from "@/lib/http";
import { dropPath, recordPath } from "@/lib/stock";
import { getDrop } from "@/lib/visit";

const LINE = "inline-flex min-h-tap items-center font-semibold underline underline-offset-4";

/** Only the browser that bought this pair can see it. */
async function getOrder(params: PageProps<"/drops/[slug]/pairs/[pair]">["params"]) {
  const { slug, pair } = await params;
  const { drop, order } = await getDrop(slug);
  if (!order || parseNumber(pair) !== order.pair) notFound();
  return { drop, order };
}

export async function generateMetadata({ params }: PageProps<"/drops/[slug]/pairs/[pair]">): Promise<Metadata> {
  return { title: `Pair ${(await getOrder(params)).order.pair}` };
}

export default async function PairPage({ params }: PageProps<"/drops/[slug]/pairs/[pair]">) {
  const { drop, order } = await getOrder(params);
  return (
    <main id="content" tabIndex={-1} className="first-screen grid grid-cols-1 outline-none sm:grid-cols-2">
      <div className={`flex items-center justify-center px-gutter py-6 ${BACKDROP[drop.slug]}`}>
        <Shoe drop={drop} className="w-full max-w-shoe sm:max-w-none" first />
      </div>
      <div className="flex flex-col justify-center gap-8 px-gutter py-8">
        <h1 className="font-display text-question-md font-bold text-balance">{`Pair ${order.pair} of 100 is yours`}</h1>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 bg-lime p-6 text-ink sm:p-8">
          <div className="col-span-2">
            <LabelCell name="Shoe" value={drop.name} />
          </div>
          <LabelCell name="EU size" value={String(order.size)} />
          <LabelCell name="Price" value={`$${drop.price}`} />
        </dl>
        <div>
          <p className="max-w-prose text-muted">This is a demo store: no payment was taken and nothing ships.</p>
          <p className="flex flex-wrap gap-x-8">
            <Link href={dropPath(drop.slug)} className={LINE}>
              Watch the rest sell
            </Link>
            <Link href={recordPath(drop.slug)} className={LINE}>
              See every pair
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

function LabelCell({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-medium">{name}</dt>
      <dd className="font-display text-question-sm font-bold tabular-nums">{value}</dd>
    </div>
  );
}
```

**Run** in `sneaker-drop/next`:

```sh
npm run dev
```

**Now:** Buying works, also with JavaScript switched off. Open http://127.0.0.1:4201/drops/switchback

<a id="step-13"></a>

## Step 13. Next.js: live in every window

**Change: `sneaker-drop/next/lib/db.ts`**

```diff
 import { join } from "node:path";
 import { DatabaseSync } from "node:sqlite";
-import type { Size } from "./stock";
+import type { Size, Stock } from "./stock";
 
 /** `opens` is empty when the drop is open. */
@@
     list: db.prepare(`${DROPS} GROUP BY d.id ORDER BY d.id`),
     drop: db.prepare(`${DROPS} WHERE d.slug = ? GROUP BY d.id`),
+    version: db.prepare("SELECT version FROM drops WHERE id = ?"),
     sizes: db.prepare("SELECT size, made, unsold FROM stock WHERE drop_id = ? ORDER BY size"),
     order: db.prepare("SELECT pair, size FROM orders WHERE drop_id = ? AND shopper = ?"),
@@
     addOrder: db.prepare("INSERT INTO orders (drop_id, pair, size, shopper, placed_at) VALUES (?, ?, ?, ?, ?)"),
     bump: db.prepare("UPDATE drops SET version = version + 1 WHERE id = ?"),
+    clearOrders: db.prepare("DELETE FROM orders WHERE drop_id = ?"),
+    refill: db.prepare("UPDATE stock SET unsold = made WHERE drop_id = ?"),
   };
 }
@@
 }
 
+export function loadStock(id: number): Omit<Stock, "here"> {
+  return transaction("DEFERRED", () => {
+    const { version } = sql().version.get(id) as { version: number };
+    return { version, unsold: findSizes(id).map((s) => s.unsold) };
+  });
+}
+
 type Bought = { id: number; pair: number; isNew: boolean } | { error: "no_drop" | "bad_size" | "not_open" | "too_late" };
 
@@
   });
 }
+
+export function restock(id: number) {
+  transaction("IMMEDIATE", () => {
+    sql().clearOrders.run(id);
+    sql().refill.run(id);
+    sql().bump.run(id);
+  });
+}
```

**Change: `sneaker-drop/next/app/drops/[slug]/use-stock.ts`**

```diff
 "use client";
 
-import type { Size } from "@/lib/stock";
+import { useEffect, useEffectEvent, useState } from "react";
+import { pairsText, type Size, type Stock } from "@/lib/stock";
 
 export type Shelf = { version: number; sizes: Size[]; here: number };
 
 export const countLeft = (sizes: Size[]) => sizes.reduce((sum, s) => sum + s.unsold, 0);
+
+/** Takes the stock from the server unless we already show newer stock. */
+function merge(shelf: Shelf, { version, unsold, here }: Stock): Shelf {
+  if (version < shelf.version || unsold.length !== shelf.sizes.length) return { ...shelf, here };
+  return { version, here, sizes: shelf.sizes.map((s, i) => ({ ...s, unsold: unsold[i] ?? s.unsold })) };
+}
+
+/** Live stock, whether the connection is down, and what to announce. */
+export function useStock(slug: string, initial: Shelf) {
+  const [shelf, setShelf] = useState(initial);
+  const [offline, setOffline] = useState(false);
+  const [said, setSaid] = useState("");
+  const [saidVersion, setSaidVersion] = useState(initial.version);
+
+  useEffect(() => {
+    let source: EventSource;
+    let retry: ReturnType<typeof setTimeout> | undefined;
+    const connect = () => {
+      source = new EventSource(`/api/drops/${slug}/live`);
+      source.onopen = () => setOffline(false);
+      source.onerror = () => {
+        setOffline(true);
+        // The browser retries by itself, except after an error status.
+        if (source.readyState === EventSource.CLOSED) retry = setTimeout(connect, 2000);
+      };
+      source.addEventListener("stock", (event) => {
+        const stock = JSON.parse(event.data) as Stock;
+        setShelf((shelf) => merge(shelf, stock));
+      });
+    };
+    connect();
+    return () => {
+      clearTimeout(retry);
+      source.close();
+    };
+  }, [slug]);
+
+  // Announces the stock at most once every 10 seconds, and only after a change.
+  const announce = useEffectEvent(() => {
+    setSaid(`${pairsText(countLeft(shelf.sizes))} left.`);
+    setSaidVersion(shelf.version);
+  });
+  const changed = shelf.version !== saidVersion;
+  useEffect(() => {
+    if (!changed) return;
+    const timer = setTimeout(announce, 10_000);
+    return () => clearTimeout(timer);
+  }, [changed]);
+
+  return { ...shelf, offline, said };
+}
```

**Change: `sneaker-drop/next/app/drops/[slug]/wall.tsx`**

```diff
 import { useState } from "react";
 import { dropPath, pairPath, pairsText, peopleText, recordPath, type Size } from "@/lib/stock";
-import { countLeft, type Shelf } from "./use-stock";
+import { countLeft, type Shelf, useStock } from "./use-stock";
 
 type WallProps = {
@@
  */
 export function Wall({ slug, price, open, pair, late, initial }: WallProps) {
-  const { sizes, here } = initial;
+  const { sizes, here, offline, said } = useStock(slug, initial);
   const [picked, setPicked] = useState<number | null>(null);
 
@@
           </span>
         </p>
-        <p className="text-right text-sm text-muted tabular-nums">{peopleText(here)}</p>
+        <p className="text-right text-sm text-muted tabular-nums">{offline ? "Reconnecting. Stock may be out of date." : peopleText(here)}</p>
       </div>
       <fieldset className="min-w-0">
@@
         <p className="text-sm text-muted">One pair each. Demo: nothing is charged.</p>
       </div>
+      <p role="status" className="sr-only">
+        {said}
+      </p>
     </form>
   );
```

**Change: `sneaker-drop/next/app/drops/[slug]/page.tsx`**

```diff
 import type { Drop } from "@/lib/db";
 import { parseNumber } from "@/lib/http";
+import { countHere } from "@/lib/live";
 import { recordPath } from "@/lib/stock";
 import { getDrop } from "@/lib/visit";
@@
           pair={order?.pair ?? null}
           late={sizes.some((s) => s.size === late) ? late : null}
-          initial={{ version: drop.version, sizes, here: 1 }}
+          initial={{ version: drop.version, sizes, here: countHere(drop.id) + 1 }}
         />
       </main>
```

**Change: `sneaker-drop/next/app/api/drops/[slug]/buy/route.ts`**

```diff
 import { buyPair } from "@/lib/db";
 import { isSameSite, parseNumber, problem, validShopper } from "@/lib/http";
+import { markChanged } from "@/lib/live";
 import { dropPath, pairPath } from "@/lib/stock";
 
@@
   else return problem(404, "not_found");
 
+  if ("pair" in result && result.isNew) markChanged(result.id);
   const headers = new Headers({ Location: next, "Cache-Control": "no-store" });
   if (!known) headers.set("Set-Cookie", `shopper=${shopper}; HttpOnly; Path=/; Max-Age=31536000; SameSite=Lax`);
```

**New: `sneaker-drop/next/lib/live.ts`**

```ts
// Live stock. A sale only leaves a mark; every 50 ms the marks become one message for everybody.
import "server-only";
import { loadStock } from "./db";

type Client = ReadableStreamDefaultController<Uint8Array>;
type Room = { clients: Set<Client>; changed: boolean; told: number; beat: ReturnType<typeof setInterval> };

// Each route is bundled on its own, so the list of open windows has to live on globalThis.
const store = globalThis as typeof globalThis & { hundredRooms?: Map<number, Room> };
const rooms = (store.hundredRooms ??= new Map());

const BEAT_MS = 50;
const PING_MS = 15_000;
const MAX_WAITING = 1000;
const encoder = new TextEncoder();
const PING = encoder.encode(": ping\n\n");

const frame = (id: number, here: number) => encoder.encode(`event: stock\ndata: ${JSON.stringify({ ...loadStock(id), here })}\n\n`);

/** How many windows are watching this drop. */
export const countHere = (id: number) => rooms.get(id)?.clients.size ?? 0;

export function markChanged(id: number) {
  const room = rooms.get(id);
  if (room) room.changed = true;
}

function beat(id: number, room: Room) {
  const here = room.clients.size;
  if (!room.changed && here === room.told) return;
  const bytes = frame(id, here);
  room.changed = false;
  room.told = here;
  for (const client of room.clients) {
    // A window that stopped reading is dropped. It reconnects and gets the current stock.
    if ((client.desiredSize ?? 0) < -MAX_WAITING) client.error(new Error("client too slow"));
    else client.enqueue(bytes);
  }
}

function openRoom(id: number) {
  const room: Room = { clients: new Set(), changed: false, told: 0, beat: setInterval(() => beat(id, room), BEAT_MS) };
  rooms.set(id, room);
  return room;
}

/** A stream that starts with the current stock. */
export function watchStock(id: number, signal: AbortSignal) {
  let stop = () => {};
  return new ReadableStream<Uint8Array>({
    start(client) {
      const room = rooms.get(id) ?? openRoom(id);
      room.clients.add(client);
      const ping = setInterval(() => client.enqueue(PING), PING_MS);
      stop = () => {
        clearInterval(ping);
        room.clients.delete(client);
        if (room.clients.size === 0 && rooms.get(id) === room) {
          clearInterval(room.beat);
          rooms.delete(id);
        }
      };
      signal.addEventListener("abort", stop);
      client.enqueue(frame(id, room.clients.size));
    },
    cancel: () => stop(),
  });
}
```

**New: `sneaker-drop/next/app/api/drops/[slug]/live/route.ts`**

```ts
import { findDrop } from "@/lib/db";
import { problem } from "@/lib/http";
import { watchStock } from "@/lib/live";

export async function GET(request: Request, { params }: RouteContext<"/api/drops/[slug]/live">) {
  const drop = findDrop((await params).slug);
  if (!drop) return problem(404, "not_found");
  return new Response(watchStock(drop.id, request.signal), {
    // "no-transform" keeps Next.js from compressing the stream, which would hold events back.
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" },
  });
}
```

**New: `sneaker-drop/next/app/api/drops/[slug]/restock/route.ts`**

```ts
import { findDrop, restock } from "@/lib/db";
import { problem } from "@/lib/http";
import { markChanged } from "@/lib/live";

/** For the shop owner. Off unless the server was started with HUNDRED_KEY. */
export async function POST(request: Request, { params }: RouteContext<"/api/drops/[slug]/restock">) {
  const key = process.env.HUNDRED_KEY;
  const drop = findDrop((await params).slug);
  if (!key || !drop) return problem(404, "not_found");
  if (request.headers.get("authorization") !== `Bearer ${key}`) return problem(401, "unauthorized");
  restock(drop.id);
  markChanged(drop.id);
  return new Response(null, { status: 204 });
}
```

**Run** in `sneaker-drop/next`:

```sh
HUNDRED_KEY=demo npm run dev
```

**Now:** A sale takes a box away in every open window, and restocking works. Open http://127.0.0.1:4201/drops/switchback

<a id="step-14"></a>

## Step 14. Next.js: every pair, and how it works

**Change: `sneaker-drop/next/lib/db.ts`**

```diff
     sizes: db.prepare("SELECT size, made, unsold FROM stock WHERE drop_id = ? ORDER BY size"),
     order: db.prepare("SELECT pair, size FROM orders WHERE drop_id = ? AND shopper = ?"),
+    orders: db.prepare("SELECT size, placed_at AS placedAt FROM orders WHERE drop_id = ? ORDER BY pair"),
     take: db.prepare("UPDATE stock SET unsold = unsold - 1 WHERE drop_id = ? AND size = ? AND unsold > 0"),
     sold: db.prepare("SELECT sum(made) - sum(unsold) AS pair FROM stock WHERE drop_id = ?"),
@@
 }
 
+/** Orders by pair number. Pairs are numbered without gaps, so the first one is pair 1. */
+export const listOrders = (id: number) => sql().orders.all(id) as { size: number; placedAt: number }[];
+
 export function loadStock(id: number): Omit<Stock, "here"> {
   return transaction("DEFERRED", () => {
```

**New: `sneaker-drop/next/app/drops/[slug]/record/page.tsx`**

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { type Drop, listOrders } from "@/lib/db";
import { dropPath } from "@/lib/stock";
import { getDrop } from "@/lib/visit";

export async function generateMetadata({ params }: PageProps<"/drops/[slug]/record">): Promise<Metadata> {
  return { title: `Every pair of ${(await getDrop((await params).slug)).drop.name}` };
}

/** All 100 pairs of a drop, in the order they sold. */
export default async function RecordPage({ params }: PageProps<"/drops/[slug]/record">) {
  const { drop, order } = await getDrop((await params).slug);
  const orders = listOrders(drop.id);
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col gap-6 px-gutter pt-3 pb-gutter outline-none md:pt-4">
      <h1 className="font-display text-question-md font-bold text-balance">{`Every pair of ${drop.name}`}</h1>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div className="max-w-prose">
          <p className="text-lg font-semibold">{summary(drop, orders.map((o) => o.placedAt))}</p>
          <p className="text-muted">The large number is the pair, in the order they sold. Below it is the EU size. Lime is yours.</p>
        </div>
        <Link href={dropPath(drop.slug)} className="inline-flex min-h-tap items-center font-semibold underline underline-offset-4">
          {`Back to ${drop.name}`}
        </Link>
      </div>
      <ol className="grid grid-cols-5 gap-1 tabular-nums sm:grid-cols-10 sm:gap-1.5">
        {Array.from({ length: 100 }, (_, i) => (
          <Pair key={i} pair={i + 1} size={orders[i]?.size} mine={order?.pair === i + 1} />
        ))}
      </ol>
    </main>
  );
}

function Pair({ pair, size, mine }: { pair: number; size?: number; mine: boolean }) {
  const look = size === undefined ? "border border-rule text-muted" : mine ? "bg-lime text-ink" : "bg-text text-page";
  return (
    <li className={`flex min-h-16 flex-col justify-between p-2 ${look}`}>
      <span className="font-display text-title font-bold">{pair}</span>
      {size === undefined ? <span className="sr-only">not sold</span> : <span className="text-sm">{size}</span>}
    </li>
  );
}

function summary({ opens }: Drop, times: number[]) {
  const n = times.length;
  if (opens) return "This drop hasn't opened yet. All 100 pairs are waiting.";
  if (n === 0) return "Nobody has bought a pair yet. All 100 are waiting.";
  if (n === 1) return "1 sold, 99 left.";
  const took = timeSpan(times[n - 1]! - times[0]!);
  return n === 100 ? `All 100 sold in ${took}.` : `${n} sold, ${100 - n} left. The newest sold ${took} after the first.`;
}

function timeSpan(seconds: number) {
  if (seconds === 1) return "1 second";
  if (seconds < 120) return `${seconds} seconds`;
  return seconds < 7200 ? `${Math.floor(seconds / 60)} minutes` : `${Math.floor(seconds / 3600)} hours`;
}
```

**New: `sneaker-drop/next/app/about/page.tsx`**

```tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "How it works" };

/** `left` and `mine` draw the small wall: pairs left per size, and the lime column. */
const STEPS = [
  { title: "The drop opens", text: "We make 100 pairs of each shoe. Every box on the wall is one real pair in stock.", left: [4, 6, 7, 5, 3] },
  { title: "You pick a size", text: "Each column is one size. The one you pick turns lime. Lime always means yours.", left: [4, 6, 7, 5, 3], mine: 2 },
  { title: "The boxes go", text: "When somebody buys a pair, its box disappears for everybody, in every open window.", left: [2, 3, 4, 2, 1], mine: 2 },
  { title: "One pair is left", text: "Two people press Buy at the same moment. The first order gets it. The other is told at once.", left: [0, 0, 1, 0, 0], mine: 2 },
];

const QUESTIONS = {
  "Can a pair be sold twice?": "No. Taking the pair and saving the order are one step in the database. Either both happen or neither does.",
  "What if my connection drops?": "The page tells you, and connects again by itself. You can still buy while you wait.",
  "Does it work without JavaScript?": "Yes. Buying is a plain form. Only the live stock needs code in your browser.",
  "Can I buy two?": "No. It is one pair per browser for each drop. If you try again, you see the pair you already have.",
};

const PARTS = {
  Server: "Next.js, running on Node.js",
  "Live wall": "React, running as JavaScript",
  "Live stock": "Server-Sent Events",
  Database: "SQLite",
};

export default function AboutPage() {
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col gap-gutter px-gutter pt-3 pb-gutter outline-none md:pt-4">
      <h1 className="font-display text-question-md font-bold text-balance">How a drop works</h1>
      <ol className="grid max-w-page gap-x-gutter gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ title, text, left, mine }, i) => (
          <li key={title} className="flex flex-col gap-4">
            <SmallWall left={left} mine={mine} />
            <div>
              <h2 className="mb-2 font-display text-title font-bold">{`${i + 1}. ${title}`}</h2>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Section title="Good to know">
        <dl className="grid gap-x-gutter gap-y-8 md:grid-cols-2">
          {Object.entries(QUESTIONS).map(([question, answer]) => (
            <div key={question} className="max-w-prose">
              <dt className="mb-1 text-lg font-semibold">{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Built twice">
        <p className="max-w-prose text-lg">This store exists in two versions that look and behave the same. This one is built with Next.js.</p>
        <dl className="grid gap-x-gutter gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(PARTS).map(([name, value]) => (
            <div key={name}>
              <dt className="text-muted">{name}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex max-w-page flex-col gap-6 border-t border-rule pt-gutter">
      <h2 className="font-display text-question-sm font-bold">{title}</h2>
      {children}
    </section>
  );
}

const MADE = [4, 6, 7, 5, 3];

function SmallWall({ left, mine }: { left: number[]; mine?: number }) {
  return (
    <div className="flex items-end gap-1.5" aria-hidden="true">
      {MADE.map((made, column) => (
        <span key={column} className={`stack flex-1 ${column === mine ? "mine" : ""}`}>
          {Array.from({ length: made }, (_, box) => (
            <span key={box} className="box" data-sold={box >= left[column]! ? "" : undefined} />
          ))}
        </span>
      ))}
    </div>
  );
}
```

**Run** in `sneaker-drop/next`:

```sh
npm run build
HUNDRED_KEY=demo npm start
```

**Now:** All pages are there, in a production build. The Next.js store is finished. Open http://127.0.0.1:4201/about
