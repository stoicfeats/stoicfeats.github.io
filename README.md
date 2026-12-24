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
data/profile.toml      # who you are: role, experience, links, training
content/projects/      # one file per project (line, why, arch, setup, repo)
content/posts/         # set `topic:` to list a post on the homepage
content/notes/         # working notes, one folder per project
content/wisdom/        # lines worth keeping
assets/css/stoicfeats.css# the whole design, light and dark
assets/js/stoicfeats.js  # theme switch, flags and the command prompt
```

empty values show as a red [blank] on the local server and are left out of the live site.

send people a version meant for them: `/#recruiter`, `/#engineer`, `/#human`.
