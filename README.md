# theafricatheysaw.com

- `site/` is the website. `site/data/posts.json` lists every archive post.
- Add a post: drop its 1080x1350 JPG in `site/archive/images/`, add its entry to `posts.json` with `"published": true`, run `node tools/build.mjs`.
- Each post gets its own page at `/archive/<slug>/`, for linking from social posts.
- Netlify project: lively-sprinkles-981f27 (account theafricatheysaw@gmail.com). With Git connected, Netlify runs the build itself (see netlify.toml).
