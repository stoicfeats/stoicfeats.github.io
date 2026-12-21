clean:
	rm -rf public resources .hugo_build.lock

run:
	hugo server -D

post:
	hugo new content content/posts/$(NAME).md

# # currently using post directory only, later can be updated to more modular structure
# dir:
# 	hugo new content content/posts/$(PATH)/index.md

# private vault (see scripts/vault.mjs)
vault-init:
	node scripts/vault.mjs init

# encrypt every note in content/private/ into static/vault/
vault:
	node scripts/vault.mjs add
