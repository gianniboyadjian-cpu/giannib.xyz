# giannib.xyz

Hand-written HTML and CSS. GitHub Pages builds it with Jekyll every time you commit to `main`.

## Post to the blog

[Start a new post](https://github.com/gianniboyadjian-cpu/giannib.xyz/new/main?filename=_posts/YYYY-MM-DD-short-title.md&value=---%0Atitle%3A%20%22%22%0A---%0A%0A), then:

1. Change the file name to today's date and a short title.
2. Put the title between the quotes and write below the second `---`.
3. Commit. The newest post takes over the home page, and every post is listed in the archive.

The home page shows the first paragraph with a link to the rest.

## Add to "a word"

[Start a new word](https://github.com/gianniboyadjian-cpu/giannib.xyz/new/main?filename=_words/YYYY-MM-DD-short-title.md&value=---%0A---%0A%0A), change the file name, write below the second `---`, and commit. The placeholder blocks disappear once the first one is in.

- For a line break inside a poem, end the line with two spaces.
- Colors are assigned in order. To choose one, add `color: botan` between the `---` lines, using a name from `_data/colors.yml`.

## Are.na

The user, the number of rows and any channels to hide are in `_config.yml`.

To put one channel inside a post, write this on its own line, using the last part of the channel's address:

    {% include arena.html channel="divine-diagrams" %}

## Under maintenance

`now.html` and `playground.html` are waiting for you.
