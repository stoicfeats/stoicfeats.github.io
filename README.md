# stoic feats

personal website built with hugo, minimal design focused on learning, projects, and writings.

## quick start

```bash
# start development server
brew install hugo
make run
```

## structure

```
content/
├── _index.md          # homepage
├── posts/             # blog posts
├── projects/          # project roadmap
├── learning/          # learning resources
│   ├── genai/        # generative ai
│   └── rag/          # retrieval-augmented generation
├── wisdom/            # thoughts & insights
└── resume/            # professional resume
```aa

## private vault

private notes are encrypted before they ever reach git, and decrypted only in your browser at `/vault`.

```bash
make vault-init        # once: pick a passphrase (5+ random words), commit static/vault/key.json
# write notes in content/private/ (git-ignored), then:
make vault             # encrypts them into static/vault/notes/, commit those
```

- adding a note only needs the public key, so a cloud session can add one without your passphrase.
- at `/vault`, unlock once with "remember on this device"; a `vault` link then appears in the footer on that device only. `lock` forgets it.
- `node scripts/vault.mjs passwd` changes the passphrase; `remove <slug>` deletes a note.
- security rests on the passphrase: anyone can download the encrypted files and guess offline, so use a long one.

## customization

- homepage: edit `content/_index.md`
- blog: add posts in `content/posts/`
- config: update `config.toml`
- style: modify `assets/css/main.scss`
